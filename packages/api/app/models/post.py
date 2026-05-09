"""
Velor Nuit API — Post ORM Model

The central model: stores photo metadata, GPS coordinates (PostGIS),
EXIF data, trip intelligence fields, and engagement counters.
"""
import uuid

from geoalchemy2 import Geography
from sqlalchemy import (
    BigInteger,
    Boolean,
    Column,
    DECIMAL,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class Post(BaseModel):
    __tablename__ = "posts"

    # ── Author ────────────────────────────────────────────────
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ── Content ───────────────────────────────────────────────
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    image_thumb_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_original_s3_key: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Location Intelligence ─────────────────────────────────
    latitude: Mapped[float | None] = mapped_column(DECIMAL(10, 8), nullable=True)
    longitude: Mapped[float | None] = mapped_column(DECIMAL(11, 8), nullable=True)
    # PostGIS geography point for spatial queries
    geo_point = Column(Geography(geometry_type="POINT", srid=4326), nullable=True)
    location_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    location_city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    location_country: Mapped[str | None] = mapped_column(String(100), nullable=True)
    location_place_id: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # ── Temporal Intelligence ─────────────────────────────────
    # golden_hour_morning | golden_hour_evening | blue_hour | midday | night
    best_time_of_day: Mapped[str | None] = mapped_column(String(50), nullable=True)
    # spring | summer | autumn | winter | any
    best_season: Mapped[str | None] = mapped_column(String(20), nullable=True)

    # ── EXIF / Gear Data ──────────────────────────────────────
    camera_make: Mapped[str | None] = mapped_column(String(100), nullable=True)
    camera_model: Mapped[str | None] = mapped_column(String(100), nullable=True)
    lens_model: Mapped[str | None] = mapped_column(String(100), nullable=True)
    focal_length: Mapped[str | None] = mapped_column(String(20), nullable=True)
    aperture: Mapped[str | None] = mapped_column(String(20), nullable=True)
    shutter_speed: Mapped[str | None] = mapped_column(String(20), nullable=True)
    iso: Mapped[int | None] = mapped_column(Integer, nullable=True)
    exif_extracted: Mapped[bool] = mapped_column(Boolean, default=False)

    # ── Travel Intelligence ───────────────────────────────────
    estimated_cost_usd: Mapped[float | None] = mapped_column(DECIMAL(10, 2), nullable=True)
    # low | moderate | high
    crowd_level: Mapped[str | None] = mapped_column(String(20), nullable=True)
    # easy | moderate | difficult | extreme
    accessibility: Mapped[str | None] = mapped_column(String(20), nullable=True)
    permit_required: Mapped[bool] = mapped_column(Boolean, default=False)
    permit_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Engagement (denormalized counters) ────────────────────
    like_count: Mapped[int] = mapped_column(Integer, default=0)
    save_count: Mapped[int] = mapped_column(Integer, default=0)
    comment_count: Mapped[int] = mapped_column(Integer, default=0)
    view_count: Mapped[int] = mapped_column(Integer, default=0)

    # ── Moderation ────────────────────────────────────────────
    is_published: Mapped[bool] = mapped_column(Boolean, default=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    # pending | approved | rejected
    moderation_status: Mapped[str] = mapped_column(String(20), default="approved")

    # ── Relationships ─────────────────────────────────────────
    user: Mapped["User"] = relationship("User", back_populates="posts")  # type: ignore[name-defined]
    comments: Mapped[list["Comment"]] = relationship(  # type: ignore[name-defined]
        "Comment", back_populates="post", cascade="all, delete-orphan"
    )
    likes: Mapped[list["Like"]] = relationship(  # type: ignore[name-defined]
        "Like", back_populates="post", cascade="all, delete-orphan"
    )
    saves: Mapped[list["Save"]] = relationship(  # type: ignore[name-defined]
        "Save", back_populates="post", cascade="all, delete-orphan"
    )
    gear_tags: Mapped[list["GearTag"]] = relationship(  # type: ignore[name-defined]
        "GearTag", back_populates="post", cascade="all, delete-orphan"
    )
    post_tags: Mapped[list["PostTag"]] = relationship(  # type: ignore[name-defined]
        "PostTag", back_populates="post", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("posts_geo_idx", "geo_point", postgresql_using="gist"),
        Index("posts_created_at_idx", "created_at"),
        Index("posts_user_id_idx", "user_id"),
        Index("posts_moderation_idx", "moderation_status", "is_published"),
    )

    def __repr__(self) -> str:
        return f"<Post id={self.id} user_id={self.user_id}>"
