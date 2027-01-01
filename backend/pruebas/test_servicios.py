"""Pruebas de integración del catálogo de servicios."""

import pytest

from citas.models import Cita
from servicios.models import Servicio

pytestmark = pytest.mark.django_db

DATOS = {'nombre': 'Masaje', 'descripcion': 'Masaje de cuerpo completo.', 'duracion_min': 90, 'precio': 110_000}


def test_la_administradora_completa_el_ciclo_de_un_servicio(entrar, administradora):
    api = entrar(administradora)

    creado = api.post('/api/servicios', DATOS, format='json')
    assert creado.status_code == 201
    ruta = f"/api/servicios/{creado.data['id']}"

    assert api.get(ruta).data['nombre'] == 'Masaje'
    assert api.patch(ruta, {'precio': 95_000}, format='json').data['precio'] == 95_000
    assert api.delete(ruta).status_code == 204
    assert api.get(ruta).status_code == 404


def test_rechaza_una_duracion_invalida(entrar, administradora):
    respuesta = entrar(administradora).post('/api/servicios', {**DATOS, 'duracion_min': 5}, format='json')

    assert respuesta.status_code == 400
    assert 'duracion_min' in respuesta.json()['error']['detalles']


def test_los_servicios_ocultos_solo_los_ve_la_administradora(entrar, servicio, administradora):
    servicio.activo = False
    servicio.save()

    assert entrar().get('/api/servicios').data == []
    assert len(entrar(administradora).get('/api/servicios').data) == 1


def test_no_elimina_un_servicio_con_citas(entrar, administradora, servicio, clienta, lunes):
    Cita.objects.create(cliente=clienta, servicio=servicio, inicio=lunes(10), fin=lunes(11))

    respuesta = entrar(administradora).delete(f'/api/servicios/{servicio.id}')

    assert respuesta.status_code == 409
    assert Servicio.objects.filter(id=servicio.id).exists()
