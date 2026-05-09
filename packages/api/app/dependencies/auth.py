"""
Velor Nuit API — FastAPI Dependency Factories

Wires repositories, services, and authenticated user into route handlers.
This is where Dependency Inversion is made concrete — callers receive
constructed service instances, never caring about their implementation.
"""
from typing import Annotated
from uuid import UUID

import redis.asyncio as aioredis
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import InvalidTokenError, UserNotFoundError
from app.core.security import TokenType, decode_token
from app.models.user import User
from app.repositories.token_repository import TokenRepository, get_redis
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService

_bearer_scheme = HTTPBearer()


# ── Repository Dependencies ───────────────────────────────────────────────────
async def get_user_repo(session: Annotated[AsyncSession, Depends(get_db)]) -> UserRepository:
    return UserRepository(session)


async def get_token_repo(redis: Annotated[aioredis.Redis, Depends(get_redis)]) -> TokenRepository:
    return TokenRepository(redis)


# ── Service Dependencies ──────────────────────────────────────────────────────
async def get_auth_service(
    user_repo: Annotated[UserRepository, Depends(get_user_repo)],
    token_repo: Annotated[TokenRepository, Depends(get_token_repo)],
) -> AuthService:
    return AuthService(user_repo=user_repo, token_repo=token_repo)


# ── Auth Guard ────────────────────────────────────────────────────────────────
async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(_bearer_scheme)],
    user_repo: Annotated[UserRepository, Depends(get_user_repo)],
    token_repo: Annotated[TokenRepository, Depends(get_token_repo)],
) -> User:
    """
    Validates the Bearer token and returns the authenticated user.
    Raises 401 if token is invalid, expired, or blacklisted.
    """
    token = credentials.credentials
    try:
        payload = decode_token(token)
    except JWTError:
        raise InvalidTokenError()

    if payload.get("type") != TokenType.ACCESS:
        raise InvalidTokenError()

    user_id = payload.get("sub")
    if not user_id:
        raise InvalidTokenError()

    user = await user_repo.get_by_id(UUID(user_id))
    if not user:
        raise UserNotFoundError()
    if not user.is_active:
        raise InvalidTokenError()

    return user


# ── Optional Auth (for public endpoints that behave differently when authed) ──
async def get_optional_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))],
    user_repo: Annotated[UserRepository, Depends(get_user_repo)],
) -> User | None:
    """Returns the authenticated user or None if no valid token provided."""
    if not credentials:
        return None
    try:
        payload = decode_token(credentials.credentials)
        user_id = payload.get("sub")
        if user_id:
            return await user_repo.get_by_id(UUID(user_id))
    except JWTError:
        pass
    return None


# ── Type Aliases ──────────────────────────────────────────────────────────────
CurrentUser = Annotated[User, Depends(get_current_user)]
OptionalUser = Annotated[User | None, Depends(get_optional_user)]
AuthSvc = Annotated[AuthService, Depends(get_auth_service)]
