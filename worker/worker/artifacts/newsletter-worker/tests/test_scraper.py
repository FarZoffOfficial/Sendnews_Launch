"""Tests for pipeline.scraper.scrape_article and reset_image_tracker."""

import pytest
from unittest.mock import MagicMock, patch

from pipeline.scraper import scrape_article, reset_image_tracker


@pytest.fixture(autouse=True)
def clean_image_tracker():
    """Reset the global image tracker before each test."""
    reset_image_tracker()
    yield
    reset_image_tracker()


HTML_WITH_OG_IMAGE = (
    '<html><head>'
    '<meta property="og:image" content="https://cdn.example.com/photo.jpg" />'
    '<title>Test Article</title>'
    '</head><body><p>Article body text here.</p></body></html>'
)

HTML_WITHOUT_OG_IMAGE = (
    '<html><head><title>No Image</title></head>'
    '<body><p>Just text content here.</p></body></html>'
)


class TestScrapeArticle:

    @patch("pipeline.scraper.trafilatura.extract", return_value="Extracted article text here.")
    @patch("pipeline.scraper.httpx.get")
    def test_returns_text_and_image_on_success(self, mock_get, mock_extract):
        mock_response = MagicMock()
        mock_response.text = HTML_WITH_OG_IMAGE
        mock_get.return_value = mock_response

        text, image = scrape_article("https://example.com/article")
        assert text == "Extracted article text here."
        assert image == "https://cdn.example.com/photo.jpg"
        mock_get.assert_called_once()

    @patch("pipeline.scraper.trafilatura.extract", return_value="Some text content.")
    @patch("pipeline.scraper.httpx.get")
    def test_extracts_og_image_from_html(self, mock_get, mock_extract):
        mock_response = MagicMock()
        mock_response.text = HTML_WITH_OG_IMAGE
        mock_get.return_value = mock_response

        _, image = scrape_article("https://example.com/page")
        assert image == "https://cdn.example.com/photo.jpg"

    @patch("pipeline.scraper.trafilatura.extract", return_value="Text only.")
    @patch("pipeline.scraper.httpx.get")
    def test_returns_empty_image_when_no_og_tag(self, mock_get, mock_extract):
        mock_response = MagicMock()
        mock_response.text = HTML_WITHOUT_OG_IMAGE
        mock_get.return_value = mock_response

        text, image = scrape_article("https://example.com/article")
        assert text == "Text only."
        assert image == ""

    @patch("pipeline.scraper.httpx.get", side_effect=Exception("Connection timeout"))
    def test_returns_empty_tuple_on_exception(self, mock_get):
        text, image = scrape_article("https://example.com/broken")
        assert text == ""
        assert image == ""

    @patch("pipeline.scraper.trafilatura.extract", return_value="Text.")
    @patch("pipeline.scraper.httpx.get")
    def test_skips_duplicate_images(self, mock_get, mock_extract):
        mock_response = MagicMock()
        mock_response.text = HTML_WITH_OG_IMAGE
        mock_get.return_value = mock_response

        _, image1 = scrape_article("https://example.com/article-1")
        assert image1 == "https://cdn.example.com/photo.jpg"

        # Second call with same OG image should skip it as duplicate
        _, image2 = scrape_article("https://example.com/article-2")
        assert image2 == ""

    @patch("pipeline.scraper.trafilatura.extract", return_value="Text.")
    @patch("pipeline.scraper.httpx.get")
    def test_skips_logo_like_images(self, mock_get, mock_extract):
        html = '<html><head><meta property="og:image" content="https://cdn.example.com/logo-default.png" /></head><body></body></html>'
        mock_response = MagicMock()
        mock_response.text = html
        mock_get.return_value = mock_response

        _, image = scrape_article("https://example.com/article")
        assert image == ""

    @patch("pipeline.scraper.trafilatura.extract", return_value=None)
    @patch("pipeline.scraper.httpx.get")
    def test_returns_empty_text_when_extract_returns_none(self, mock_get, mock_extract):
        mock_response = MagicMock()
        mock_response.text = HTML_WITHOUT_OG_IMAGE
        mock_get.return_value = mock_response

        text, _ = scrape_article("https://example.com/page")
        assert text == ""
