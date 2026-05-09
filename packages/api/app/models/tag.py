"""
Velor Nuit API — Tag & GearTag ORM Models
"""
import uuid

from sqlalchemy import ForeignKey, Integer, PrimaryKeyConstraint, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, BaseModel, TimestampMixin


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    post_count: Mapped[int] = mapped_column(Integer, default=0)

    post_tags: Mapped[list["PostTag"]] = relationship("PostTag", back_populates="tag")


class PostTag(Base):
    __tablename__ = "post_tags"

    post_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("posts.id", ondelete="CASCADE"), nullable=False
    )
    tag_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("tags.id", ondelete="CASCADE"), nullable=False
    )

    post: Mapped["Post"] = relationship("Post", back_populates="post_tags")  # type: ignore
    tag: Mapped["Tag"] = relationship("Tag", back_populates="post_tags")

    __table_args__ = (PrimaryKeyConstraint("post_id", "tag_id"),)


class GearTag(BaseModel):
    """Camera gear tagged on a post, with optional affiliate link."""
    __tablename__ = "gear_tags"

    post_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("posts.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    # camera | lens | tripod | drone | filter | bag
    gear_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    brand: Mapped[str | None] = mapped_column(String(100), nullable=True)
    model: Mapped[str | None] = mapped_column(String(200), nullable=True)
    affiliate_url: Mapped[str | None] = mapped_column(Text, nullable=True)

    post: Mapped["Post"] = relationship("Post", back_populates="gear_tags")  # type: ignore
