from sqlalchemy.orm import Session
from app.models.user import User

class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: int) -> User:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_by_email(self, email: str) -> User:
        return self.db.query(User).filter(User.email == email).first()

    def create(self, name: str, email: str, hashed_password: str, role: str = "developer") -> User:
        user = User(
            name=name,
            email=email,
            hashed_password=hashed_password,
            role=role
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update(self, user_id: int, **kwargs) -> User:
        user = self.get_by_id(user_id)
        if user:
            for key, value in kwargs.items():
                if value is not None:
                    setattr(user, key, value)
            self.db.commit()
            self.db.refresh(user)
        return user

    def delete(self, user_id: int) -> bool:
        user = self.get_by_id(user_id)
        if user:
            self.db.delete(user)
            self.db.commit()
            return True
        return False

    def get_all(self, skip: int = 0, limit: int = 10):
        return self.db.query(User).offset(skip).limit(limit).all()

    def get_developers(self, skip: int = 0, limit: int = 10, search: str = None):
        from app.models.user import UserRole
        query = self.db.query(User).filter(User.role == UserRole.DEVELOPER)

        if search:
            search = f"%{search}%"
            query = query.filter(
                (User.name.ilike(search)) | (User.email.ilike(search))
            )

        return query.offset(skip).limit(limit).all()

    def count_developers(self, search: str = None) -> int:
        from app.models.user import UserRole
        query = self.db.query(User).filter(User.role == UserRole.DEVELOPER)

        if search:
            search = f"%{search}%"
            query = query.filter(
                (User.name.ilike(search)) | (User.email.ilike(search))
            )

        return query.count()
