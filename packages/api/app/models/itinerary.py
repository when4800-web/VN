"""
Velor Nuit API — Itinerary ORM Models
"""
import uuid

from sqlalchemy import Boolean, DECIMAL, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class Itinerary(BaseModel):
    __tablename__ = "itineraries"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    cover_image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    total_days: Mapped[int | None] = mapped_column(Integer, nullable=True)
    total_cost_usd: Mapped[float | None] = mapped_column(DECIMAL(10, 2), nullable=True)
    is_public: Mapped[bool] = mapped_column(Boolean, default=False)
    view_count: Mapped[int] = mapped_column(Integer, default=0)
    save_count: Mapped[int] = mapped_column(Integer, default=0)

    user: Mapped["User"] = relationship("User", back_populates="itineraries")  # type: ignore
    stops: Mapped[list["ItineraryStop"]] = relationship(
        "ItineraryStop", back_populates="itinerary",
        cascade="all, delete-orphan", order_by="ItineraryStop.stop_order",
    )


class ItineraryStop(BaseModel):
    __tablename__ = "itinerary_stops"

    itinerary_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("itineraries.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    post_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("posts.id"), nullable=True,
    )
    stop_order: Mapped[int] = mapped_column(Integer, nullable=False)
    day_number: Mapped[int | None] = mapped_column(Integer, nullable=True)
    title: Mapped[str | None] = mapped_column(String(200), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    latitude: Mapped[float | None] = mapped_column(DECIMAL(10, 8), nullable=True)
    longitude: Mapped[float | None] = mapped_column(DECIMAL(11, 8), nullable=True)

    itinerary: Mapped["Itinerary"] = relationship("Itinerary", back_populates="stops")
    post: Mapped["Post | None"] = relationship("Post")  # type: ignore
