from rest_framework.permissions import SAFE_METHODS, BasePermission


class AdminOSoloLectura(BasePermission):
    """Cualquiera puede consultar. Solo el administrador puede modificar."""

    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or bool(request.user and request.user.is_staff)
