"""Tests for user endpoints."""

import pytest
from fastapi import status


class TestGetCurrentUser:
    """Tests for GET /users/me endpoint."""

    def test_get_current_user_success(self, client, admin_token):
        """Test getting current user info with valid token."""
        response = client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["email"] == "admin@test.com"
        assert data["name"] == "Admin User"
        assert data["role"] == "admin"

    def test_get_current_user_no_auth(self, client):
        """Test getting current user without token."""
        response = client.get("/api/v1/users/me")
        # Should be unauthorized (401 or 403)
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]

    def test_get_current_user_invalid_token(self, client):
        """Test getting current user with invalid token."""
        response = client.get(
            "/api/v1/users/me",
            headers={"Authorization": "Bearer invalid.token.here"},
        )
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]


class TestUpdateCurrentUser:
    """Tests for PUT /users/me endpoint."""

    def test_update_current_user_success(self, client, admin_token):
        """Test updating current user info."""
        response = client.put(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"name": "Updated Admin", "password": "NewPass@123"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["name"] == "Updated Admin"
        assert data["email"] == "admin@test.com"

    def test_update_current_user_no_auth(self, client):
        """Test updating current user without token."""
        response = client.put(
            "/api/v1/users/me",
            json={"name": "Updated Admin"},
        )
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]


class TestGetUser:
    """Tests for GET /users/{user_id} endpoint."""

    def test_get_user_success(self, client, admin_user, admin_token):
        """Test getting user by ID."""
        response = client.get(
            f"/api/v1/users/{admin_user.id}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["id"] == admin_user.id
        assert data["email"] == "admin@test.com"
        assert data["name"] == "Admin User"

    def test_get_user_not_found(self, client, admin_token):
        """Test getting non-existent user."""
        response = client.get(
            "/api/v1/users/9999",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_get_user_by_developer(self, client, developer_token):
        """Test that developers cannot view user details."""
        response = client.get(
            "/api/v1/users/1",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN


class TestUpdateUser:
    """Tests for PUT /users/{user_id} endpoint (admin only)."""

    def test_update_user_admin_success(self, client, admin_token, developer_user):
        """Test admin updating another user."""
        response = client.put(
            f"/api/v1/users/{developer_user.id}",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"name": "Updated Developer"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["name"] == "Updated Developer"

    def test_update_user_developer_forbidden(self, client, developer_token, admin_user):
        """Test developer cannot update other users."""
        response = client.put(
            f"/api/v1/users/{admin_user.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={"name": "Hacked Admin"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_update_user_no_auth(self, client, developer_user):
        """Test updating user without authentication."""
        response = client.put(
            f"/api/v1/users/{developer_user.id}",
            json={"name": "Updated User"},
        )
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]


class TestDeleteUser:
    """Tests for DELETE /users/{user_id} endpoint (admin only)."""

    def test_delete_user_admin_success(self, client, admin_token, db_session):
        """Test admin deleting a user."""
        # Create a user to delete
        from app.models.user import User, UserRole
        from app.core.security import get_password_hash

        user_to_delete = User(
            name="To Delete",
            email="delete@test.com",
            hashed_password=get_password_hash("Pass@123"),
            role=UserRole.DEVELOPER,
        )
        db_session.add(user_to_delete)
        db_session.commit()
        user_id = user_to_delete.id

        response = client.delete(
            f"/api/v1/users/{user_id}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_delete_user_developer_forbidden(self, client, developer_token, admin_user):
        """Test developer cannot delete users."""
        response = client.delete(
            f"/api/v1/users/{admin_user.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_delete_user_no_auth(self, client, admin_user):
        """Test deleting user without authentication."""
        response = client.delete(f"/api/v1/users/{admin_user.id}")
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]


class TestGetUsers:
    """Tests for GET /users endpoint (admin only - list all users)."""

    def test_get_users_admin_success(self, client, admin_token):
        """Test admin can list all users."""
        response = client.get(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "items" in data
        assert "total" in data
        assert "page" in data
        assert "limit" in data
        assert "total_pages" in data
        assert isinstance(data["items"], list)

    def test_get_users_developer_forbidden(self, client, developer_token):
        """Test developer cannot list all users."""
        response = client.get(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert response.json()["error_code"] == "FORBIDDEN"

    def test_get_users_no_auth(self, client):
        """Test listing users without authentication."""
        response = client.get("/api/v1/users")
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]

    def test_get_users_pagination(self, client, admin_token):
        """Test users list pagination."""
        response = client.get(
            "/api/v1/users?skip=0&limit=5",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["limit"] == 5
        assert "page" in data or "skip" in data

    def test_get_users_search(self, client, admin_token):
        """Test users list with search filter."""
        response = client.get(
            "/api/v1/users?search=admin",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert isinstance(data["items"], list)


class TestCreateUser:
    """Tests for POST /users endpoint (admin only)."""

    def test_create_user_admin_success(self, client, admin_token):
        """Test admin creating a new user."""
        response = client.post(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": "newuser@test.com",
                "password": "NewUser@123",
                "name": "New User",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["email"] == "newuser@test.com"
        assert data["name"] == "New User"

    def test_create_user_developer_forbidden(self, client, developer_token):
        """Test developer cannot create users."""
        response = client.post(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={
                "email": "another@test.com",
                "password": "Pass@123",
                "name": "Another User",
            },
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_create_user_no_auth(self, client):
        """Test creating user without authentication."""
        response = client.post(
            "/api/v1/users",
            json={
                "email": "another@test.com",
                "password": "Pass@123",
                "name": "Another User",
            },
        )
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]

    def test_create_user_duplicate_email(self, client, admin_token, admin_user):
        """Test creating user with duplicate email."""
        response = client.post(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": "admin@test.com",  # Already exists
                "password": "Pass@123",
                "name": "Duplicate Email",
            },
        )
        assert response.status_code == status.HTTP_409_CONFLICT

    def test_create_user_invalid_email(self, client, admin_token):
        """Test creating user with invalid email."""
        response = client.post(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": "invalid-email",
                "password": "Pass@123",
                "name": "Invalid Email User",
            },
        )
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_create_user_missing_password(self, client, admin_token):
        """Test creating user without password."""
        response = client.post(
            "/api/v1/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": "nopass@test.com",
                "name": "No Password User",
            },
        )
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
