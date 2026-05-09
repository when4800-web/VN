"""
Models package — import all models here so Alembic can discover them
and SQLAlchemy can resolve all relationships.
"""
from app.models.base import Base, BaseModel  # noqa: F401
from app.models.user import User  # noqa: F401
from app.models.post import Post  # noqa: F401
from app.models.social import Follow, Like, Collection, Save, Comment  # noqa: F401
from app.models.itinerary import Itinerary, ItineraryStop  # noqa: F401
from app.models.tag import Tag, PostTag, GearTag  # noqa: F401
from app.models.notification import Notification  # noqa: F401

__all__ = [
    "Base", "BaseModel",
    "User",
    "Post",
    "Follow", "Like", "Collection", "Save", "Comment",
    "Itinerary", "ItineraryStop",
    "Tag", "PostTag", "GearTag",
    "Notification",
]
