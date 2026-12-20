"""
Email notification background tasks.

For development we just log the email to the console.
In production you would plug in SMTP (Gmail, SendGrid, etc.).
"""

import logging
import smtplib
from email.message import EmailMessage

from app.celery_app import celery_app
from app.core.config import settings

logger = logging.getLogger(__name__)


@celery_app.task
def send_email_task(to_email: str, subject: str, body: str):
    """
    Send an email. If SMTP settings are missing, just log it (dev mode).
    """
    # Dev mode: no SMTP config -> log instead of sending
    smtp_host = getattr(settings, "SMTP_HOST", None)
    if not smtp_host:
        logger.info(
            "📧 [DEV EMAIL] to=%s subject=%s\n%s",
            to_email, subject, body,
        )
        return

    # Real SMTP send
    msg = EmailMessage()
    msg["From"] = settings.SMTP_FROM
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP(smtp_host, getattr(settings, "SMTP_PORT", 587)) as server:
        server.starttls()
        server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(msg)
        