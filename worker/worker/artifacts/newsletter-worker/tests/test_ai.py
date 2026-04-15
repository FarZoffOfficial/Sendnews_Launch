"""Tests for pipeline.ai: summarize_article, generate_intro, write_subject_line."""

import pytest
from unittest.mock import MagicMock, patch

from pipeline.ai import summarize_article, generate_intro, write_subject_line


def _mock_client(response_text="  mock response  "):
    client = MagicMock()
    content_block = MagicMock()
    content_block.text = response_text
    response = MagicMock()
    response.content = [content_block]
    client.messages.create.return_value = response
    return client


@pytest.fixture
def mock_ai_client():
    mock_client = _mock_client("  Mocked AI response  ")
    with patch("pipeline.ai.get_client", return_value=mock_client):
        yield mock_client


class TestSummarizeArticle:

    def test_calls_messages_create_and_returns_stripped_text(self, mock_ai_client):
        result = summarize_article("Test Title", "Test content body.")
        assert result == "Mocked AI response"
        mock_ai_client.messages.create.assert_called_once()

    def test_uses_haiku_model(self, mock_ai_client):
        summarize_article("Title", "Content")
        call_kwargs = mock_ai_client.messages.create.call_args
        assert call_kwargs.kwargs["model"] == "claude-haiku-4-5-20251001"

    def test_passes_title_and_content_in_message(self, mock_ai_client):
        summarize_article("My Title", "My content here")
        call_kwargs = mock_ai_client.messages.create.call_args
        messages = call_kwargs.kwargs["messages"]
        assert len(messages) == 1
        assert "My Title" in messages[0]["content"]
        assert "My content here" in messages[0]["content"]


class TestGenerateIntro:

    def test_calls_messages_create_and_returns_stripped_text(self, mock_ai_client):
        result = generate_intro("Acme Corp", "SaaS")
        assert result == "Mocked AI response"
        mock_ai_client.messages.create.assert_called_once()

    def test_includes_description_when_provided(self, mock_ai_client):
        generate_intro("Acme Corp", "SaaS", description="B2B analytics platform")
        call_kwargs = mock_ai_client.messages.create.call_args
        messages = call_kwargs.kwargs["messages"]
        assert "B2B analytics platform" in messages[0]["content"]

    def test_omits_description_line_when_empty(self, mock_ai_client):
        generate_intro("Acme Corp", "SaaS", description="")
        call_kwargs = mock_ai_client.messages.create.call_args
        messages = call_kwargs.kwargs["messages"]
        assert "About them" not in messages[0]["content"]


class TestWriteSubjectLine:

    def test_calls_messages_create_and_returns_stripped_text(self, mock_ai_client):
        result = write_subject_line("<html><body>Newsletter</body></html>")
        assert result == "Mocked AI response"
        mock_ai_client.messages.create.assert_called_once()

    def test_truncates_html_to_3000_chars(self, mock_ai_client):
        long_html = "x" * 5000
        write_subject_line(long_html)
        call_kwargs = mock_ai_client.messages.create.call_args
        messages = call_kwargs.kwargs["messages"]
        assert len(messages[0]["content"]) == 3000
