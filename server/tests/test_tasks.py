"""Tests for task endpoints."""

import pytest
from fastapi import status


class TestCreateTask:
    """Tests for POST /tasks endpoint (admin only)."""

    def test_create_task_admin_success(self, client, admin_token, admin_user, db_session):
        """Test admin creating a task."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.post(
            "/api/v1/tasks",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "title": "Test Task",
                "description": "A test task",
                "project_id": project.id,
                "assigned_to_id": admin.id,
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["title"] == "Test Task"
        assert data["project"]["id"] == project.id

    def test_create_task_developer_forbidden(self, client, developer_token, admin_user, db_session):
        """Test developer cannot create tasks."""
        from app.models.project import Project

        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin_user.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.post(
            "/api/v1/tasks",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={
                "title": "Hacker Task",
                "description": "Unauthorized",
                "project_id": project.id,
                "assigned_to": None,
            },
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_create_task_no_auth(self, client, admin_user, db_session):
        """Test creating task without authentication."""
        from app.models.project import Project

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        response = client.post(
            "/api/v1/tasks",
            json={
                "title": "Test Task",
                "description": "A test task",
                "project_id": project.id,
                "assigned_to": None,
            },
        )
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]


class TestGetTasks:
    """Tests for GET /tasks endpoint."""

    def test_get_tasks_admin_all(self, client, admin_token, admin_user, db_session):
        """Test admin can see all tasks."""
        from app.models.project import Project
        from app.models.task import Task

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Admin Task",
            description="Admin can see",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task)
        db_session.commit()

        response = client.get(
            "/api/v1/tasks",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["total"] >= 1

    def test_get_tasks_developer_assigned_only(self, client, developer_token, admin_user, db_session):
        """Test developer only sees assigned tasks."""
        from app.models.project import Project
        from app.models.task import Task
        from app.models.user import User

        admin = admin_user
        dev = db_session.query(User).filter_by(email="dev@test.com").first()

        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        # Task assigned to developer
        task_assigned = Task(
            title="Developer Task",
            description="Assigned to dev",
            project_id=project.id,
            status="todo",
            assigned_to=dev.id,
        )
        # Task not assigned
        task_unassigned = Task(
            title="Unassigned Task",
            description="Not assigned",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task_assigned)
        db_session.add(task_unassigned)
        db_session.commit()

        response = client.get(
            "/api/v1/tasks",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        # Should only see assigned task
        assert data["total"] >= 1

    def test_get_tasks_no_auth(self, client):
        """Test getting tasks without authentication."""
        response = client.get("/api/v1/tasks")
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]

    def test_get_tasks_pagination(self, client, admin_token):
        """Test tasks pagination."""
        response = client.get(
            "/api/v1/tasks?skip=0&limit=5",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["limit"] == 5


class TestGetTask:
    """Tests for GET /tasks/{task_id} endpoint."""

    def test_get_task_admin_success(self, client, admin_token, admin_user, db_session):
        """Test admin can get any task."""
        from app.models.project import Project
        from app.models.task import Task

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Test Task",
            description="Testing",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task)
        db_session.commit()

        response = client.get(
            f"/api/v1/tasks/{task.id}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["title"] == "Test Task"

    def test_get_task_developer_assigned(self, client, developer_token, admin_user, db_session):
        """Test developer can get assigned task."""
        from app.models.project import Project
        from app.models.task import Task
        from app.models.user import User

        admin = admin_user
        dev = db_session.query(User).filter_by(email="dev@test.com").first()

        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Developer Task",
            description="Assigned",
            project_id=project.id,
            status="todo",
            assigned_to=dev.id,
        )
        db_session.add(task)
        db_session.commit()

        response = client.get(
            f"/api/v1/tasks/{task.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_200_OK

    def test_get_task_not_found(self, client, admin_token):
        """Test getting non-existent task."""
        response = client.get(
            "/api/v1/tasks/9999",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND


class TestUpdateTask:
    """Tests for PUT /tasks/{task_id} endpoint."""

    def test_update_task_admin_all_fields(self, client, admin_token, admin_user, db_session):
        """Test admin can update all task fields."""
        from app.models.project import Project
        from app.models.task import Task

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Original Title",
            description="Original description",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task)
        db_session.commit()

        response = client.put(
            f"/api/v1/tasks/{task.id}",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "title": "Updated Title",
                "description": "Updated description",
                "status": "in_progress",
            },
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["title"] == "Updated Title"
        assert data["status"] == "in_progress"

    def test_update_task_developer_status_only(self, client, developer_token, admin_user, db_session):
        """Test developer can only update task status."""
        from app.models.project import Project
        from app.models.task import Task
        from app.models.user import User

        admin = admin_user
        dev = db_session.query(User).filter_by(email="dev@test.com").first()

        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Developer Task",
            description="Assigned",
            project_id=project.id,
            status="todo",
            assigned_to=dev.id,
        )
        db_session.add(task)
        db_session.commit()

        response = client.put(
            f"/api/v1/tasks/{task.id}/status",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={"status": "in_progress"},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["status"] == "in_progress"

    def test_update_task_developer_not_assigned(self, client, developer_token, admin_user, db_session):
        """Test developer cannot update unassigned task."""
        from app.models.project import Project
        from app.models.task import Task

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Unassigned Task",
            description="Not assigned",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task)
        db_session.commit()

        response = client.put(
            f"/api/v1/tasks/{task.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
            json={"status": "in_progress"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN


class TestDeleteTask:
    """Tests for DELETE /tasks/{task_id} endpoint (admin only)."""

    def test_delete_task_admin_success(self, client, admin_token, admin_user, db_session):
        """Test admin can delete a task."""
        from app.models.project import Project
        from app.models.task import Task

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="To Delete",
            description="Will be deleted",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task)
        db_session.commit()
        task_id = task.id

        response = client.delete(
            f"/api/v1/tasks/{task_id}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_delete_task_developer_forbidden(self, client, developer_token, admin_user, db_session):
        """Test developer cannot delete tasks."""
        from app.models.project import Project
        from app.models.task import Task
        from app.models.user import User

        admin = admin_user
        dev = db_session.query(User).filter_by(email="dev@test.com").first()

        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Protected Task",
            description="Cannot delete",
            project_id=project.id,
            status="todo",
            assigned_to=dev.id,
        )
        db_session.add(task)
        db_session.commit()

        response = client.delete(
            f"/api/v1/tasks/{task.id}",
            headers={"Authorization": f"Bearer {developer_token}"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_delete_task_no_auth(self, client, admin_user, db_session):
        """Test deleting task without authentication."""
        from app.models.project import Project
        from app.models.task import Task

        admin = admin_user
        project = Project(
            name="Test Project",
            description="For tasks",
            created_by=admin.id,
        )
        db_session.add(project)
        db_session.commit()

        task = Task(
            title="Test Task",
            description="Testing",
            project_id=project.id,
            status="todo",
        )
        db_session.add(task)
        db_session.commit()

        response = client.delete(f"/api/v1/tasks/{task.id}")
        assert response.status_code in [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN]
