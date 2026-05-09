"""
Velor Nuit API — Social Graph Models

Follow, Like, Save, Comment, Collection — all social interaction
models in one file for related-concern grouping.
"""
import uuid
from datetime import datetime

from sqlalchemy import Boolean, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, BaseModel, TimestampMixin


# ── Follow ────────────────────────────────────────────────────────────────────
class Follow(Base, TimestampMixin):
    """
    Directed follow relationship: follower → following.
    UNIQUE(follower_id, following_id) prevents duplicate follows.
    """
    __tablename__ = "follows"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    follower_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    following_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    follower: Mapped["User"] = relationship(  # type: ignore[name-defined]
        "User", foreign_keys=[follower_id], back_populates="following"
    )
    following: Mapped["User"] = relationship(  # type: ignore[name-defined]
        "User", foreign_keys=[following_id], back_populates="followers"
    )

    __table_args__ = (UniqueConstraint("follower_id", "following_id"),)


# ── Like ──────────────────────────────────────────────────────────────────────
class Like(Base, TimestampMixin):
    """Post like. UNIQUE(user_id, post_id) ensures idempotent toggles."""
    __tablename__ = "likes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    post_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("posts.id", ondelete="CASCADE"),
        nullable=False,
    )

    post: Mapped["Post"] = relationship("Post", back_populates="likes")  # type: ignore[name-defined]

    __table_args__ = (UniqueConstraint("user_id", "post_id"),)


# ── Collection ────────────────────────────────────────────────────────────────
class Collection(BaseModel):
    """User-curated album of saved posts."""
    __tablename__ = "collections"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    cover_post_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("posts.id"), nullable=True
    )
    is_public: Mapped[bool] = mapped_column(Boolean, default=False)
    post_count: Mapped[int] = mapped_column(Integer, default=0)

    user: Mapped["User"] = relationship("User", back_populates="collections")  # type: ignore[name-defined]
    saves: Mapped[list["Save"]] = relationship("Save", back_populates="collection")  # type: ignore[name-defined]


# ── Save (Bookmark) ───────────────────────────────────────────────────────────
class Save(Base, TimestampMixin):
    """Post bookmark, optionally assigned to a Collection."""
    __tablename__ = "saves"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    post_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("posts.id", ondelete="CASCADE"),
        nullable=False,
    )
    collection_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("collections.id"),
        nullable=True,
    )

    post: Mapped["Post"] = relationship("Post", back_populates="saves")  # type: ignore[name-defined]
    collection: Mapped["Collection | None"] = relationship("Collection", back_populates="saves")  # type: ignore[name-defined]

    __table_args__ = (UniqueConstraint("user_id", "post_id"),)


# ── Comment ───────────────────────────────────────────────────────────────────
class Comment(BaseModel):
    """Threaded comment with parent_comment_id for replies."""
    __tablename__ = "comments"

    post_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("posts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    parent_comment_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("comments.id"),
        nullable=True,
    )
    body: Mapped[str] = mapped_column(Text, nullable=False)
    like_count: Mapped[int] = mapped_column(Integer, default=0)

    post: Mapped["Post"] = relationship("Post", back_populates="comments")  # type: ignore[name-defined]
    replies: Mapped[list["Comment"]] = relationship(
        "Comment",
        foreign_keys=[parent_comment_id],
    )
