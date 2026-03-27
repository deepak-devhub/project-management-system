"""Tests for project endpoints."""

import pytest
from fastapi import status


class TestCreateProject:
    """Tests for POST /projects endpoint (admin only)."""

    def test_create_project_admin_success(self, client, admin_token):
        """Test admin creating a new project."""
        response = client.post(
            "/api/v1/projects",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "name": "Test Project",
                "description": "A test project",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["name"] == "Test Project"
        assert data["description"] == "A test project"

    def test_create_project_developer_forbidden(self, client, developer_token):
        """Test developer cannot create projects."""
        response = client.post(
            "/api/v1/projects",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={
                "name": "Hacker Project",
                "description": "Unauthorized project",
            },
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_create_project_no_auth(self, client):
        """Test creating project without authentication."""
        response = client.post(
            "/api/v1/projects",
            json={
                "name": "Test Project",
                "description": "A test project",
            },
        )
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]


class TestGetProjects:
    """Tests for GET /projects endpoint."""

    def test_get_projects_admin_all(self, client, admin_token, admin_user, db_session):
        """Test admin can see all projects."""
        # Create projects
        from app.models.project import Project

        admin = admin_user
        project1 = Project(
            name="Admin Project 1",
            description="Created by admin",
            created_by=admin.id,
        )
        project2 = Project(
            name="Admin Project 2",
            description="Another admin project",
            created_by=admin.id,
        )
        db_session.add(project1)
        db_session.add(project2)
        db_session.commit()

        response = client.get(
            "/api/v1/projects",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["total"] >= 2

    def test_get_projects_developer_forbidden(self, client, developer_token):
        """Test developer cannot access projects list."""
        response = client.get(
            "/api/v1/projects",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["total"] == 0  # Developers see no projects
        assert len(data["items"]) == 0

    def test_get_projects_no_auth(self, client):
        """Test getting projects without authentication."""
        response = client.get("/api/v1/projects")
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]

    def test_get_projects_pagination(self, client, admin_token):
        """Test projects list pagination."""
        response = client.get(
            "/api/v1/projects?skip=0&limit=5",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["limit"] == 5


class TestGetProject:
    """Tests for GET /projects/{project_id} endpoint."""

    def test_get_project_admin_success(self, client, admin_token, admin_user, db_session):
        """Test admin can get any project."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For testing",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.get(
            f"/api/v1/projects/{project.id}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["name"] == "Test Project"

    def test_get_project_developer_forbidden(self, client, developer_token, admin_token, admin_user, db_session):
        """Test developer cannot get any project."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Restricted Project",
            description="Developer cannot access",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.get(
            f"/api/v1/projects/{project.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_get_project_not_found(self, client, admin_token):
        """Test getting non-existent project."""
        response = client.get(
            "/api/v1/projects/9999",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND


class TestUpdateProject:
    """Tests for PUT /projects/{project_id} endpoint."""

    def test_update_project_admin_success(self, client, admin_token, admin_user, db_session):
        """Test admin updating a project."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Original Name",
            description="Original description",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.put(
            f"/api/v1/projects/{project.id}",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "name": "Updated Name",
                "description": "Updated description",
            },
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["name"] == "Updated Name"

    def test_update_project_developer_forbidden(self, client, developer_token, admin_token, admin_user, db_session):
        """Test developer cannot update project."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Admin Project",
            description="Only admin can edit",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.put(
            f"/api/v1/projects/{project.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={"name": "Hacked Name"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN


class TestDeleteProject:
    """Tests for DELETE /projects/{project_id} endpoint."""

    def test_delete_project_admin_success(self, client, admin_token, admin_user, db_session):
        """Test admin deleting a project."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="To Delete",
            description="Will be deleted",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()
        project_id = project.id

        response = client.delete(
            f"/api/v1/projects/{project_id}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_delete_project_developer_forbidden(self, client, developer_token, admin_token, admin_user, db_session):
        """Test developer cannot delete project."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Protected Project",
            description="Cannot be deleted by dev",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.delete(
            f"/api/v1/projects/{project.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
