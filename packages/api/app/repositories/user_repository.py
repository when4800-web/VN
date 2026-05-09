"""
Velor Nuit API — User Repository

Handles all data access for the User model.
Business logic lives in UserService; this class only queries.
"""
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.repositories.base import SQLAlchemyRepository


class UserRepository(SQLAlchemyRepository[User]):
    """
    Concrete repository for User data access.
    Extends the generic SQLAlchemy base with user-specific queries.
    """

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(User, session)

    async def get_by_email(self, email: str) -> User | None:
        result = await self._session.execute(
            select(User).where(User.email == email, User.deleted_at.is_(None))
        )
        return result.scalar_one_or_none()

    async def get_by_username(self, username: str) -> User | None:
        result = await self._session.execute(
            select(User).where(User.username == username, User.deleted_at.is_(None))
        )
        return result.scalar_one_or_none()

    async def get_by_oauth(self, provider: str, provider_id: str) -> User | None:
        result = await self._session.execute(
            select(User).where(
                User.auth_provider == provider,
                User.oauth_provider_id == provider_id,
                User.deleted_at.is_(None),
            )
        )
        return result.scalar_one_or_none()

    async def email_exists(self, email: str) -> bool:
        return await self.get_by_email(email) is not None

    async def username_exists(self, username: str) -> bool:
        return await self.get_by_username(username) is not None

    async def increment_post_count(self, user_id: UUID) -> None:
        user = await self.get_by_id(user_id)
        if user:
            user.post_count += 1
            await self._session.flush()

    async def increment_follower_count(self, user_id: UUID) -> None:
        user = await self.get_by_id(user_id)
        if user:
            user.follower_count += 1
            await self._session.flush()

    async def decrement_follower_count(self, user_id: UUID) -> None:
        user = await self.get_by_id(user_id)
        if user and user.follower_count > 0:
            user.follower_count -= 1
            await self._session.flush()
