"""
Velor Nuit API — User Pydantic Schemas
"""
import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserPublic(BaseModel):
    """Public-facing user profile — never exposes password_hash or email."""
    id: uuid.UUID
    username: str
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    website_url: Optional[str] = None
    is_verified: bool
    is_photographer: bool
    location_city: Optional[str] = None
    location_country: Optional[str] = None
    follower_count: int
    following_count: int
    post_count: int
    account_type: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserPrivate(UserPublic):
    """Own profile — includes email."""
    email: str
    auth_provider: str


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = Field(None, max_length=100)
    bio: Optional[str] = Field(None, max_length=500)
    website_url: Optional[str] = None
    location_city: Optional[str] = Field(None, max_length=100)
    location_country: Optional[str] = Field(None, max_length=100)
