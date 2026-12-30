#!/usr/bin/env python3
"""
Meridian Dispatch automated daily generator.
Calls the Gemini API with Google Search grounding, validates the Meridian JSON schema,
prepends the new edition to data/issues.json, and regenerates feed.xml for RSS widgets.
"""

from __future__ import annotations

import datetime as dt
import html
import json
import os
import pathlib
import re
import sys
from email.utils import format_datetime
from zoneinfo import ZoneInfo

import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
ISSUES_PATH = ROOT / "data" / "issues.json"
RSS_PATH = ROOT / "feed.xml"

IST = ZoneInfo("Asia/Kolkata")
REQUIRED_KEYS = {
    "id",
    "issueNumber",
    "date",
    "displayDate",
    "title",
    "summary",
    "readTime",
    "tags",
    "policy",
    "scholarships",
    "tips",
    "fieldSpotlight",
    "nonDeskSpotlight",
}


def load_issues() -> list[dict]:
    if not ISSUES_PATH.exists():
        ISSUES_PATH.parent.mkdir(parents=True, exist_ok=True)
        return []
    return json.loads(ISSUES_PATH.read_text(encoding="utf-8"))


def extract_json_object(raw_text: str) -> dict:
    cleaned = raw_text.strip()
    fence = re.search(r"```(?:json)?\s*(\{[\s\S]*\})\s*```", cleaned)
    if fence:
        cleaned = fence.group(1)
    else:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            cleaned = cleaned[start : end + 1]
    return json.loads(cleaned)


def build_prompt(today_ist: dt.date, next_issue_num: int, used_fields: list[str], used_nondesk: list[str]) -> str:
    date_iso = today_ist.isoformat()
    date_display = today_ist.strftime("%B %-d, %Y")
    return f"""You are compiling Meridian Dispatch Issue #{next_issue_num} for {date_display} ({date_iso}).

Use Google Search grounding to find verified, recent news (prioritizing the past 24–48 hours and active 2026–2027 rules/deadlines) for international Master's students targeting Europe and Australia (especially from India).

DO NOT repeat any of these previously covered spotlights:
- Previous Daily Field Spotlights: {json.dumps(used_fields)}
- Previous Non-Desk Career Spotlights: {json.dumps(used_nondesk)}

Return ONLY a single valid JSON object (no surrounding commentary) matching this exact schema:
{{
  "id": "issue-{date_iso}",
  "issueNumber": {next_issue_num},
  "date": "{date_iso}",
  "displayDate": "{date_display}",
  "title": "Short punchy Verge-style headline (max 12 words)",
  "summary": "Crisp 1-sentence editorial summary of today's top updates.",
  "readTime": "4 min read",
  "tags": ["Australia", "Europe", "Scholarships", "Visa & Policy"],
  "policy": [
    {{
      "region": "Australia | UK | Germany | France | Netherlands | Ireland | Finland | Sweden | Europe",
      "headline": "Specific policy headline",
      "body": "Verified 1-2 sentence summary with exact figures/dates.",
      "links": [{{ "label": "Source Name", "url": "https://exact-verified-url" }}]
    }}
  ],
  "scholarships": [
    {{
      "name": "Scholarship Name",
      "region": "Country",
      "deadline": "Exact date or window",
      "detail": "Coverage, eligibility, and key steps.",
      "links": [{{ "label": "Official Page", "url": "https://exact-verified-url" }}]
    }}
  ],
  "tips": [
    {{
      "title": "Actionable tip headline",
      "body": "Practical advice grounded in Reddit (r/studyabroad, r/AusVisa, r/studying_in_germany, r/gradadmissions) or guides.",
      "links": [{{ "label": "Reddit / Guide", "url": "https://exact-verified-url" }}]
    }}
  ],
  "fieldSpotlight": {{
    "title": "Fresh emerging Master's-level field (not in previous list)",
    "overview": "What it involves and why demand is growing in Europe/Australia.",
    "programs": [
      {{
        "label": "University Name (Program Title)",
        "url": "https://exact-verified-url",
        "note": "Duration, language, and key focus."
      }}
    ]
  }},
  "nonDeskSpotlight": {{
    "title": "Fresh hands-on/outdoor/travel-heavy non-desk job (not in previous list)",
    "overview": "What the fieldwork is like and where it takes people.",
    "howToStart": "Entry route, certifications, and realistic pay/roster if found.",
    "links": [{{ "label": "Guide / Job Board", "url": "https://exact-verified-url" }}]
  }}
}}

Rules:
- Include 3 policy items, 3 scholarships, 3 tips, 2 programs in fieldSpotlight, and 2 links in nonDeskSpotlight.
- Every URL must come from your search results—never fabricate URLs or dates.
- Output ONLY the JSON object.
"""


