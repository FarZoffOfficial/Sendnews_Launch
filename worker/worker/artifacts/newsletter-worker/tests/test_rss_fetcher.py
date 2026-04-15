"""Tests for pipeline.rss_fetcher.fetch_articles."""

from unittest.mock import MagicMock, patch

from pipeline.rss_fetcher import fetch_articles


def _make_entry(title="", link="", media_content=None, enclosures=None, source_title=None):
    """Helper to build a mock feedparser entry."""
    entry = MagicMock()
    entry.get = lambda k, d="": {
        "title": title,
        "link": link,
        "media_content": media_content or [],
        "enclosures": enclosures or [],
    }.get(k, d)
    if source_title:
        source_dict = {"title": source_title}
        source_mock = MagicMock()
        source_mock.get = lambda k, d="": source_dict.get(k, d)
        source_mock.__bool__ = lambda self: True
        entry.source = source_mock
    else:
        entry.source = None
    return entry


class TestFetchArticles:

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_returns_articles_with_correct_keys(self, mock_parse):
        entry = _make_entry(
            title="Great Article About Revenue Growth",
            link="https://example.com/article",
            media_content=[{"url": "https://example.com/img.jpg"}],
            source_title="TechCrunch",
        )
        mock_parse.return_value = MagicMock(entries=[entry])

        result = fetch_articles([], ["SaaS growth"])
        assert len(result) == 1
        art = result[0]
        assert set(art.keys()) == {"title", "link", "source", "image"}
        assert art["title"] == "Great Article About Revenue Growth"
        assert art["link"] == "https://example.com/article"
        assert art["image"] == "https://example.com/img.jpg"
        assert art["source"] == "TechCrunch"

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_deduplicates_by_lowercased_title(self, mock_parse):
        entry_a = _make_entry(title="Duplicate Title Here For Testing", link="https://a.com/1")
        entry_b = _make_entry(title="duplicate title here for testing", link="https://b.com/2")
        mock_parse.return_value = MagicMock(entries=[entry_a, entry_b])

        result = fetch_articles([], ["topic"])
        assert len(result) == 1

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_skips_entries_with_no_title(self, mock_parse):
        entry = _make_entry(title="", link="https://example.com/page")
        mock_parse.return_value = MagicMock(entries=[entry])

        result = fetch_articles([], ["topic"])
        assert result == []

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_skips_entries_with_no_http_link(self, mock_parse):
        entry_no_link = _make_entry(title="Valid Title For Testing Purposes", link="")
        entry_ftp = _make_entry(title="Another Valid Title For Testing", link="ftp://bad.com")
        mock_parse.return_value = MagicMock(entries=[entry_no_link, entry_ftp])

        result = fetch_articles([], ["topic"])
        assert result == []

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_extracts_image_from_media_content(self, mock_parse):
        entry = _make_entry(
            title="Article With Media Content Image",
            link="https://example.com/article",
            media_content=[{"url": "https://cdn.example.com/photo.jpg"}],
        )
        mock_parse.return_value = MagicMock(entries=[entry])

        result = fetch_articles([], ["topic"])
        assert result[0]["image"] == "https://cdn.example.com/photo.jpg"

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_extracts_image_from_enclosures(self, mock_parse):
        entry = _make_entry(
            title="Article With Enclosure Image Here",
            link="https://example.com/article",
            enclosures=[{"type": "image/jpeg", "href": "https://cdn.example.com/enc.jpg"}],
        )
        mock_parse.return_value = MagicMock(entries=[entry])

        result = fetch_articles([], ["topic"])
        assert result[0]["image"] == "https://cdn.example.com/enc.jpg"

    def test_empty_topics_returns_empty(self):
        result = fetch_articles([], [])
        assert result == []

    @patch("pipeline.rss_fetcher.feedparser.parse")
    def test_source_falls_back_to_domain(self, mock_parse):
        entry = _make_entry(
            title="Article Without Source Attribute Set",
            link="https://www.techcrunch.com/story",
        )
        mock_parse.return_value = MagicMock(entries=[entry])

        result = fetch_articles([], ["tech"])
        assert result[0]["source"] == "techcrunch.com"
