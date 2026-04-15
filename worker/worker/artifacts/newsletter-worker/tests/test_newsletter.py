"""Tests for pipeline.newsletter: generate_html and _deduplicate_images."""

import pytest
from pipeline.newsletter import generate_html, _deduplicate_images, DEFAULT_INTRO


class TestDeduplicateImages:

    def test_removes_duplicate_images(self):
        articles = [
            {"Title": "Article One", "Image": "https://cdn.example.com/img.jpg"},
            {"Title": "Article Two", "Image": "https://cdn.example.com/img.jpg"},
            {"Title": "Article Three", "Image": "https://cdn.example.com/other.jpg"},
        ]
        result = _deduplicate_images(articles)
        assert result[0]["Image"] == "https://cdn.example.com/img.jpg"
        assert result[1]["Image"] == ""
        assert result[2]["Image"] == "https://cdn.example.com/other.jpg"

    def test_preserves_unique_images(self):
        articles = [
            {"Title": "A", "Image": "https://cdn.example.com/a.jpg"},
            {"Title": "B", "Image": "https://cdn.example.com/b.jpg"},
        ]
        result = _deduplicate_images(articles)
        assert result[0]["Image"] == "https://cdn.example.com/a.jpg"
        assert result[1]["Image"] == "https://cdn.example.com/b.jpg"

    def test_handles_empty_images(self):
        articles = [
            {"Title": "A", "Image": ""},
            {"Title": "B", "Image": ""},
        ]
        result = _deduplicate_images(articles)
        assert result[0]["Image"] == ""
        assert result[1]["Image"] == ""

    def test_does_not_mutate_original(self):
        articles = [
            {"Title": "A", "Image": "https://cdn.example.com/img.jpg"},
            {"Title": "B", "Image": "https://cdn.example.com/img.jpg"},
        ]
        _deduplicate_images(articles)
        # Original second article should still have its image
        assert articles[1]["Image"] == "https://cdn.example.com/img.jpg"


class TestGenerateHtml:

    def test_output_contains_brand_color(self, sample_client):
        articles = [
            {"Title": "Test Article Title", "URL": "https://example.com/1", "Image": "", "Source": "Test", "Summary": "A summary."},
        ]
        html = generate_html(sample_client, articles, intro_text="Hello world")
        assert "#0ea5e9" in html

    def test_output_contains_article_titles(self, sample_client):
        articles = [
            {"Title": "Alpha Article Title", "URL": "https://example.com/1", "Image": "", "Source": "Src", "Summary": "Sum."},
            {"Title": "Beta Article Title", "URL": "https://example.com/2", "Image": "", "Source": "Src", "Summary": "Sum."},
        ]
        html = generate_html(sample_client, articles, intro_text="Intro")
        assert "Alpha Article Title" in html
        assert "Beta Article Title" in html

    def test_output_contains_intro_text(self, sample_client):
        articles = [
            {"Title": "Art", "URL": "https://example.com/1", "Image": "", "Source": "S", "Summary": "S."},
        ]
        html = generate_html(sample_client, articles, intro_text="Weekly industry roundup")
        assert "Weekly industry roundup" in html

    def test_uses_default_intro_when_empty(self, sample_client):
        articles = [
            {"Title": "Art", "URL": "https://example.com/1", "Image": "", "Source": "S", "Summary": "S."},
        ]
        html = generate_html(sample_client, articles, intro_text="")
        assert DEFAULT_INTRO in html

    def test_output_contains_website_url(self, sample_client):
        articles = [
            {"Title": "Art", "URL": "https://example.com/1", "Image": "", "Source": "S", "Summary": "S."},
        ]
        html = generate_html(sample_client, articles)
        assert "https://example.com" in html

    def test_output_contains_logo_text(self, sample_client):
        articles = [
            {"Title": "Art", "URL": "https://example.com/1", "Image": "", "Source": "S", "Summary": "S."},
        ]
        html = generate_html(sample_client, articles)
        assert "TC" in html
