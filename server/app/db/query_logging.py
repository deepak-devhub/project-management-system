import logging
import time
from sqlalchemy import event
from sqlalchemy.engine import Engine

logger = logging.getLogger(__name__)

SLOW_QUERY_THRESHOLD = 0.5


@event.listens_for(Engine, "before_cursor_execute")
def receive_before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
    conn.info.setdefault('query_start_time', []).append(time.time())


@event.listens_for(Engine, "after_cursor_execute")
def receive_after_cursor_execute(conn, cursor, statement, parameters, context, executemany):
    total_time = time.time() - conn.info['query_start_time'].pop(-1)

    if total_time > SLOW_QUERY_THRESHOLD:
        logger.warning(
            f"SLOW QUERY ({total_time*1000:.2f}ms): {statement}",
            extra={
                "query_time_ms": total_time * 1000,
                "threshold_ms": SLOW_QUERY_THRESHOLD * 1000,
                "statement": statement[:200],
            }
        )
    else:
        logger.debug(
            f"QUERY ({total_time*1000:.2f}ms): {statement[:100]}...",
            extra={
                "query_time_ms": total_time * 1000,
                "statement": statement[:100],
            }
        )


def setup_query_logging(engine: Engine):
    pass
