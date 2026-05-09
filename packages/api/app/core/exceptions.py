"""
Velor Nuit API — Custom Exception Hierarchy

Defines domain-specific exceptions mapped to HTTP status codes.
Following the Open/Closed Principle: new error types extend the
base classes without modifying existing handlers.
"""
from fastapi import HTTPException, status


class VelorNuitException(Exception):
    """Base exception for all Velor Nuit domain errors."""
    pass


# ── 400 Bad Request ───────────────────────────────────────────────────────────
class BadRequestError(HTTPException):
    def __init__(self, detail: str = "Bad request"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


# ── 401 Unauthorized ──────────────────────────────────────────────────────────
class InvalidCredentialsError(HTTPException):
    def __init__(self, detail: str = "Invalid credentials"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )


class TokenExpiredError(HTTPException):
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"},
        )


class InvalidTokenError(HTTPException):
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate token",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ── 403 Forbidden ─────────────────────────────────────────────────────────────
class ForbiddenError(HTTPException):
    def __init__(self, detail: str = "You do not have permission to perform this action"):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail)


# ── 404 Not Found ─────────────────────────────────────────────────────────────
class NotFoundError(HTTPException):
    def __init__(self, resource: str = "Resource"):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{resource} not found",
        )


# ── 409 Conflict ──────────────────────────────────────────────────────────────
class AlreadyExistsError(HTTPException):
    def __init__(self, detail: str = "Resource already exists"):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail)


# ── 422 Unprocessable ─────────────────────────────────────────────────────────
class ValidationError(HTTPException):
    def __init__(self, detail: str = "Validation failed"):
        super().__init__(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=detail,
        )


# ── 429 Rate Limit ────────────────────────────────────────────────────────────
class RateLimitError(HTTPException):
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please try again later.",
        )


# ── Domain Exceptions ─────────────────────────────────────────────────────────
class UserNotFoundError(NotFoundError):
    def __init__(self):
        super().__init__(resource="User")


class PostNotFoundError(NotFoundError):
    def __init__(self):
        super().__init__(resource="Post")


class ItineraryNotFoundError(NotFoundError):
    def __init__(self):
        super().__init__(resource="Itinerary")


class EmailAlreadyRegisteredError(AlreadyExistsError):
    def __init__(self):
        super().__init__("An account with this email already exists")


class UsernameAlreadyTakenError(AlreadyExistsError):
    def __init__(self):
        super().__init__("This username is already taken")


class AccountDeactivatedError(ForbiddenError):
    def __init__(self):
        super().__init__("This account has been deactivated")
