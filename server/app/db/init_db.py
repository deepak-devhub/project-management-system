from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.user import User, UserRole
from app.models.project import Project
from app.models.task import Task
from app.core.security import get_password_hash
from app.core.config import settings

def init_db():
    Base.metadata.create_all(bind=engine)
    print("[OK] Database tables created/verified")

    db = SessionLocal()
    try:
        admin_exists = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
        if not admin_exists:
            admin_user = User(
                name="Admin User",
                email=settings.ADMIN_EMAIL,
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
                role=UserRole.ADMIN,
            )
            db.add(admin_user)
            db.commit()
            print(f"[OK] Admin user seeded: {settings.ADMIN_EMAIL} / {settings.ADMIN_PASSWORD}")
        else:
            print(f"[OK] Admin user already exists: {settings.ADMIN_EMAIL}")
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Error seeding admin user: {e}")
    finally:
        db.close()
