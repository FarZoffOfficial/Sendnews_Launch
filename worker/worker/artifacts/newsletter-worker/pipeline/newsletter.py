from jinja2 import Environment, FileSystemLoader
from pathlib import Path

_env = Environment(loader=FileSystemLoader(Path(__file__).parent.parent / "templates"))

DEFAULT_INTRO = (
    "The stories shaping your industry this week — curated, summarized, and delivered so you never miss what matters."
)


def _deduplicate_images(articles: list[dict]) -> list[dict]:
    """Ensure no two articles share the same thumbnail image."""
    seen_images = set()
    result = []
    for art in articles:
        img = art.get("Image", "")
        if img and img in seen_images:
            art = {**art, "Image": ""}
        elif img:
            seen_images.add(img)
        result.append(art)
    return result


def generate_html(client: dict, articles: list[dict], intro_text: str = "", site_url: str = "https://sendnews.ai") -> str:
    """Render the newsletter HTML from the Jinja2 template."""
    template = _env.get_template("newsletter.html")
    clean_articles = _deduplicate_images(articles)

    client_id = client.get("id", "")
    intent_url_enjoying = f"{site_url}/intent?client={client_id}&signal=enjoying"
    intent_url_different = f"{site_url}/intent?client={client_id}&signal=different"

    return template.render(
        brand_color=client.get("brand_color", "#1d4ed8"),
        logo_text=client.get("logo_text", "Newsletter"),
        logo_url=client.get("logo_url", ""),
        contact_name=client.get("contact_name", ""),
        headshot_url=client.get("headshot_url", ""),
        location=client.get("location", ""),
        industry=client.get("industry", ""),
        website_url=client.get("website_url", "#") or "#",
        calendly_url=client.get("calendly_url", ""),
        intro_text=intro_text or DEFAULT_INTRO,
        articles=clean_articles,
        is_prospect_sample=client.get("is_prospect_sample", False),
        intent_url_enjoying=intent_url_enjoying,
        intent_url_different=intent_url_different,
    )
