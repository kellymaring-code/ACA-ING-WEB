"""Pruebas de integración del registro, el ingreso y los permisos."""

import pytest
from conftest import CLAVE

pytestmark = pytest.mark.django_db


def test_registro_crea_un_cliente_y_entrega_token(entrar):
    api = entrar()
    respuesta = api.post(
        '/api/auth/registro', {'nombre': 'Luz', 'correo': 'Luz@correo.test', 'clave': CLAVE}, format='json'
    )

    assert respuesta.status_code == 201
    assert respuesta.data['usuario']['rol'] == 'cliente'
    assert respuesta.data['usuario']['correo'] == 'luz@correo.test'
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {respuesta.data['token']}")
    assert api.get('/api/auth/perfil').data['nombre'] == 'Luz'


def test_registro_rechaza_un_correo_repetido(entrar, clienta):
    respuesta = entrar().post(
        '/api/auth/registro', {'nombre': 'Ana', 'correo': 'ANA@correo.test', 'clave': CLAVE}, format='json'
    )

    assert respuesta.status_code == 400
    assert 'correo' in respuesta.json()['error']['detalles']


def test_ingreso_con_clave_errada_responde_401(entrar, clienta):
    respuesta = entrar().post(
        '/api/auth/ingreso', {'correo': clienta.correo, 'clave': 'no-es-la-clave'}, format='json'
    )

    assert respuesta.status_code == 401
    assert respuesta.json()['error']['mensaje'] == 'Correo o contraseña incorrectos'


def test_demasiados_intentos_de_ingreso_responden_429(entrar, clienta):
    api = entrar()
    datos = {'correo': clienta.correo, 'clave': 'no-es-la-clave'}
    codigos = [api.post('/api/auth/ingreso', datos, format='json').status_code for _ in range(31)]

    assert codigos[:30] == [401] * 30
    assert codigos[30] == 429


def test_las_citas_exigen_sesion(entrar):
    respuesta = entrar().get('/api/citas')

    assert respuesta.status_code == 401
    assert respuesta.json()['error']['mensaje'] == 'Debes iniciar sesión'


def test_un_cliente_no_puede_crear_servicios(entrar, clienta):
    respuesta = entrar(clienta).post('/api/servicios', {'nombre': 'Masaje'}, format='json')

    assert respuesta.status_code == 403
