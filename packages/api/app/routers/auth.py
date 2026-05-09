"""
Velor Nuit API — Auth Router

Thin controller: validate input → call service → return response.
No business logic here. All heavy lifting is in AuthService.
"""
from typing import Annotated

import httpx
from fastapi import APIRouter, Depends, status

from app.core.config import get_settings
from app.core.exceptions import BadRequestError
from app.dependencies.auth import AuthSvc, CurrentUser
from app.schemas.auth import (
    AccessToken,
    ForgotPasswordRequest,
    GoogleOAuthRequest,
    LoginRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenPair,
)
from app.schemas.user import UserPrivate

settings = get_settings()
router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=TokenPair,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new account",
)
async def register(data: RegisterRequest, auth_svc: AuthSvc):
    user, tokens = await auth_svc.register(data)
    return tokens


@router.post("/login", response_model=TokenPair, summary="Login with email/password")
async def login(data: LoginRequest, auth_svc: AuthSvc):
    _, tokens = await auth_svc.login(data)
    return tokens


@router.post("/refresh", response_model=TokenPair, summary="Refresh access token")
async def refresh(data: RefreshRequest, auth_svc: AuthSvc):
    return await auth_svc.refresh_tokens(data.refresh_token)


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout — invalidate refresh token",
)
async def logout(data: RefreshRequest, auth_svc: AuthSvc):
    await auth_svc.logout(data.refresh_token)
    return MessageResponse(message="Logged out successfully")


@router.post(
    "/oauth/google",
    response_model=TokenPair,
    summary="Authenticate via Google OAuth",
)
async def google_oauth(data: GoogleOAuthRequest, auth_svc: AuthSvc):
    """Exchange a Google ID token for Velor Nuit access + refresh tokens."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": data.id_token},
        )
    if resp.status_code != 200:
        raise BadRequestError("Invalid Google ID token")

    google_info = resp.json()
    if google_info.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise BadRequestError("Token audience mismatch")

    _, tokens = await auth_svc.authenticate_google(google_info)
    return tokens


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    summary="Request password reset email",
)
async def forgot_password(data: ForgotPasswordRequest, auth_svc: AuthSvc):
    # Always respond with 200 to prevent email enumeration
    await auth_svc.initiate_password_reset(data.email)
    return MessageResponse(message="If that email exists, a reset link has been sent")


@router.post("/reset-password", response_model=MessageResponse, summary="Reset password with token")
async def reset_password(data: ResetPasswordRequest, auth_svc: AuthSvc):
    await auth_svc.complete_password_reset(data.token, data.new_password)
    return MessageResponse(message="Password updated successfully")


@router.get("/me", response_model=UserPrivate, summary="Get current authenticated user")
async def get_me(current_user: CurrentUser):
    return current_user
