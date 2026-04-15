"""Tests for pipeline.prospect_pipeline.get_topics_for_industry."""

from pipeline.prospect_pipeline import get_topics_for_industry, INDUSTRY_TOPICS


class TestGetTopicsForIndustry:

    def test_known_industry_returns_topics(self):
        result = get_topics_for_industry("Real Estate")
        assert isinstance(result, list)
        assert len(result) > 0
        assert "real estate market" in result

    def test_marketing_industry(self):
        result = get_topics_for_industry("Marketing")
        assert "email marketing" in result

    def test_saas_industry(self):
        result = get_topics_for_industry("SaaS")
        assert "SaaS business" in result

    def test_unknown_industry_falls_back_to_other(self):
        result = get_topics_for_industry("Underwater Basket Weaving")
        expected = INDUSTRY_TOPICS["Other"]
        assert result == expected

    def test_empty_string_falls_back_to_other(self):
        result = get_topics_for_industry("")
        expected = INDUSTRY_TOPICS["Other"]
        assert result == expected

    def test_all_defined_industries_return_lists(self):
        for industry in INDUSTRY_TOPICS:
            result = get_topics_for_industry(industry)
            assert isinstance(result, list)
            assert len(result) > 0
