from functools import wraps
from fastapi import Depends, HTTPException, status
from app.api.deps import get_current_user
from app.models.user import User


class Permission:
    CREATE_USER = "create_user"
    READ_USER = "read_user"
    UPDATE_USER = "update_user"
    DELETE_USER = "delete_user"
    LIST_USERS = "list_users"

    CREATE_PROJECT = "create_project"
    READ_PROJECT = "read_project"
    UPDATE_PROJECT = "update_project"
    DELETE_PROJECT = "delete_project"
    LIST_PROJECTS = "list_projects"

    CREATE_TASK = "create_task"
    READ_TASK = "read_task"
    UPDATE_TASK = "update_task"
    DELETE_TASK = "delete_task"
    LIST_TASKS = "list_tasks"
    UPDATE_TASK_STATUS = "update_task_status"


ROLE_PERMISSIONS = {
    "admin": {
        Permission.CREATE_USER,
        Permission.READ_USER,
        Permission.UPDATE_USER,
        Permission.DELETE_USER,
        Permission.LIST_USERS,
        Permission.CREATE_PROJECT,
        Permission.READ_PROJECT,
        Permission.UPDATE_PROJECT,
        Permission.DELETE_PROJECT,
        Permission.LIST_PROJECTS,
        Permission.CREATE_TASK,
        Permission.READ_TASK,
        Permission.UPDATE_TASK,
        Permission.DELETE_TASK,
        Permission.LIST_TASKS,
    },
    "developer": {
        Permission.READ_USER,
        Permission.READ_PROJECT,
        Permission.LIST_PROJECTS,
        Permission.READ_TASK,
        Permission.UPDATE_TASK_STATUS,
        Permission.LIST_TASKS,
    },
}


def get_user_permissions(user: User) -> set:
    return ROLE_PERMISSIONS.get(user.role.value, set())


def has_permission(permission: str) -> callable:
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: User = Depends(get_current_user), **kwargs):
            user_permissions = get_user_permissions(current_user)
            if permission not in user_permissions:
                from app.utils.exceptions import ForbiddenException

                raise ForbiddenException(
                    f"User does not have permission: {permission}"
                )
            return await func(*args, current_user=current_user, **kwargs)

        return wrapper

    return decorator


def has_any_permission(*permissions: str) -> callable:
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: User = Depends(get_current_user), **kwargs):
            user_permissions = get_user_permissions(current_user)
            if not any(p in user_permissions for p in permissions):
                from app.utils.exceptions import ForbiddenException

                raise ForbiddenException(
                    f"User does not have any of these permissions: {', '.join(permissions)}"
                )
            return await func(*args, current_user=current_user, **kwargs)

        return wrapper

    return decorator


def has_all_permissions(*permissions: str) -> callable:
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: User = Depends(get_current_user), **kwargs):
            user_permissions = get_user_permissions(current_user)
            if not all(p in user_permissions for p in permissions):
                from app.utils.exceptions import ForbiddenException

                raise ForbiddenException(
                    f"User does not have all required permissions: {', '.join(permissions)}"
                )
            return await func(*args, current_user=current_user, **kwargs)

        return wrapper

    return decorator


def require_admin() -> callable:
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: User = Depends(get_current_user), **kwargs):
            if current_user.role.value != "admin":
                from app.utils.exceptions import ForbiddenException

                raise ForbiddenException("Only administrators can perform this action")
            return await func(*args, current_user=current_user, **kwargs)

        return wrapper

    return decorator
