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