def call_gemini(prompt: str, api_key: str, model: str) -> str:
    thinking_level = os.environ.get("GEMINI_THINKING_LEVEL", "medium").strip().lower()
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    gen_config: dict = {"temperature": 0.35}
    if thinking_level in {"minimal", "low", "medium", "high", "xhigh"}:
        gen_config["thinkingConfig"] = {"thinkingLevel": thinking_level}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "tools": [{"google_search": {}}],
        "generationConfig": gen_config,
    }
    res = requests.post(url, params={"key": api_key}, json=payload, timeout=120)
    if not res.ok:
        raise RuntimeError(f"Gemini API error {res.status_code}: {res.text[:500]}")
    data = res.json()
    candidates = data.get("candidates") or []
    if not candidates:
        raise RuntimeError(f"No candidates returned: {json.dumps(data)[:500]}")
    parts = candidates[0].get("content", {}).get("parts", [])
    text = "\n".join(p.get("text", "") for p in parts if isinstance(p, dict) and p.get("text"))
    if not text.strip():
        raise RuntimeError("Empty text response from Gemini API.")
    return text


def validate_issue(issue: dict) -> None:
    missing = REQUIRED_KEYS - set(issue.keys())
    if missing:
        raise ValueError(f"Generated issue missing keys: {sorted(missing)}")
    for list_key in ("policy", "scholarships", "tips"):
        if not isinstance(issue.get(list_key), list) or not issue[list_key]:
            raise ValueError(f"Expected non-empty list for '{list_key}'")


def write_rss(issues: list[dict]) -> None:
    items_xml = []
    for i in issues[:30]:
        try:
            pub_dt = dt.datetime.strptime(i["date"], "%Y-%m-%d").replace(hour=9, minute=0, tzinfo=IST)
            pub_str = format_datetime(pub_dt)
        except Exception:
            pub_str = format_datetime(dt.datetime.now(IST))
        desc = (
            f"{i.get('summary', '')} | "
            f"Field: {i.get('fieldSpotlight', {}).get('title', '')} | "
            f"Non-Desk: {i.get('nonDeskSpotlight', {}).get('title', '')}"
        )
        items_xml.append(
            f"""    <item>
      <title><![CDATA[{i.get('title', '')}]]></title>
      <guid isPermaLink="false">{html.escape(str(i.get('id', '')))}</guid>
      <pubDate>{pub_str}</pubDate>
      <description><![CDATA[{desc}]]></description>
    </item>"""
        )

    rss = f"""<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Meridian Dispatch — Europe &amp; Australia Master's</title>
    <description>Automated daily briefings on Europe &amp; Australia Master's policy changes, scholarships, community tips, and career spotlights.</description>
    <language>en-us</language>
{chr(10).join(items_xml)}
  </channel>
</rss>
"""
    RSS_PATH.write_text(rss, encoding="utf-8")


def main() -> int:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("ERROR: GEMINI_API_KEY environment variable is missing.", file=sys.stderr)
        return 1
    model = os.environ.get("GEMINI_MODEL", "gemini-helium").strip()

    issues = load_issues()
    today_ist = dt.datetime.now(IST).date()
    today_id = f"issue-{today_ist.isoformat()}"

    max_num = max((int(i.get("issueNumber") or 0) for i in issues), default=0)
    next_num = max_num + 1 if not any(i.get("id") == today_id for i in issues) else next(
        int(i.get("issueNumber") or max_num) for i in issues if i.get("id") == today_id
    )

    used_fields = [i.get("fieldSpotlight", {}).get("title", "") for i in issues if i.get("fieldSpotlight", {}).get("title")]
    used_nondesk = [i.get("nonDeskSpotlight", {}).get("title", "") for i in issues if i.get("nonDeskSpotlight", {}).get("title")]

    prompt = build_prompt(today_ist, next_num, used_fields, used_nondesk)
    raw = call_gemini(prompt, api_key, model)
    new_issue = extract_json_object(raw)
    new_issue["id"] = today_id
    new_issue["date"] = today_ist.isoformat()
    new_issue["issueNumber"] = next_num
    validate_issue(new_issue)

    merged = [new_issue] + [i for i in issues if i.get("id") != today_id]
    merged.sort(key=lambda x: x.get("date", ""), reverse=True)

    ISSUES_PATH.write_text(json.dumps(merged, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    write_rss(merged)
    print(f"Published {today_id} (Issue #{next_num}): {new_issue['title']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
