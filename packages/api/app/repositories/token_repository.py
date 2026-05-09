"""
Velor Nuit API — Token Repository (Redis-backed)

Manages refresh token blacklist and password reset tokens in Redis.
Single Responsibility: only token persistence concerns live here.
"""
from datetime import timedelta

import redis.asyncio as aioredis

from app.core.config import get_settings

settings = get_settings()

_BLACKLIST_PREFIX = "token:blacklist:"
_RESET_PREFIX = "token:reset:"


class TokenRepository:
    """
    Redis-backed token storage.
    - Blacklists invalidated refresh tokens (supports logout + rotation)
    - Stores password reset tokens with TTL
    """

    def __init__(self, redis_client: aioredis.Redis) -> None:
        self._redis = redis_client

    # ── Refresh Token Blacklist ────────────────────────────────
    async def blacklist_refresh_token(self, token: str) -> None:
        """Add a refresh token to the blacklist. TTL = refresh token lifetime."""
        key = f"{_BLACKLIST_PREFIX}{token}"
        ttl = int(timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS).total_seconds())
        await self._redis.setex(key, ttl, "1")

    async def is_refresh_token_blacklisted(self, token: str) -> bool:
        """Return True if the refresh token has been invalidated."""
        key = f"{_BLACKLIST_PREFIX}{token}"
        return await self._redis.exists(key) == 1

    # ── Password Reset Tokens ──────────────────────────────────
    async def store_reset_token(self, email: str, token: str) -> None:
        """Store a password reset token keyed by email. TTL = 1 hour."""
        key = f"{_RESET_PREFIX}{email}"
        await self._redis.setex(key, 3600, token)

    async def get_reset_token(self, email: str) -> str | None:
        """Retrieve the stored reset token for an email."""
        key = f"{_RESET_PREFIX}{email}"
        value = await self._redis.get(key)
        return value.decode() if value else None

    async def delete_reset_token(self, email: str) -> None:
        """Remove the reset token after successful use."""
        await self._redis.delete(f"{_RESET_PREFIX}{email}")


async def get_redis() -> aioredis.Redis:
    """FastAPI dependency — yields a Redis connection."""
    client = aioredis.from_url(settings.REDIS_URL, decode_responses=False)
    try:
        yield client
    finally:
        await client.aclose()
