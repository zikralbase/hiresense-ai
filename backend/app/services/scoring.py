"""
AI scoring service.

Given a resume's parsed data and a job's description, ask Groq
to return a 0–100 score plus a short written explanation.
"""

import json
import logging

from groq import AsyncGroq

from app.core.config import settings

logger = logging.getLogger(__name__)
client = AsyncGroq(api_key=settings.GROQ_API_KEY)


async def score_resume_vs_job(
    parsed_resume: dict,
    job_title: str,
    job_description: str,
) -> tuple[int, str]:
    """
    Ask the AI to score the resume against the job.
    Returns (score, explanation).
    """
    prompt = f"""You are an expert technical recruiter.
Score how well this candidate matches the job on a scale of 0 to 100.
Return ONLY valid JSON (no markdown, no explanations) with this shape:
{{
  "score": 0,
  "explanation": "2-3 sentences explaining the score"
}}

JOB TITLE: {job_title}
JOB DESCRIPTION: {job_description}

CANDIDATE PROFILE:
{json.dumps(parsed_resume, indent=2)}
"""

    response = await client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=512,
    )

    raw = response.choices[0].message.content.strip()

    # Clean markdown fences if the model used them
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        data = json.loads(raw)
        score = max(0, min(100, int(data["score"])))
        explanation = str(data.get("explanation", "")).strip()
        return score, explanation
    except (json.JSONDecodeError, KeyError, ValueError) as exc:
        logger.error("Scoring failed: %s | raw=%s", exc, raw)
        return 0, "Could not compute score (AI returned invalid response)"