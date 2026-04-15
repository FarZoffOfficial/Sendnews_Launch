import pytest
from unittest.mock import MagicMock, patch

@pytest.fixture
def sample_articles():
    return [
        {"title": "How ROI improved by 200% for SaaS companies", "link": "https://example.com/article1", "source": "Forbes", "image": "https://example.com/img1.jpg"},
        {"title": "Revenue strategies for modern businesses in 2024", "link": "https://example.com/article2", "source": "Axios", "image": "https://example.com/img2.jpg"},
        {"title": "Case study: marketing automation success story", "link": "https://example.com/article3", "source": "Digiday", "image": "https://example.com/img3.jpg"},
        {"title": "The future of email marketing and newsletters", "link": "https://example.com/article4", "source": "TechCrunch", "image": "https://example.com/img4.jpg"},
        {"title": "LTV optimization techniques for subscription models", "link": "https://example.com/article5", "source": "HBR", "image": "https://example.com/img5.jpg"},
        {"title": "New profit margins report shows growth in Q4", "link": "https://example.com/article6", "source": "Bloomberg", "image": "https://example.com/img6.jpg"},
    ]

@pytest.fixture
def sample_client():
    return {
        "id": "client-123",
        "name": "Test Company",
        "brand_color": "#0ea5e9",
        "logo_text": "TC",
        "logo_url": "",
        "contact_name": "John Doe",
        "headshot_url": "",
        "location": "Irvine, CA",
        "industry": "Real Estate",
        "website_url": "https://example.com",
        "calendly_url": "https://calendly.com/test",
        "is_prospect_sample": False,
    }

@pytest.fixture
def sample_prospect():
    return {
        "id": "prospect-456",
        "company_name": "Doe Realty",
        "contact_name": "Jane Doe",
        "contact_email": "jane@example.com",
        "industry": "Real Estate",
        "status": "queued",
        "description": "Target Audience: Homebuyers\nLocation: Irvine, CA",
        "website_url": "https://doerealty.com",
        "calendly_url": "https://calendly.com/jane",
    }

@pytest.fixture
def mock_anthropic():
    with patch("pipeline.ai._client") as mock_client:
        mock_response = MagicMock()
        mock_response.content = [MagicMock(text="  Mocked AI response  ")]
        mock_client.messages.create.return_value = mock_response
        yield mock_client
