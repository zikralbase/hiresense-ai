"""
Embedding service using sentence-transformers (runs locally, free).
"""

import logging
from sentence_transformers import SentenceTransformer

logger = logging.getLogger(__name__)

# Load model once at import time. 384 dimensions, fast, good quality.
_model = SentenceTransformer("all-MiniLM-L6-v2")


def embed_text(text: str) -> list[float]:
    """Convert text to a 384-dimensional vector."""
    if not text or not text.strip():
        return [0.0] * 384
    vector = _model.encode(text, normalize_embeddings=True)
    return vector.tolist()