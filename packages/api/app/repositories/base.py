"""
Velor Nuit API — Abstract Base Repository

Defines the generic repository interface (Protocol).
All concrete repositories implement this contract, enabling
Dependency Inversion: services depend on abstractions, not concretions.
"""
from abc import ABC, abstractmethod
from typing import Generic, TypeVar
from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.base import BaseModel

ModelT = TypeVar("ModelT", bound=BaseModel)


class AbstractRepository(ABC, Generic[ModelT]):
    """
    Abstract base repository defining the standard CRUD interface.
    Generic over ModelT — the SQLAlchemy ORM model type.
    """

    @abstractmethod
    async def get_by_id(self, id: UUID) -> ModelT | None:
        raise NotImplementedError

    @abstractmethod
    async def create(self, **kwargs) -> ModelT:
        raise NotImplementedError

    @abstractmethod
    async def update(self, id: UUID, **kwargs) -> ModelT | None:
        raise NotImplementedError

    @abstractmethod
    async def soft_delete(self, id: UUID) -> bool:
        raise NotImplementedError


class SQLAlchemyRepository(AbstractRepository[ModelT], Generic[ModelT]):
    """
    Concrete base implementation of the repository pattern using
    SQLAlchemy AsyncSession. Subclasses inherit all CRUD operations
    and can add model-specific query methods.
    """

    def __init__(self, model: type[ModelT], session: AsyncSession) -> None:
        self._model = model
        self._session = session

    async def get_by_id(self, id: UUID) -> ModelT | None:
        result = await self._session.execute(
            select(self._model).where(
                self._model.id == id,
                self._model.deleted_at.is_(None),
            )
        )
        return result.scalar_one_or_none()

    async def create(self, **kwargs) -> ModelT:
        instance = self._model(**kwargs)
        self._session.add(instance)
        await self._session.flush()  # get the ID without committing
        await self._session.refresh(instance)
        return instance

    async def update(self, id: UUID, **kwargs) -> ModelT | None:
        instance = await self.get_by_id(id)
        if not instance:
            return None
        for key, value in kwargs.items():
            setattr(instance, key, value)
        await self._session.flush()
        await self._session.refresh(instance)
        return instance

    async def soft_delete(self, id: UUID) -> bool:
        from datetime import datetime, timezone
        instance = await self.get_by_id(id)
        if not instance:
            return False
        instance.deleted_at = datetime.now(timezone.utc)
        await self._session.flush()
        return True
