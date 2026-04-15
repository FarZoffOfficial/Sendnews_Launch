import re
import logging
from urllib.parse import urlparse
import trafilatura
import httpx
from trafilatura.settings import use_config

log = logging.getLogger(__name__)

_config = use_config()
_config.set("DEFAULT", "EXTRACTION_TIMEOUT", "30")

_OG_IMAGE = re.compile(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\'](https?://[^"\']+)["\']', re.I)
_OG_IMAGE_ALT = re.compile(r'<meta[^>]+content=["\'](https?://[^"\']+)["\'][^>]+property=["\']og:image["\']', re.I)
_TWITTER_IMAGE = re.compile(r'<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\'](https?://[^"\']+)["\']', re.I)
_TWITTER_IMAGE_ALT = re.compile(r'<meta[^>]+content=["\'](https?://[^"\']+)["\'][^>]+name=["\']twitter:image["\']', re.I)

_SEEN_IMAGES: set[str] = set()


def reset_image_tracker():
    """Call once per pipeline run to clear the duplicate image tracker."""
    _SEEN_IMAGES.clear()


def _is_likely_default_image(image_url: str, article_domain: str) -> bool:
    bad_keywords = re.compile(r'logo|default|fallback|og[-_]default|social[-_]share|placeholder', re.I)
    if bad_keywords.search(image_url):
        return True
    if image_url in _SEEN_IMAGES:
        return True
    return False


def scrape_article(url: str) -> tuple[str, str]:
    """
    Extract main article text and thumbnail image from a URL.
    Returns (text, image_url). Image will be empty string if none found or duplicate.
    """
    try:
        article_domain = urlparse(url).netloc

        response = httpx.get(url, timeout=30, follow_redirects=True, headers={
            "User-Agent": "Mozilla/5.0 (compatible; NewsBot/1.0)"
        })
        html = response.text

        image = ""
        for pattern in [_OG_IMAGE, _OG_IMAGE_ALT, _TWITTER_IMAGE, _TWITTER_IMAGE_ALT]:
            m = pattern.search(html)
            if not m:
                continue
            candidate = m.group(1)
            if "google.com" in candidate or "gstatic.com" in candidate:
                continue
            if _is_likely_default_image(candidate, article_domain):
                log.info(f"Skipping default/duplicate image for {article_domain}: {candidate[:80]}")
                continue
            image = candidate
            _SEEN_IMAGES.add(image)
            break

        text = trafilatura.extract(
            html,
            config=_config,
            include_comments=False,
            include_tables=False,
            no_fallback=False,
        )

        log.info(f"Scraped {article_domain} — image: {'yes' if image else 'none'}")
        return (text or "")[:5000], image

    except Exception as e:
        log.warning(f"Scrape failed for {url}: {e}")
        return "", ""
