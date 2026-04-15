import httpx
import os


INSTANTLY_API_BASE = "https://api.instantly.ai/api/v2"


def _headers() -> dict:
    return {"Authorization": f"Bearer {os.environ['INSTANTLY_API_KEY']}"}


def get_campaign(campaign_id: str) -> dict:
    resp = httpx.get(
        f"{INSTANTLY_API_BASE}/campaigns/{campaign_id}",
        headers=_headers(),
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()


def push_email_step(campaign_id: str, subject: str, html: str) -> dict:
    """Append a new email step to an existing Instantly campaign."""
    campaign = get_campaign(campaign_id)

    existing_steps = []
    if campaign.get("sequences") and len(campaign["sequences"]) > 0:
        existing_steps = campaign["sequences"][0].get("steps", [])

    cleaned_steps = [
        {
            "type": "email",
            "step_number": i + 1,
            "wait_days": step.get("wait_days", 1),
            "delay": step.get("delay", 0),
            "variants": step.get("variants", [{"subject": step.get("subject", "Newsletter"), "body": step.get("body", "")}]),
        }
        for i, step in enumerate(existing_steps)
    ]

    cleaned_steps.append({
        "type": "email",
        "step_number": len(cleaned_steps) + 1,
        "wait_days": 7,
        "delay": 0,
        "variants": [{"subject": subject, "body": html}],
    })

    payload = {"sequences": [{"steps": cleaned_steps}]}

    resp = httpx.patch(
        f"{INSTANTLY_API_BASE}/campaigns/{campaign_id}",
        headers=_headers(),
        json=payload,
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()
