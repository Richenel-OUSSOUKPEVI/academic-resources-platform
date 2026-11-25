"""Tests d'authentification : inscription et connexion."""
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient):
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "etudiant@test.com",
            "full_name": "Étudiant Test",
            "password": "Password123",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "etudiant@test.com"
    assert data["role"] == "student"
    assert "password_hash" not in data


@pytest.mark.asyncio
async def test_register_duplicate_email(client: AsyncClient):
    payload = {
        "email": "dup@test.com",
        "full_name": "Dupliquer Test",
        "password": "Password123",
    }
    await client.post("/api/v1/auth/register", json=payload)
    response = await client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 409


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient):
    # Inscription préalable
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "login@test.com",
            "full_name": "Login Test",
            "password": "Password123",
        },
    )
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "login@test.com", "password": "Password123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient):
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "wrong@test.com",
            "full_name": "Wrong Pass",
            "password": "Password123",
        },
    )
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "wrong@test.com", "password": "MauvaisMotDePasse"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_profile_authenticated(client: AsyncClient):
    # Inscription + connexion
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "profile@test.com",
            "full_name": "Profile Test",
            "password": "Password123",
        },
    )
    login_resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "profile@test.com", "password": "Password123"},
    )
    token = login_resp.json()["access_token"]

    response = await client.get(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["email"] == "profile@test.com"


@pytest.mark.asyncio
async def test_get_profile_unauthenticated(client: AsyncClient):
    response = await client.get("/api/v1/users/me")
    # HTTPBearer retourne 403 si le header Authorization est absent
    assert response.status_code in (401, 403)
