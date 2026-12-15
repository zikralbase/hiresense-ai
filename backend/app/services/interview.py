"""
AI interview simulator service.

Manages the conversation with Groq. The AI plays the role of a
technical recruiter asking screening questions, and after the
conversation ends, writes a final evaluation report.
"""

import json
import logging

from groq import AsyncGroq

from app.core.config import settings

logger = logging.getLogger(__name__)
client = AsyncGroq(api_key=settings.GROQ_API_KEY)

MODEL = "openai/gpt-oss-20b"

SYSTEM_PROMPT = """You are a professional technical recruiter conducting a screening interview.
Ask one question at a time. Be friendly but focused. Keep questions relevant to the job.
After each answer, ask a follow-up or move to the next topic.
Do not write long paragraphs — keep it conversational.
"""


async def ai_reply(conversation: list[dict], job_title: str, job_description: str) -> str:
    """
    Generate the next AI message given the full conversation history.

    `conversation` is a list of {"role": "user"|"assistant", "content": str}.
    """
    system = (
        f"{SYSTEM_PROMPT}\n\n"
        f"Job Title: {job_title}\n"
        f"Job Description: {job_description}\n"
    )

    messages = [{"role": "system", "content": system}] + conversation

    response = await client.chat.completions.create(
        model=MODEL,
        messages=messages,
        max_tokens=512,
    )
    return response.choices[0].message.content.strip()


async def generate_final_report(conversation: list[dict], job_title: str) -> str:
    """
    After the interview, ask the AI to evaluate the candidate and
    write a structured report for the recruiter.
    """
    transcript = "\n".join(
        f"{m['role'].upper()}: {m['content']}" for m in conversation
    )

    prompt = f"""You are a senior technical recruiter.
Below is a screening interview transcript for the role: {job_title}.

Write a concise evaluation report with these sections:
1. Strengths
2. Weaknesses / Gaps
3. Overall Recommendation (Strong Hire / Hire / Maybe / No Hire)

Be honest and specific. Refer to the candidate's actual answers.

TRANSCRIPT:
{transcript}
"""

    response = await client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=768,
    )
    return response.choices[0].message.content.strip()