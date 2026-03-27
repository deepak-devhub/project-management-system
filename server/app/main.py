import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import uuid

from app.core.config import settings
from app.core.logging import setup_logging
from app.api.router import api_router
from app.db.init_db import init_db
from app.utils.exceptions import AppException, app_exception_handler
from app.middleware.logging import logging_middleware

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator:
    logger.info(f"Starting application in {settings.ENVIRONMENT} mode")
    setup_logging()
    init_db()
    logger.info("Application started successfully")

    yield

    logger.info("Shutting down application")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        description="Professional Project Management API",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    app.middleware("http")(logging_middleware)

    if settings.is_production() and settings.ENFORCE_HTTPS:
        @app.middleware("http")
        async def enforce_https(request: Request, call_next):
            if request.url.scheme == "http" and settings.is_production():
                url = request.url.replace(scheme="https")
                from fastapi.responses import RedirectResponse
                return RedirectResponse(url=url, status_code=307)
            return await call_next(request)

    if settings.BACKEND_CORS_ORIGINS:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
            allow_credentials=True,
            allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            allow_headers=["*"],
            allow_origin_regex=r"https?://.*",
        )

    @app.exception_handler(AppException)
    async def custom_exception_handler(request: Request, exc: AppException):
        request_id = getattr(request.state, 'request_id', 'unknown')
        logger.error(f"[{request_id}] Application exception: {exc.message}")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error_code": exc.error_code,
                "message": exc.message,
                "detail": exc.detail if exc.detail else None,
                "request_id": request_id,
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        request_id = getattr(request.state, 'request_id', 'unknown')
        errors = []
        for error in exc.errors():
            field_path = ".".join(str(x) for x in error.get("loc", []))
            error_msg = error.get("msg", "Invalid value")
            errors.append({
                "field": field_path,
                "message": error_msg,
                "type": error.get("type", "validation_error")
            })

        logger.warning(f"[{request_id}] Validation error: {len(errors)} field(s) invalid")

        return JSONResponse(
            status_code=422,
            content={
                "error_code": "VALIDATION_ERROR",
                "message": "Request validation failed",
                "detail": {
                    "errors": errors,
                    "error_count": len(errors)
                },
                "request_id": request_id,
            },
        )

    app.include_router(api_router, prefix=settings.API_V1_STR)

    @app.get("/health", tags=["Health"])
    async def health_check():
        return {
            "status": "ok",
            "environment": settings.ENVIRONMENT,
            "version": "1.0.0",
        }

    return app


app = create_app()

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower(),
    )
