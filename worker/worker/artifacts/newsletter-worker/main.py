import os
import logging
import httpx
from datetime import datetime, timezone
from contextlib import asynccontextmanager

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException, UploadFile, File, Query
from fastapi.responses import HTMLResponse
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from supabase import create_client, Client

RESEND_KEY = os.environ.get("RESEND_API_KEY", "")
SITE_URL = os.environ.get("SITE_URL", "https://sendnews.ai")

from pipeline.rss_fetcher import fetch_articles, resolve_google_urls
from pipeline.scorer import score_and_filter
from pipeline.scraper import scrape_article, reset_image_tracker
from pipeline.ai import summarize_article, write_subject_line, generate_intro
from pipeline.newsletter import generate_html
from pipeline.instantly import push_email_step
from pipeline.prospect_pipeline import get_topics_for_industry

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)

supabase: Client = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])

scheduler = AsyncIOScheduler()


async def run_pipeline(client_id: str):
    """Execute the full newsletter pipeline for one client."""
    run = supabase.table("runs").insert({
        "client_id": client_id,
        "status": "running",
    }).execute().data[0]
    run_id = run["id"]

    try:
        client = supabase.table("clients").select("*").eq("id", client_id).single().execute().data

        log.info(f"[{client['name']}] Starting pipeline")
        reset_image_tracker()

        raw_articles = fetch_articles(client["rss_feeds"], client["topics"])
        log.info(f"[{client['name']}] Fetched {len(raw_articles)} raw articles")

        pool = score_and_filter(raw_articles, pool_size=20, final_count=12)
        log.info(f"[{client['name']}] Scored pool: {len(pool)} articles")

        if not pool:
            raise ValueError("No articles passed scoring filter")

        pool = resolve_google_urls(pool)

        reset_image_tracker()
        enriched = []
        for art in pool:
            if len(enriched) >= 5:
                break
            apify_image = art.get("Image", "")
            content, og_image = scrape_article(art["URL"])
            image = apify_image or og_image
            if not image:
                log.info(f"[{client['name']}] No image, skipping: {art['Title'][:60]}")
                continue
            hook = summarize_article(art["Title"], content)
            enriched.append({**art, "Hook": hook, "Image": image})
            log.info(f"[{client['name']}] Added: {art['Title'][:60]}")

        if not enriched:
            raise ValueError("No articles with images found")

        html = generate_html(client, enriched)
        subject = write_subject_line(html)
        log.info(f"[{client['name']}] Subject: {subject}")

        push_email_step(client["instantly_campaign_id"], subject, html)
        log.info(f"[{client['name']}] Pushed to Instantly campaign")

        supabase.table("runs").update({
            "status": "success",
            "subject_line": subject,
            "html_preview": html,
            "articles_used": [{"title": a["Title"], "url": a["URL"], "score": a["score"]} for a in enriched],
            "completed_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", run_id).execute()

        log.info(f"[{client['name']}] Pipeline complete")

    except Exception as e:
        log.error(f"Pipeline failed for client {client_id}: {e}")
        supabase.table("runs").update({
            "status": "failed",
            "error_message": str(e),
            "completed_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", run_id).execute()
        raise


def schedule_clients():
    """Load all active clients and schedule their daily runs."""
    scheduler.remove_all_jobs()
    clients = supabase.table("clients").select("id, name, schedule_time").eq("active", True).execute().data

    for client in clients:
        time_str = str(client["schedule_time"])
        parts = time_str.split(":")
        hour, minute = int(parts[0]), int(parts[1])

        scheduler.add_job(
            run_pipeline,
            trigger="cron",
            hour=hour,
            minute=minute,
            args=[client["id"]],
            id=f"client_{client['id']}",
            replace_existing=True,
        )
        log.info(f"Scheduled {client['name']} at {hour:02d}:{minute:02d}")


def send_prospect_email(prospect: dict, html: str, subject: str):
    """Send the generated newsletter to the prospect via Resend."""
    if not RESEND_KEY:
        log.warning("RESEND_API_KEY not set — skipping email send")
        return
    pricing_link = f"{SITE_URL}/pricing?id={prospect['id']}"
    banner = (
        f'<div style="background:#1a1a2e;padding:14px;text-align:center;font-family:Arial,sans-serif;">'
        f'<p style="margin:0 0 8px;color:rgba(255,255,255,0.7);font-size:13px;">This is your personalized Sendnews newsletter sample.</p>'
        f'<a href="{pricing_link}" style="display:inline-block;background:#2563eb;color:#ffffff;font-weight:700;font-size:13px;padding:10px 28px;border-radius:6px;text-decoration:none;">See Your Pricing Options \u2192</a>'
        f'</div>'
    )
    clean_subject = " ".join(subject.split())
    res = httpx.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {RESEND_KEY}", "Content-Type": "application/json"},
        json={
            "from": "Sendnews <newsletter@hello.sendnews.ai>",
            "to": [prospect["contact_email"]],
            "subject": clean_subject,
            "html": banner + html,
        },
        timeout=15,
    )
    if res.is_success:
        log.info(f"[Prospect: {prospect['company_name']}] Email sent to {prospect['contact_email']}")
    else:
        log.error(f"[Prospect: {prospect['company_name']}] Resend error: {res.status_code} {res.text[:200]}")


async def process_queued_prospects():
    """Find prospects with status 'queued' and generate + send their newsletters."""
    queued = supabase.table("prospects").select("*").eq("status", "queued").execute().data
    if not queued:
        return
    log.info(f"Found {len(queued)} queued prospect(s)")
    import asyncio
    for prospect in queued:
        asyncio.create_task(generate_prospect_sample(prospect["id"]))


@asynccontextmanager
async def lifespan(app: FastAPI):
    schedule_clients()
    scheduler.add_job(process_queued_prospects, trigger="interval", minutes=1, id="prospect_poller")
    scheduler.start()
    log.info("Scheduler started")
    yield
    scheduler.shutdown()


app = FastAPI(title="Newsletter Worker", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/run/{client_id}")
async def trigger_run(client_id: str):
    """Manually trigger a pipeline run for a client."""
    result = supabase.table("clients").select("id, name").eq("id", client_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Client not found")

    import asyncio
    asyncio.create_task(run_pipeline(client_id))
    return {"status": "started", "client_id": client_id}


def _parse_topics_from_description(description: str) -> list[str]:
    """Extract custom topics from the Step 2 'Topics to cover' line."""
    for line in description.split("\n"):
        if line.lower().startswith("topics to cover:"):
            raw = line.split(":", 1)[1].strip()
            topics = [t.strip() for t in raw.replace(";", ",").split(",") if t.strip()]
            if topics:
                return topics
    return []


def _parse_field_from_description(description: str, field_prefix: str) -> str:
    """Extract a single field value from the Step 2 description by its label prefix."""
    for line in description.split("\n"):
        if line.lower().startswith(field_prefix.lower()):
            value = line.split(":", 1)[1].strip()
            if value:
                return value
    return ""


def _build_search_queries(prospect: dict) -> list[str]:
    """Build targeted Bing News search queries from prospect profile."""
    desc = prospect.get("description") or ""
    industry = prospect.get("industry") or ""
    specialty = _parse_field_from_description(desc, "Specialty:")
    location = _parse_field_from_description(desc, "Location:")
    topic_chips = _parse_topics_from_description(desc)

    context = specialty or industry

    if topic_chips:
        queries = [f"{context} {chip}" for chip in topic_chips[:4]]
    else:
        base_queries = get_topics_for_industry(industry)
        queries = [f"{specialty} {q}" if specialty else q for q in base_queries]

    if location and queries:
        queries[0] = f"{queries[0]} {location}"

    return queries


@app.post("/prospect/{prospect_id}")
async def generate_prospect_sample(prospect_id: str):
    """Generate a sample newsletter for a prospect."""
    result = supabase.table("prospects").select("*").eq("id", prospect_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Prospect not found")

    prospect = result.data[0]

    async def _run():
        supabase.table("prospects").update({"status": "generating"}).eq("id", prospect_id).execute()
        try:
            topics = _build_search_queries(prospect)
            log.info(f"[Prospect: {prospect['company_name']}] Search queries: {topics}")
            raw_articles = fetch_articles([], topics)
            pool = score_and_filter(raw_articles, pool_size=20, final_count=12)

            if not pool:
                raise ValueError("No articles found for this industry")

            pool = resolve_google_urls(pool)

            reset_image_tracker()
            enriched = []
            for art in pool:
                if len(enriched) >= 5:
                    break
                apify_image = art.get("Image", "")
                content, og_image = scrape_article(art["URL"])
                image = apify_image or og_image
                if not image:
                    log.info(f"[Prospect] No image, skipping: {art['Title'][:60]}")
                    continue
                hook = summarize_article(art["Title"], content)
                enriched.append({**art, "Hook": hook, "Image": image})

            if not enriched:
                raise ValueError("No articles with images found for this industry")

            desc = prospect.get("description") or ""
            booking_link = (
                prospect.get("booking_link")
                or _parse_field_from_description(desc, "Booking link:")
                or _parse_field_from_description(desc, "Website:")
                or ""
            )
            website_url = (
                prospect.get("website_url")
                or _parse_field_from_description(desc, "Website:")
                or "#"
            )
            location = _parse_field_from_description(desc, "Location:")
            client_config = {
                "brand_color": prospect.get("brand_color") or "#1d4ed8",
                "logo_text": prospect["company_name"],
                "logo_url": prospect.get("logo_url") or "",
                "contact_name": prospect.get("contact_name") or "",
                "headshot_url": prospect.get("profile_photo_url") or "",
                "location": location,
                "industry": prospect.get("industry") or "",
                "website_url": website_url,
                "calendly_url": booking_link,
                "is_prospect_sample": True,
            }
            intro = generate_intro(
                prospect["company_name"],
                prospect["industry"],
                prospect.get("description") or "",
            )
            html = generate_html(client_config, enriched, intro_text=intro)
            subject = write_subject_line(html)

            supabase.table("prospects").update({
                "status": "ready",
                "html_preview": html,
                "subject_line": subject,
            }).eq("id", prospect_id).execute()

            log.info(f"[Prospect: {prospect['company_name']}] Sample ready")
            send_prospect_email(prospect, html, subject)
            supabase.table("prospects").update({"status": "sent"}).eq("id", prospect_id).execute()

        except Exception as e:
            log.error(f"Prospect pipeline failed: {e}")
            supabase.table("prospects").update({"status": "pending"}).eq("id", prospect_id).execute()

    import asyncio
    asyncio.create_task(_run())
    return {"status": "generating", "prospect_id": prospect_id}


@app.get("/intent")
def record_intent(client: str = Query(default=""), signal: str = Query(default="")):
    """Record a one-click intent signal from a newsletter recipient."""
    if client and signal in ("enjoying", "different"):
        supabase.table("intent_signals").insert({
            "client_id": client,
            "signal": signal,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        log.info(f"[Intent] client={client} signal={signal}")

    messages = {
        "enjoying": "Thanks for the feedback — glad you're finding it valuable!",
        "different": "Got it! We'll mix up the content for next week.",
    }
    msg = messages.get(signal, "Thanks for your feedback!")
    return HTMLResponse(
        content=f'<html><body style="font-family:Arial,sans-serif;text-align:center;padding:60px;">'
                f'<h2>{msg}</h2><p style="color:#6b7280;">You can close this tab.</p></body></html>'
    )


@app.post("/upload/logo")
async def upload_logo(client_id: str = Query(...), file: UploadFile = File(...)):
    """Upload a logo image to Supabase Storage and save the URL to the client record."""
    allowed = {"image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    ext = file.filename.rsplit(".", 1)[-1] if "." in file.filename else "png"
    path = f"logos/{client_id}.{ext}"
    data = await file.read()

    supabase.storage.from_("assets").upload(path, data, {"content-type": file.content_type, "upsert": "true"})
    public_url = supabase.storage.from_("assets").get_public_url(path)

    supabase.table("clients").update({"logo_url": public_url}).eq("id", client_id).execute()
    log.info(f"[Upload] Logo saved for client {client_id}: {public_url}")
    return {"logo_url": public_url}


@app.post("/reload-schedules")
def reload_schedules():
    """Reload schedules after a client config change."""
    schedule_clients()
    return {"status": "reloaded"}
