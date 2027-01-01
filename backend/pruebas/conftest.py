from datetime import datetime, time, timedelta

import pytest
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APIClient

from servicios.models import Servicio
from usuarios.models import Usuario

CLAVE = 'Clave-solo-de-prueba-7'


@pytest.fixture(autouse=True)
def claves_rapidas(settings):
    """El cifrado real de contraseñas es lento a propósito. En las pruebas se usa uno rápido."""
    settings.PASSWORD_HASHERS = ['django.contrib.auth.hashers.MD5PasswordHasher']


@pytest.fixture(autouse=True)
def sin_limite_acumulado():
    """El límite de intentos de acceso se guarda en caché. Cada prueba empieza de cero."""
    cache.clear()


@pytest.fixture
def servicio(db):
    return Servicio.objects.create(
        nombre='Manicure', descripcion='Limpieza y esmaltado.', duracion_min=60, precio=40_000
    )


@pytest.fixture
def clienta(db):
    return Usuario.objects.create_user('ana@correo.test', CLAVE, nombre='Ana')


@pytest.fixture
def otra_clienta(db):
    return Usuario.objects.create_user('eva@correo.test', CLAVE, nombre='Eva')


@pytest.fixture
def administradora(db):
    return Usuario.objects.create_superuser('admin@correo.test', CLAVE, nombre='Admin')


@pytest.fixture
def entrar():
    """Devuelve un cliente de la API, con la sesión de la persona indicada."""

    def abrir(usuario=None):
        api = APIClient()
        if usuario:
            api.force_authenticate(usuario)
        return api

    return abrir


def proximo(dia_semana, hora):
    """Próxima fecha de ese día de la semana (0 es lunes), siempre en el futuro."""
    zona = timezone.get_default_timezone()
    hoy = timezone.localtime(timezone.now(), zona).date()
    fecha = hoy + timedelta(days=(dia_semana - hoy.weekday()) % 7 or 7)
    return datetime.combine(fecha, time(*hora), tzinfo=zona)


@pytest.fixture
def lunes():
    return lambda *hora: proximo(0, hora)


@pytest.fixture
def domingo():
    return lambda *hora: proximo(6, hora)
