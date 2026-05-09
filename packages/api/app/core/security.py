"""
Velor Nuit API — Security Utilities

Single Responsibility: this module owns all cryptographic operations.
- Password hashing (bcrypt)
- JWT encoding / decoding (access + refresh tokens)
- Token type discrimination

Nothing else. No DB calls. No business logic.
"""
from datetime import datetime, timedelta, timezone
from enum import Enum
from typing import Any
from uuid import UUID

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings

settings = get_settings()

# ── Password Hashing ──────────────────────────────────────────────────────────
_pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    """Hash a plain-text password with bcrypt (cost factor 12)."""
    return _pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Securely compare a plain-text password against a stored hash."""
    return _pwd_context.verify(plain_password, hashed_password)


# ── Token Types ───────────────────────────────────────────────────────────────
class TokenType(str, Enum):
    ACCESS = "access"
    REFRESH = "refresh"
    PASSWORD_RESET = "password_reset"


# ── JWT Token Generation ──────────────────────────────────────────────────────
def create_access_token(subject: str | UUID, extra_claims: dict[str, Any] | None = None) -> str:
    """
    Create a short-lived JWT access token.
    Expires in ACCESS_TOKEN_EXPIRE_MINUTES (default: 15 min).
    """
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload: dict[str, Any] = {
        "sub": str(subject),
        "type": TokenType.ACCESS,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    if extra_claims:
        payload.update(extra_claims)
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(subject: str | UUID) -> str:
    """
    Create a long-lived JWT refresh token.
    Expires in REFRESH_TOKEN_EXPIRE_DAYS (default: 30 days).
    """
    expire = datetime.now(timezone.utc) + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )
    payload: dict[str, Any] = {
        "sub": str(subject),
        "type": TokenType.REFRESH,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_password_reset_token(email: str) -> str:
    """Create a short-lived token for password reset links (1 hour)."""
    expire = datetime.now(timezone.utc) + timedelta(hours=1)
    payload: dict[str, Any] = {
        "sub": email,
        "type": TokenType.PASSWORD_RESET,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


# ── JWT Token Decoding ────────────────────────────────────────────────────────
def decode_token(token: str) -> dict[str, Any]:
    """
    Decode and validate a JWT token. Raises JWTError on failure.
    Callers should handle JWTError appropriately.
    """
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])


def get_token_subject(token: str) -> str:
    """Extract the 'sub' claim from a valid JWT."""
    payload = decode_token(token)
    return payload["sub"]
