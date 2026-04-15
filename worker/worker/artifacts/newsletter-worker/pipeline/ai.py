import anthropic

_client = None


def get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic()
    return _client


def summarize_article(title: str, content: str) -> str:
    """Write a 1-sentence summary of an article."""
    response = get_client().messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=150,
        system=(
            "You are an expert newsletter curator writing for busy business professionals.\n"
            "Task: Write a single punchy hook sentence that makes the reader want to know more.\n"
            "Rule 1: Lead with the implication or stakes, not just the fact. Ask yourself: 'So what?' and answer it in the sentence.\n"
            "Rule 2: Use active voice and strong verbs. Avoid 'is,' 'are,' 'has been.'\n"
            "Rule 3: NEVER start with 'This article,' 'This page,' or 'The summary.'\n"
            "Rule 4: No quotation marks.\n"
            "Rule 5: Write like a sharp editor at The Hustle or Morning Brew — conversational but authoritative.\n"
            "Good example: 'Meta's algorithm overhaul is quietly burying brand pages — here's what's shifting and why it matters now.'\n"
            "Bad example: 'This article discusses Meta's new algorithm changes to organic reach.'\n"
            "Format: Return ONLY the 1 sentence."
        ),
        messages=[{"role": "user", "content": f"Title: {title}\nContent: {content}"}],
    )
    return response.content[0].text.strip()


def generate_intro(company_name: str, industry: str, description: str = "") -> str:
    """Generate a personalized intro paragraph for the newsletter."""
    context = f"Company: {company_name}\nIndustry: {industry}"
    if description:
        context += f"\nAbout them: {description}"

    response = get_client().messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=120,
        system=(
            "Write a single short paragraph (2 sentences max) as the intro of a curated industry newsletter.\n"
            "It should feel personal to the company and their industry.\n"
            "Tone: confident, sharp, like a top business newsletter editor.\n"
            "Do NOT mention AI, automation, or Sendnews. Just set up the value of the curated news.\n"
            "Return ONLY the paragraph text."
        ),
        messages=[{"role": "user", "content": context}],
    )
    return response.content[0].text.strip()


def write_subject_line(html: str) -> str:
    """Write an email subject line for the newsletter."""
    response = get_client().messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=100,
        system=(
            "You are an expert email newsletter subject line writer.\n"
            "Output a single, engaging subject line relevant to the email provided.\n"
            "Make it short and concise, yet engaging enough to click.\n"
            "Return ONLY the subject line, no quotes."
        ),
        messages=[{"role": "user", "content": html[:3000]}],
    )
    return response.content[0].text.strip()
