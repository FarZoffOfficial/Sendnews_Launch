export interface Client {
  id: string;
  name: string;
  brand_color: string;
  logo_text: string;
  website_url: string;
  calendly_url: string;
  instantly_campaign_id: string;
  rss_feeds: string[];
  topics: string[];
  schedule_time: string;
  active: boolean;
  created_at: string;
}

export interface Prospect {
  id: string;
  company_name: string;
  industry: string;
  contact_name: string;
  contact_email: string;
  website_url: string | null;
  logo_url: string | null;
  brand_color: string | null;
  description: string | null;
  status: "pending" | "queued" | "generating" | "ready" | "sent" | "failed";
  html_preview: string | null;
  subject_line: string | null;
  created_at: string;
}

export interface Run {
  id: string;
  client_id: string;
  status: "pending" | "running" | "success" | "failed";
  subject_line: string | null;
  html_preview: string | null;
  articles_used: { title: string; url: string; score: number }[] | null;
  started_at: string;
  completed_at: string | null;
  error_message: string | null;
}
