import logging
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.repositories.task_repo import TaskRepository
from app.schemas.task import TaskCreate, TaskUpdate
from app.utils.exceptions import NotFoundException, DatabaseException

logger = logging.getLogger(__name__)


class TaskService:
    def __init__(self, db: Session):
        self.task_repo = TaskRepository(db)

    def create_task(self, task: TaskCreate):
        try:
            created_task = self.task_repo.create(
                title=task.title,
                description=task.description,
                project_id=task.project_id,
                assigned_to_id=task.assigned_to_id,
                due_date=task.due_date,
                status=task.status.value if task.status else "todo",
            )
            logger.info(f"Task created: {created_task.id}")
            return created_task
        except IntegrityError as e:
            logger.error(f"Database integrity error creating task: {e}")
            raise DatabaseException("Invalid project or assigned user")
        except Exception as e:
            logger.error(f"Error creating task: {e}")
            raise DatabaseException("Failed to create task")

    def get_task(self, task_id: int):
        task = self.task_repo.get_by_id(task_id)
        if not task:
            raise NotFoundException(f"Task with id {task_id} not found")
        return task

    def get_project_tasks(self, project_id: int, skip: int = 0, limit: int = 10):
        return self.task_repo.get_by_project(project_id, skip, limit)

    def get_user_tasks(self, user_id: int, skip: int = 0, limit: int = 10, search: Optional[str] = None, project_id: Optional[int] = None, status: Optional[str] = None):
        return self.task_repo.get_by_assigned_user(user_id, skip, limit, search, project_id, status)

    def count_user_tasks(self, user_id: int, search: Optional[str] = None, project_id: Optional[int] = None, status: Optional[str] = None) -> int:
        return self.task_repo.count_by_assigned_user(user_id, search, project_id, status)

    def get_all_tasks(self, skip: int = 0, limit: int = 10, search: Optional[str] = None, project_id: Optional[int] = None, assigned_to: Optional[int] = None, status: Optional[str] = None):
        return self.task_repo.get_all_with_search(skip, limit, search, project_id, assigned_to, status)

    def count_all_tasks(self, search: Optional[str] = None, project_id: Optional[int] = None, assigned_to: Optional[int] = None, status: Optional[str] = None) -> int:
        return self.task_repo.count_all_with_search(search, project_id, assigned_to, status)

    def update_task(self, task_id: int, task_update: TaskUpdate):
        task = self.get_task(task_id)
        try:
            updated_task = self.task_repo.update(task_id, task_update.model_dump(exclude_unset=True))
            logger.info(f"Task updated: {task_id}")
            return updated_task
        except IntegrityError as e:
            logger.error(f"Database integrity error updating task: {e}")
            raise DatabaseException("Invalid assigned user or other constraint violation")
        except Exception as e:
            logger.error(f"Error updating task: {e}")
            raise DatabaseException("Failed to update task")

    def delete_task(self, task_id: int) -> bool:
        task = self.get_task(task_id)
        result = self.task_repo.delete(task_id)
        if result:
            logger.info(f"Task deleted: {task_id}")
        return result

    def get_tasks(self, skip: int = 0, limit: int = 10):
        return self.task_repo.get_all(skip, limit)

    def get_developer_dashboard_stats(self, developer_id: int, project_service):
        from app.schemas.task import DeveloperDashboardStats

        my_projects_count = project_service.count_developer_projects(developer_id)
        my_tasks_count = self.task_repo.count_by_assigned_user(developer_id)
        pending_tasks_count = self.task_repo.count_by_assigned_user(developer_id)

        all_tasks = self.task_repo.get_by_assigned_user(developer_id, skip=0, limit=9999)
        pending_count = sum(1 for task in all_tasks if task.status in ["todo", "in_progress"])
        completed_count = sum(1 for task in all_tasks if task.status == "done")

        return DeveloperDashboardStats(
            my_projects_count=my_projects_count,
            my_tasks_count=my_tasks_count,
            pending_tasks_count=pending_count,
            completed_tasks_count=completed_count,
        )
