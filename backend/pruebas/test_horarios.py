"""Pruebas unitarias de las reglas del horario. No usan la base de datos."""

from datetime import timedelta

import pytest
from django.core.exceptions import ValidationError

from citas.horarios import horarios_libres, validar_horario

HORA = timedelta(hours=1)


def test_dia_libre_ofrece_desde_las_8_hasta_las_5(lunes):
    libres = horarios_libres(lunes(8).date(), HORA, [])

    assert libres[0] == lunes(8)
    assert libres[-1] == lunes(17)
    assert len(libres) == 19


def test_no_ofrece_horas_que_se_cruzan_con_una_cita(lunes):
    libres = horarios_libres(lunes(8).date(), HORA, [(lunes(10), lunes(11))])

    assert lunes(9) in libres
    assert lunes(9, 30) not in libres
    assert lunes(10) not in libres
    assert lunes(10, 30) not in libres
    assert lunes(11) in libres


def test_el_domingo_no_hay_horas(domingo):
    assert horarios_libres(domingo(8).date(), HORA, []) == []


def test_hoy_solo_ofrece_horas_futuras(lunes):
    libres = horarios_libres(lunes(8).date(), HORA, [], ahora=lunes(15, 10))

    assert libres == [lunes(15, 30), lunes(16), lunes(16, 30), lunes(17)]


def test_acepta_una_cita_que_termina_justo_al_cierre(lunes):
    validar_horario(lunes(17), lunes(18))


@pytest.mark.parametrize(
    ('inicio', 'fin'), [((7, 30), (8, 30)), ((17, 30), (18, 30))], ids=['temprano', 'tarde']
)
def test_rechaza_citas_fuera_del_horario(lunes, inicio, fin):
    with pytest.raises(ValidationError, match='entre las 8:00'):
        validar_horario(lunes(*inicio), lunes(*fin))


def test_rechaza_citas_en_domingo(domingo):
    with pytest.raises(ValidationError, match='domingos'):
        validar_horario(domingo(10), domingo(11))


def test_rechaza_citas_en_el_pasado(lunes):
    with pytest.raises(ValidationError, match='futura'):
        validar_horario(lunes(10), lunes(11), ahora=lunes(12))
