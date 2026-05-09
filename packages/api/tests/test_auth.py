"""
Tests for authentication endpoints.
"""
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient):
    resp = await client.post("/v1/auth/register", json={
        "username": "testuser",
        "email": "test@example.com",
        "password": "Secure123",
        "full_name": "Test User",
    })
    assert resp.status_code == 201
    data = resp.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_register_duplicate_email(client: AsyncClient):
    payload = {
        "username": "user1", "email": "dup@example.com",
        "password": "Secure123",
    }
    await client.post("/v1/auth/register", json=payload)
    payload["username"] = "user2"
    resp = await client.post("/v1/auth/register", json=payload)
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_register_weak_password(client: AsyncClient):
    resp = await client.post("/v1/auth/register", json={
        "username": "weakuser", "email": "weak@example.com",
        "password": "nouppernumber",
    })
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient):
    await client.post("/v1/auth/register", json={
        "username": "logintest", "email": "login@example.com",
        "password": "Secure123",
    })
    resp = await client.post("/v1/auth/login", json={
        "email": "login@example.com", "password": "Secure123",
    })
    assert resp.status_code == 200
    assert "access_token" in resp.json()


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient):
    await client.post("/v1/auth/register", json={
        "username": "wrongpw", "email": "wrongpw@example.com",
        "password": "Secure123",
    })
    resp = await client.post("/v1/auth/login", json={
        "email": "wrongpw@example.com", "password": "WrongPass1",
    })
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_get_me_authenticated(client: AsyncClient):
    reg = await client.post("/v1/auth/register", json={
        "username": "metest", "email": "me@example.com",
        "password": "Secure123",
    })
    token = reg.json()["access_token"]
    resp = await client.get(
        "/v1/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert resp.status_code == 200
    assert resp.json()["email"] == "me@example.com"


@pytest.mark.asyncio
async def test_get_me_unauthenticated(client: AsyncClient):
    resp = await client.get("/v1/auth/me")
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_refresh_token(client: AsyncClient):
    reg = await client.post("/v1/auth/register", json={
        "username": "refreshtest", "email": "refresh@example.com",
        "password": "Secure123",
    })
    refresh_token = reg.json()["refresh_token"]
    resp = await client.post("/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert resp.status_code == 200
    assert "access_token" in resp.json()


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    resp = await client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"
