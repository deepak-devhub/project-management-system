from typing import Optional
from sqlalchemy.orm import Session, joinedload
from app.models.task import Task, TaskStatus

class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, task_id: int) -> Task:
        return self.db.query(Task).options(joinedload(Task.project), joinedload(Task.assigned_to_user)).filter(Task.id == task_id).first()

    def get_by_project(self, project_id: int, skip: int = 0, limit: int = 10):
        return self.db.query(Task).options(joinedload(Task.project), joinedload(Task.assigned_to_user)).filter(
            Task.project_id == project_id
        ).offset(skip).limit(limit).all()

    def get_by_assigned_user(self, user_id: int, skip: int = 0, limit: int = 10, search: Optional[str] = None, project_id: Optional[int] = None, status: Optional[str] = None):
        query = self.db.query(Task).options(joinedload(Task.project), joinedload(Task.assigned_to_user)).filter(Task.assigned_to == user_id)
        if project_id:
            query = query.filter(Task.project_id == project_id)
        if status:
            query = query.filter(Task.status == status)
        if search:
            search = f"%{search}%"
            query = query.filter((Task.title.ilike(search)) | (Task.description.ilike(search)))
        return query.offset(skip).limit(limit).all()

    def count_by_assigned_user(self, user_id: int, search: Optional[str] = None, project_id: Optional[int] = None, status: Optional[str] = None) -> int:
        query = self.db.query(Task).filter(Task.assigned_to == user_id)
        if project_id:
            query = query.filter(Task.project_id == project_id)
        if status:
            query = query.filter(Task.status == status)
        if search:
            search = f"%{search}%"
            query = query.filter((Task.title.ilike(search)) | (Task.description.ilike(search)))
        return query.count()

    def create(self, title: str, project_id: int, description: str = None,
               assigned_to_id: int = None, due_date = None, status: str = None) -> Task:
        task = Task(
            title=title,
            description=description,
            project_id=project_id,
            assigned_to=assigned_to_id,
            due_date=due_date,
            status=status or "todo"
        )
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update(self, task_id: int, update_data: dict = None, **kwargs) -> Task:
        task = self.get_by_id(task_id)
        if task:
            data = update_data or kwargs
            for key, value in data.items():
                if value is not None:
                    if key == "assigned_to_id":
                        setattr(task, "assigned_to", value)
                    else:
                        setattr(task, key, value)
            self.db.commit()
            self.db.refresh(task)
        return task

    def delete(self, task_id: int) -> bool:
        task = self.get_by_id(task_id)
        if task:
            self.db.delete(task)
            self.db.commit()
            return True
        return False

    def get_all(self, skip: int = 0, limit: int = 10):
        return self.db.query(Task).options(joinedload(Task.project), joinedload(Task.assigned_to_user)).offset(skip).limit(limit).all()

    def get_all_with_search(self, skip: int = 0, limit: int = 10, search: Optional[str] = None, project_id: Optional[int] = None, assigned_to: Optional[int] = None, status: Optional[str] = None):
        query = self.db.query(Task).options(joinedload(Task.project), joinedload(Task.assigned_to_user))
        if project_id:
            query = query.filter(Task.project_id == project_id)
        if assigned_to:
            query = query.filter(Task.assigned_to == assigned_to)
        if status:
            query = query.filter(Task.status == status)
        if search:
            search = f"%{search}%"
            query = query.filter((Task.title.ilike(search)) | (Task.description.ilike(search)))
        return query.offset(skip).limit(limit).all()

    def count_all_with_search(self, search: Optional[str] = None, project_id: Optional[int] = None, assigned_to: Optional[int] = None, status: Optional[str] = None) -> int:
        query = self.db.query(Task)
        if project_id:
            query = query.filter(Task.project_id == project_id)
        if assigned_to:
            query = query.filter(Task.assigned_to == assigned_to)
        if status:
            query = query.filter(Task.status == status)
        if search:
            search = f"%{search}%"
            query = query.filter((Task.title.ilike(search)) | (Task.description.ilike(search)))
        return query.count()
