"""Tests for pipeline.scorer.score_and_filter."""

import random
from unittest.mock import patch

from pipeline.scorer import score_and_filter


def _art(title="A Valid Article Title Here", link="https://example.com/article", image="", source="News"):
    return {"title": title, "link": link, "image": image, "source": source}


class TestScoreAndFilter:

    def test_output_keys_are_capitalized(self, sample_articles):
        random.seed(42)
        result = score_and_filter(sample_articles, pool_size=12, final_count=5)
        assert len(result) > 0
        for art in result:
            assert "Title" in art
            assert "URL" in art
            assert "Image" in art
            assert "Source" in art
            assert "score" in art

    def test_filters_short_titles(self):
        articles = [
            _art(title="Short"),
            _art(title="This title is long enough to pass the filter", link="https://example.com/b"),
        ]
        random.seed(42)
        result = score_and_filter(articles, pool_size=12, final_count=5)
        assert len(result) == 1
        assert result[0]["Title"] == "This title is long enough to pass the filter"

    def test_filters_social_media_urls(self):
        for domain in ["facebook.com", "linkedin.com", "twitter.com"]:
            articles = [_art(link=f"https://{domain}/some-post")]
            result = score_and_filter(articles, pool_size=10, final_count=5)
            assert result == [], f"Should have filtered {domain}"

    def test_filters_trash_urls(self):
        for keyword in ["login", "signup", "cart", "checkout"]:
            articles = [_art(link=f"https://example.com/{keyword}")]
            result = score_and_filter(articles, pool_size=10, final_count=5)
            assert result == [], f"Should have filtered URL containing '{keyword}'"

    @patch("pipeline.scorer.random.shuffle", side_effect=lambda x: None)
    def test_tier1_keywords_score_higher(self, mock_shuffle):
        articles = [
            _art(title="A Generic Article That Is Long Enough", link="https://a.com/1"),
            _art(title="ROI Growth Drives Revenue For SaaS Companies", link="https://b.com/2"),
        ]
        result = score_and_filter(articles, pool_size=10, final_count=10)
        assert len(result) == 2
        # Tier1 article should be first (higher score) since shuffle is a no-op
        assert result[0]["Title"].startswith("ROI")

    @patch("pipeline.scorer.random.shuffle", side_effect=lambda x: None)
    def test_returns_at_most_final_count(self, mock_shuffle):
        articles = [_art(title=f"Article Number {i} Is Long Enough", link=f"https://ex.com/{i}") for i in range(20)]
        result = score_and_filter(articles, pool_size=12, final_count=3)
        assert len(result) == 3

    def test_empty_input_returns_empty(self):
        result = score_and_filter([], pool_size=10, final_count=5)
        assert result == []

    def test_deduplicates_urls(self):
        articles = [
            _art(title="First Unique Title Long Enough", link="https://example.com/same"),
            _art(title="Second Unique Title Long Enough", link="https://example.com/same"),
        ]
        random.seed(42)
        result = score_and_filter(articles, pool_size=10, final_count=10)
        assert len(result) == 1
