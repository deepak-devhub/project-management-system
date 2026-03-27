"""Pytest configuration and fixtures for testing."""

import os
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from fastapi.testclient import TestClient

os.environ["DB_NAME"] = "test_db"
os.environ["DB_HOST"] = "localhost"
os.environ["DB_USERNAME"] = "test_user"
os.environ["DB_PASSWORD"] = "test_password"
os.environ["SECRET_KEY"] = "test-secret-key-at-least-32-characters-long-for-jwt"
os.environ["ENVIRONMENT"] = "development"
os.environ["DEBUG"] = "true"

from app.main import create_app
from app.db.base import Base
from app.core.config import settings
from app.models.user import User, UserRole
from app.core.security import get_password_hash


TEST_DATABASE_URL = "sqlite:///:memory:"


@pytest.fixture(scope="session")
def db_engine():
    """Create test database engine."""
    engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def db_session(db_engine):
    """Create test database session."""
    connection = db_engine.connect()
    transaction = connection.begin()
    session = sessionmaker(autocommit=False, autoflush=False, bind=connection)()

    yield session

    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture
def app(db_session):
    """Create test FastAPI app."""
    app = create_app()


    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    from app.api.deps import get_db
    app.dependency_overrides[get_db] = override_get_db

    return app


@pytest.fixture
def client(app):
    """Create test client."""
    return TestClient(app)


@pytest.fixture
def admin_user(db_session):
    """Create test admin user."""
    admin = User(
        name="Admin User",
        email="admin@test.com",
        hashed_password=get_password_hash("Admin@123"),
        role=UserRole.ADMIN,
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)
    return admin


@pytest.fixture
def developer_user(db_session):
    """Create test developer user."""
    dev = User(
        name="Developer User",
        email="dev@test.com",
        hashed_password=get_password_hash("Dev@123"),
        role=UserRole.DEVELOPER,
    )
    db_session.add(dev)
    db_session.commit()
    db_session.refresh(dev)
    return dev


@pytest.fixture
def admin_token(client, admin_user):
    """Get admin user auth token."""
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@test.com", "password": "Admin@123"},
    )
    return response.json()["access_token"]


@pytest.fixture
def developer_token(client, developer_user):
    """Get developer user auth token."""
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "dev@test.com", "password": "Dev@123"},
    )
    return response.json()["access_token"]


@pytest.fixture
def admin_headers(admin_token):
    """Get admin auth headers."""
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture
def developer_headers(developer_token):
    """Get developer auth headers."""
    return {"Authorization": f"Bearer {developer_token}"}
