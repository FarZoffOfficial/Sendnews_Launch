import re
import random

TIER1_SUCCESS = re.compile(r'ROI|revenue|profit|monetization|scaled|earnings|income|conversion|growth|exit|acquisition', re.I)
TIER2_METRICS = re.compile(r'%|percent|dollar|\$|CPM|LTV|CAC|open rate|click rate|subscribers|benchmarks|report', re.I)
TIER3_AUTHORITY = re.compile(r'case study|how we|inside the|breakdown|analysis|strategy|lesson', re.I)
AUTHORITY_SITES = re.compile(r'digiday|axios|forbes|reuters|techcrunch|adweek|marketingbrew', re.I)
SOCIAL_SITES = re.compile(r'facebook|linkedin|twitter|t\.co|youtube|tiktok|instagram', re.I)
TRASH_URLS = re.compile(r'login|signup|subscribe-now|cart|checkout|jobs|hiring', re.I)
BEGINNER = re.compile(r'how to start|how to create|beginner', re.I)


def score_and_filter(articles: list[dict], pool_size: int = 12, final_count: int = 5) -> list[dict]:
    scored = []

    seen_urls = set()
    for art in articles:
        url = art.get("link", "")
        title = art.get("title", "")

        if not url or len(title) < 15:
            continue
        if url in seen_urls:
            continue
        if not url.startswith("http"):
            continue
        if SOCIAL_SITES.search(url.lower()) or TRASH_URLS.search(url.lower()):
            continue

        seen_urls.add(url)
        clean_title = re.split(r' [-|—] ', title)[0].strip()

        score = 0
        if TIER1_SUCCESS.search(clean_title):
            score += 20
        if TIER2_METRICS.search(clean_title):
            score += 15
        if TIER3_AUTHORITY.search(clean_title):
            score += 10
        if AUTHORITY_SITES.search(url.lower()):
            score += 5
        if BEGINNER.search(clean_title):
            score -= 10

        scored.append({
            "Title": clean_title,
            "URL": url,
            "Image": art.get("image") or "",
            "Source": art.get("source", "Industry News"),
            "score": score,
        })

    scored.sort(key=lambda x: x["score"], reverse=True)
    top_pool = scored[:pool_size]
    random.shuffle(top_pool)
    return top_pool[:final_count]
