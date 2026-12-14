"""
Resume parser service.

1. Extracts text from a PDF using pypdf.
2. Sends the text to Groq (Llama 3) via the Groq SDK.
3. Parses the JSON response into a structured dict.
"""

import json
import logging

from groq import AsyncGroq
from pypdf import PdfReader

from app.core.config import settings

logger = logging.getLogger(__name__)

# Initialize once. AsyncGroq is non-blocking (critical for FastAPI).
client = AsyncGroq(api_key=settings.GROQ_API_KEY)


def extract_text_from_pdf(file_path: str) -> str:
    """Read a PDF file and return its text content."""
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text.strip()


async def parse_resume_with_claude(text: str) -> dict:
    """
    Send resume text to Groq and get back structured JSON:
    {
      "skills": [...],
      "years_experience": number,
      "education": [...],
      "summary": "..."
    }
    """
    prompt = f"""Extract structured information from this resume text.

Return ONLY valid JSON (no markdown, no explanations) with this exact shape:
{{
  "skills": ["list", "of", "skills"],
  "years_experience": 0,
  "education": ["Degree, University, Year"],
  "summary": "One-sentence professional summary"
}}

Resume text:
---
{text}
---
"""

    response = await client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1024,
    )

    raw = response.choices[0].message.content.strip()

    # Sometimes the model wraps JSON in ```json fences. Clean that.
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        logger.error("Groq returned non-JSON: %s", raw)
        return {"error": "Could not parse AI response", "raw": raw}


async def parse_resume_file(file_path: str) -> dict:
    """Convenience: extract text + parse in one call."""
    text = extract_text_from_pdf(file_path)
    if not text:
        return {"error": "No text could be extracted from PDF (is it a scanned image?)"}
    return await parse_resume_with_claude(text)