"""
Velor Nuit API — Authentication Service

Contains all authentication business logic.
Single Responsibility: only auth workflows (register, login, token management).
Depends on repository abstractions, not DB directly (DIP).
"""
from uuid import UUID

from jose import JWTError

from app.core.exceptions import (
    EmailAlreadyRegisteredError,
    InvalidCredentialsError,
    InvalidTokenError,
    TokenExpiredError,
    UsernameAlreadyTakenError,
    UserNotFoundError,
)
from app.core.security import (
    TokenType,
    create_access_token,
    create_password_reset_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories.token_repository import TokenRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenPair,
)


class AuthService:
    """
    Orchestrates authentication workflows.
    All methods are pure business logic — no HTTP, no DB queries.
    """

    def __init__(
        self,
        user_repo: UserRepository,
        token_repo: TokenRepository,
    ) -> None:
        self._user_repo = user_repo
        self._token_repo = token_repo

    # ── Register ──────────────────────────────────────────────
    async def register(self, data: RegisterRequest) -> tuple[User, TokenPair]:
        """Create a new user account and return token pair."""
        if await self._user_repo.email_exists(data.email):
            raise EmailAlreadyRegisteredError()
        if await self._user_repo.username_exists(data.username):
            raise UsernameAlreadyTakenError()

        user = await self._user_repo.create(
            username=data.username,
            email=data.email,
            password_hash=hash_password(data.password),
            full_name=data.full_name,
            auth_provider="email",
        )

        tokens = self._issue_token_pair(user.id)
        return user, tokens

    # ── Login ─────────────────────────────────────────────────
    async def login(self, data: LoginRequest) -> tuple[User, TokenPair]:
        """Authenticate with email/password and return token pair."""
        user = await self._user_repo.get_by_email(data.email)
        if not user or not user.password_hash:
            raise InvalidCredentialsError()
        if not verify_password(data.password, user.password_hash):
            raise InvalidCredentialsError()
        if not user.is_active:
            raise InvalidCredentialsError("Account is deactivated")

        tokens = self._issue_token_pair(user.id)
        return user, tokens

    # ── Token Refresh ─────────────────────────────────────────
    async def refresh_tokens(self, refresh_token: str) -> TokenPair:
        """Validate refresh token, issue new pair, blacklist old token."""
        try:
            payload = decode_token(refresh_token)
        except JWTError:
            raise InvalidTokenError()

        if payload.get("type") != TokenType.REFRESH:
            raise InvalidTokenError()

        if await self._token_repo.is_refresh_token_blacklisted(refresh_token):
            raise InvalidTokenError()

        user_id = payload.get("sub")
        if not user_id:
            raise InvalidTokenError()

        # Blacklist the old refresh token (rotation)
        await self._token_repo.blacklist_refresh_token(refresh_token)

        return self._issue_token_pair(UUID(user_id))

    # ── Logout ────────────────────────────────────────────────
    async def logout(self, refresh_token: str) -> None:
        """Invalidate a refresh token immediately."""
        await self._token_repo.blacklist_refresh_token(refresh_token)

    # ── Google OAuth ──────────────────────────────────────────
    async def authenticate_google(self, google_user_info: dict) -> tuple[User, TokenPair]:
        """Find or create a user from Google OAuth user info."""
        google_id = google_user_info["sub"]
        email = google_user_info["email"]

        # Check if already linked
        user = await self._user_repo.get_by_oauth("google", google_id)
        if user:
            tokens = self._issue_token_pair(user.id)
            return user, tokens

        # Check if email exists (link accounts)
        user = await self._user_repo.get_by_email(email)
        if user:
            await self._user_repo.update(
                user.id,
                auth_provider="google",
                oauth_provider_id=google_id,
                avatar_url=google_user_info.get("picture"),
            )
            tokens = self._issue_token_pair(user.id)
            return user, tokens

        # Create new user
        base_username = email.split("@")[0].lower().replace(".", "_")
        username = base_username
        suffix = 1
        while await self._user_repo.username_exists(username):
            username = f"{base_username}{suffix}"
            suffix += 1

        user = await self._user_repo.create(
            username=username,
            email=email,
            full_name=google_user_info.get("name"),
            avatar_url=google_user_info.get("picture"),
            auth_provider="google",
            oauth_provider_id=google_id,
            is_verified=google_user_info.get("email_verified", False),
        )

        tokens = self._issue_token_pair(user.id)
        return user, tokens

    # ── Password Reset ────────────────────────────────────────
    async def initiate_password_reset(self, email: str) -> str | None:
        """Generate and store a reset token. Returns token (caller sends email)."""
        user = await self._user_repo.get_by_email(email)
        if not user:
            return None  # Don't reveal if email exists
        token = create_password_reset_token(email)
        await self._token_repo.store_reset_token(email, token)
        return token

    async def complete_password_reset(self, token: str, new_password: str) -> bool:
        """Validate reset token and update password."""
        try:
            payload = decode_token(token)
        except JWTError:
            raise InvalidTokenError()

        if payload.get("type") != TokenType.PASSWORD_RESET:
            raise InvalidTokenError()

        email = payload.get("sub")
        stored_token = await self._token_repo.get_reset_token(email)
        if stored_token != token:
            raise InvalidTokenError()

        user = await self._user_repo.get_by_email(email)
        if not user:
            raise UserNotFoundError()

        await self._user_repo.update(user.id, password_hash=hash_password(new_password))
        await self._token_repo.delete_reset_token(email)
        return True

    # ── Private ───────────────────────────────────────────────
    def _issue_token_pair(self, user_id: UUID) -> TokenPair:
        return TokenPair(
            access_token=create_access_token(user_id),
            refresh_token=create_refresh_token(user_id),
        )
