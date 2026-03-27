import logging
import time
import uuid
from fastapi import Request
from fastapi.responses import Response

logger = logging.getLogger(__name__)


async def logging_middleware(request: Request, call_next) -> Response:
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id

    start_time = time.time()

    client_ip = request.client.host if request.client else "unknown"

    logger.info(
        f"[{request_id}] REQUEST: {request.method} {request.url.path} | IP: {client_ip}",
        extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "query_params": dict(request.query_params),
            "client_ip": client_ip,
        }
    )

    try:
        response = await call_next(request)
    except Exception as exc:
        logger.error(
            f"[{request_id}] ERROR: {request.method} {request.url.path} | Error: {str(exc)}",
            exc_info=True,
            extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "client_ip": client_ip,
            }
        )
        raise

    process_time = (time.time() - start_time) * 1000

    log_level = "warning" if response.status_code >= 400 else "info"
    log_func = logger.warning if response.status_code >= 400 else logger.info

    log_func(
        f"[{request_id}] RESPONSE: {request.method} {request.url.path} | Status: {response.status_code} | Time: {process_time:.2f}ms",
        extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "process_time_ms": process_time,
            "client_ip": client_ip,
        }
    )

    response.headers["X-Process-Time"] = str(process_time)
    response.headers["X-Request-ID"] = request_id

    return response
