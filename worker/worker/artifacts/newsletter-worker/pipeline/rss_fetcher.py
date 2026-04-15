import logging
import urllib.parse
import feedparser

log = logging.getLogger(__name__)


def fetch_articles(rss_feeds: list[str], topics: list[str]) -> list[dict]:
    """Fetch articles from Bing News RSS for the given topics."""
    all_articles = []
    seen_titles = set()

    for topic in topics:
        try:
            url = f"https://www.bing.com/news/search?q={urllib.parse.quote(topic)}&format=rss"
            log.info(f"Fetching articles for topic: {topic}")
            feed = feedparser.parse(url)
            count = 0
            for entry in feed.entries:
                title = entry.get("title", "").strip()
                if not title or title.lower() in seen_titles:
                    continue
                seen_titles.add(title.lower())

                link = entry.get("link", "")
                if not link or not link.startswith("http"):
                    continue

                image = ""
                media = entry.get("media_content", [])
                if media:
                    image = media[0].get("url", "")
                if not image:
                    for enc in entry.get("enclosures", []):
                        if enc.get("type", "").startswith("image"):
                            image = enc.get("href", "")
                            break

                source = ""
                if hasattr(entry, "source") and entry.source:
                    source = entry.source.get("title", "")
                if not source:
                    source = urllib.parse.urlparse(link).netloc.replace("www.", "")

                all_articles.append({
                    "title": title,
                    "link": link,
                    "source": source,
                    "image": image,
                })
                count += 1

            log.info(f"Fetched {count} articles for '{topic}'")

        except Exception as e:
            log.error(f"Bing News fetch failed for topic '{topic}': {e}")

    log.info(f"Total unique articles fetched: {len(all_articles)}")
    return all_articles


def resolve_google_urls(articles: list[dict]) -> list[dict]:
    """Pass-through — Bing News RSS returns real publisher URLs directly."""
    return articles
