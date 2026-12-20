"""
Celery application configuration.

The Celery worker reads this to know:
  - where Redis is (the broker)
  - where to find tasks (autodiscover)
"""

from celery import Celery

from app.core.config import settings

celery_app = Celery(
    "hiresense",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    # Optional: route tasks to a queue
    task_default_queue="hiresense",
)
# Import task modules so Celery registers them when the worker starts.
# These imports are load-bearing — removing them makes tasks unregistered.
from app.tasks import email_tasks, resume_tasks  # noqa: F401