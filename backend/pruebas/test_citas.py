"""Pruebas de integración de las citas, contra PostgreSQL."""

import pytest
from django.db import IntegrityError, transaction

from citas.models import Cita

pytestmark = pytest.mark.django_db


@pytest.fixture
def reservar(entrar, servicio):
    def enviar(usuario, inicio):
        datos = {'servicio': servicio.id, 'inicio': inicio.isoformat()}
        return entrar(usuario).post('/api/citas', datos, format='json')

    return enviar


def test_reservar_calcula_el_final_y_queda_pendiente(reservar, clienta, lunes):
    respuesta = reservar(clienta, lunes(10))

    assert respuesta.status_code == 201
    cita = Cita.objects.get()
    assert (cita.cliente, cita.estado, cita.fin) == (clienta, 'pendiente', lunes(11))


def test_no_se_reserva_en_domingo(reservar, clienta, domingo):
    respuesta = reservar(clienta, domingo(10))

    assert respuesta.status_code == 400
    assert respuesta.json()['error']['detalles']['inicio'] == ['Los domingos no hay atención.']


def test_una_hora_ocupada_responde_409(reservar, clienta, otra_clienta, lunes):
    reservar(clienta, lunes(10))

    assert reservar(otra_clienta, lunes(10, 30)).status_code == 409
    assert reservar(otra_clienta, lunes(11)).status_code == 201


def test_la_base_impide_el_cruce_aunque_no_pase_por_la_api(servicio, clienta, lunes):
    Cita.objects.create(cliente=clienta, servicio=servicio, inicio=lunes(10), fin=lunes(11))

    with pytest.raises(IntegrityError, match='cita_sin_cruce'), transaction.atomic():
        Cita.objects.create(cliente=clienta, servicio=servicio, inicio=lunes(10), fin=lunes(11))


def test_cancelar_libera_la_hora(reservar, entrar, clienta, otra_clienta, lunes):
    cita = reservar(clienta, lunes(10)).data

    ruta = f"/api/citas/{cita['id']}/estado"
    assert entrar(clienta).patch(ruta, {'estado': 'cancelada'}, format='json').status_code == 200
    assert reservar(otra_clienta, lunes(10)).status_code == 201


def test_cada_cliente_ve_solo_sus_citas(reservar, entrar, clienta, otra_clienta, administradora, lunes):
    cita = reservar(clienta, lunes(10)).data

    assert entrar(otra_clienta).get(f"/api/citas/{cita['id']}").status_code == 404
    assert entrar(otra_clienta).get('/api/citas').data == []
    assert len(entrar(administradora).get('/api/citas').data) == 1


def test_solo_la_administradora_confirma(reservar, entrar, clienta, administradora, lunes):
    ruta = f"/api/citas/{reservar(clienta, lunes(10)).data['id']}/estado"

    assert entrar(clienta).patch(ruta, {'estado': 'confirmada'}, format='json').status_code == 403
    confirmada = entrar(administradora).patch(ruta, {'estado': 'confirmada'}, format='json')
    assert confirmada.data['estado'] == 'confirmada'


def test_mover_una_cita_confirmada_la_deja_pendiente(reservar, entrar, clienta, administradora, lunes):
    ruta = f"/api/citas/{reservar(clienta, lunes(10)).data['id']}"
    entrar(administradora).patch(f'{ruta}/estado', {'estado': 'confirmada'}, format='json')

    movida = entrar(clienta).patch(ruta, {'inicio': lunes(15).isoformat()}, format='json')

    assert movida.status_code == 200
    assert movida.data['estado'] == 'pendiente'
