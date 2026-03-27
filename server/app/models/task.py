from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, Index
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum
from app.db.base import Base, TimestampMixin


class TaskStatus(str, PyEnum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"


class Task(Base, TimestampMixin):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False, index=True)
    description = Column(Text, nullable=True)
    status = Column(Enum(TaskStatus), default=TaskStatus.TODO, nullable=False, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    assigned_to = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    due_date = Column(DateTime, nullable=True)

    __table_args__ = (
        Index('idx_project_id_assigned_to', 'project_id', 'assigned_to'),
        Index('idx_assigned_to_status', 'assigned_to', 'status'),
        Index('idx_project_id_status', 'project_id', 'status'),
    )

    project = relationship("Project", back_populates="tasks")
    assigned_to_user = relationship("User", back_populates="assigned_tasks")

    def __repr__(self) -> str:
        return f"<Task(id={self.id}, title='{self.title}', status={self.status})>"
