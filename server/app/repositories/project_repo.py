from typing import Optional
from sqlalchemy.orm import Session
from app.models.project import Project
from app.models.task import Task

class ProjectRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, project_id: int) -> Project:
        return self.db.query(Project).filter(Project.id == project_id).first()

    def get_by_owner(self, created_by: int, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        query = self.db.query(Project).filter(Project.created_by == created_by)
        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))
        return query.offset(skip).limit(limit).all()

    def count_by_owner(self, created_by: int, search: Optional[str] = None) -> int:
        query = self.db.query(Project).filter(Project.created_by == created_by)
        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))
        return query.count()

    def create(self, name: str, description: str, created_by: int) -> Project:
        project = Project(
            name=name,
            description=description,
            created_by=created_by
        )
        self.db.add(project)
        self.db.commit()
        self.db.refresh(project)
        return project

    def update(self, project_id: int, **kwargs) -> Project:
        project = self.get_by_id(project_id)
        if project:
            for key, value in kwargs.items():
                if value is not None:
                    setattr(project, key, value)
            self.db.commit()
            self.db.refresh(project)
        return project

    def delete(self, project_id: int) -> bool:
        project = self.get_by_id(project_id)
        if project:
            self.db.delete(project)
            self.db.commit()
            return True
        return False

    def get_all(self, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        query = self.db.query(Project)
        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))
        return query.offset(skip).limit(limit).all()


    def count_all(self, search: Optional[str] = None) -> int:
        query = self.db.query(Project)

        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))

        return query.count()

    def get_by_developer_tasks(self, developer_id: int, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        query = self.db.query(Project).join(Task, Project.id == Task.project_id).filter(Task.assigned_to == developer_id).distinct()
        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))
        return query.offset(skip).limit(limit).all()

    def count_by_developer_tasks(self, developer_id: int, search: Optional[str] = None) -> int:
        query = self.db.query(Project).join(Task, Project.id == Task.project_id).filter(Task.assigned_to == developer_id).distinct()
        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))
        return query.count()

    def get_developer_projects_with_tasks(self, developer_id: int, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        from sqlalchemy.orm import joinedload
        query = self.db.query(Project).join(Task, Project.id == Task.project_id).filter(Task.assigned_to == developer_id).distinct()
        if search:
            search = f"%{search}%"
            query = query.filter((Project.name.ilike(search)) | (Project.description.ilike(search)))

        projects = query.offset(skip).limit(limit).all()

        result = []
        for project in projects:
            tasks = self.db.query(Task).filter(Task.project_id == project.id, Task.assigned_to == developer_id).all()
            result.append({
                'project': project,
                'tasks': tasks
            })

        return result
