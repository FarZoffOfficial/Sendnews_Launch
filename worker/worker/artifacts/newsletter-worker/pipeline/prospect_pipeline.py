INDUSTRY_TOPICS = {
    "Marketing": ["email marketing", "digital marketing", "content marketing strategy"],
    "SaaS": ["SaaS business", "B2B software growth", "startup funding"],
    "Real Estate": ["real estate market", "property investment", "housing market trends"],
    "Finance": ["personal finance", "investment strategy", "financial markets"],
    "E-commerce": ["ecommerce trends", "online retail", "DTC brands"],
    "Healthcare": ["healthcare innovation", "digital health", "medtech"],
    "Consulting": ["business consulting", "management strategy", "professional services"],
    "Other": ["business growth", "entrepreneurship", "startup news"],
}


def get_topics_for_industry(industry: str) -> list[str]:
    return INDUSTRY_TOPICS.get(industry, INDUSTRY_TOPICS["Other"])
