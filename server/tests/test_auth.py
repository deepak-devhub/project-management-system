"""Tests for authentication endpoints."""

import pytest
from fastapi import status


class TestLogin:
    """Tests for POST /auth/login endpoint."""

    def test_login_success(self, client, admin_user):
        """Test successful login."""
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@test.com", "password": "Admin@123"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"

    def test_login_invalid_email(self, client):
        """Test login with non-existent email."""
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "nonexistent@test.com", "password": "Password@123"},
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
        assert response.json()["error_code"] == "UNAUTHORIZED"

    def test_login_invalid_password(self, client, admin_user):
        """Test login with wrong password."""
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@test.com", "password": "WrongPassword@123"},
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_invalid_email_format(self, client):
        """Test login with invalid email format."""
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "invalid-email", "password": "Password@123"},
        )
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_login_missing_password(self, client):
        """Test login with missing password."""
        response = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@test.com"},
        )
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


class TestRefresh:
    """Tests for POST /auth/refresh endpoint."""

    def test_refresh_success(self, client, admin_token):
        """Test successful token refresh."""
        # First login to get refresh token
        login_response = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@test.com", "password": "Admin@123"},
        )
        refresh_token = login_response.json()["refresh_token"]

        # Now refresh
        response = client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        # Token rotation: new refresh token may be different (depends on timing)
        # The important thing is that it's a valid new token
        assert data["refresh_token"] is not None

    def test_refresh_invalid_token(self, client):
        """Test refresh with invalid token."""
        response = client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": "invalid.token.here"},
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_refresh_missing_token(self, client):
        """Test refresh with missing token."""
        response = client.post(
            "/api/v1/auth/refresh",
            json={},
        )
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


class TestLogout:
    """Tests for POST /auth/logout endpoint."""

    def test_logout_success(self, client, admin_token):
        """Test successful logout."""
        login_response = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@test.com", "password": "Admin@123"},
        )
        refresh_token = login_response.json()["refresh_token"]

        response = client.post(
            "/api/v1/auth/logout",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["message"] == "Logged out successfully"

    def test_logout_invalid_token(self, client):
        """Test logout with invalid token."""
        response = client.post(
            "/api/v1/auth/logout",
            json={"refresh_token": "invalid.token"},
        )
        assert response.status_code == status.HTTP_200_OK
        # Still returns 200 for security (doesn't leak info about token validity)

    def test_logout_then_refresh_fails(self, client, admin_user):
        """Test that refresh fails after logout."""
        login_response = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@test.com", "password": "Admin@123"},
        )
        refresh_token = login_response.json()["refresh_token"]

        # Logout
        client.post(
            "/api/v1/auth/logout",
            json={"refresh_token": refresh_token},
        )

        # Try to refresh with revoked token
        response = client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
