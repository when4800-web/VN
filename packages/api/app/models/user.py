"""
Velor Nuit API — User ORM Model

Maps to the `users` table. Handles photographer/traveler distinction,
OAuth provider tracking, and social counts.
"""
import uuid
from datetime import datetime

from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class User(BaseModel):
    __tablename__ = "users"

    # ── Identity ──────────────────────────────────────────────
    username: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str | None] = mapped_column(Text, nullable=True)
    full_name: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # ── Profile ───────────────────────────────────────────────
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    website_url: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Verification & Role ───────────────────────────────────
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    is_photographer: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # ── Location ──────────────────────────────────────────────
    location_city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    location_country: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # ── Social Counts (denormalized for performance) ──────────
    follower_count: Mapped[int] = mapped_column(Integer, default=0)
    following_count: Mapped[int] = mapped_column(Integer, default=0)
    post_count: Mapped[int] = mapped_column(Integer, default=0)

    # ── Account Type ──────────────────────────────────────────
    # standard | creator | brand
    account_type: Mapped[str] = mapped_column(String(20), default="standard")

    # ── OAuth Provider ────────────────────────────────────────
    # email | google | apple
    auth_provider: Mapped[str] = mapped_column(String(20), default="email")
    oauth_provider_id: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # ── Relationships ─────────────────────────────────────────
    posts: Mapped[list["Post"]] = relationship(  # type: ignore[name-defined]
        "Post", back_populates="user", cascade="all, delete-orphan"
    )
    followers: Mapped[list["Follow"]] = relationship(  # type: ignore[name-defined]
        "Follow",
        foreign_keys="Follow.following_id",
        back_populates="following",
        cascade="all, delete-orphan",
    )
    following: Mapped[list["Follow"]] = relationship(  # type: ignore[name-defined]
        "Follow",
        foreign_keys="Follow.follower_id",
        back_populates="follower",
        cascade="all, delete-orphan",
    )
    notifications_received: Mapped[list["Notification"]] = relationship(  # type: ignore[name-defined]
        "Notification",
        foreign_keys="Notification.recipient_id",
        back_populates="recipient",
        cascade="all, delete-orphan",
    )
    collections: Mapped[list["Collection"]] = relationship(  # type: ignore[name-defined]
        "Collection", back_populates="user", cascade="all, delete-orphan"
    )
    itineraries: Mapped[list["Itinerary"]] = relationship(  # type: ignore[name-defined]
        "Itinerary", back_populates="user", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<User id={self.id} username={self.username!r}>"
