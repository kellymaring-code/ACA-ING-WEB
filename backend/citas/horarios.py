"""Reglas del horario de atención, separadas de la API para poder probarlas solas."""

from datetime import datetime, time, timedelta

from django.core.exceptions import ValidationError
from django.utils import timezone

APERTURA = time(8)
CIERRE = time(18)
DOMINGO = 6
INTERVALO = timedelta(minutes=30)


def limites_del_dia(fecha):
    zona = timezone.get_default_timezone()
    return (
        datetime.combine(fecha, APERTURA, tzinfo=zona),
        datetime.combine(fecha, CIERRE, tzinfo=zona),
    )


def validar_horario(inicio, fin, ahora=None):
    if inicio <= (ahora or timezone.now()):
        raise ValidationError('La cita debe ser en una fecha futura.')

    fecha = timezone.localtime(inicio, timezone.get_default_timezone()).date()
    if fecha.weekday() == DOMINGO:
        raise ValidationError('Los domingos no hay atención.')

    apertura, cierre = limites_del_dia(fecha)
    if inicio < apertura or fin > cierre:
        raise ValidationError('La cita debe estar entre las 8:00 a. m. y las 6:00 p. m.')


def horarios_libres(fecha, duracion, ocupados, ahora=None):
    """Inicios posibles de un día. `ocupados` es una lista de pares (inicio, fin)."""
    if fecha.weekday() == DOMINGO:
        return []

    ahora = ahora or timezone.now()
    inicio, cierre = limites_del_dia(fecha)
    libres = []
    while inicio + duracion <= cierre:
        fin = inicio + duracion
        se_cruza = any(inicio < hasta and fin > desde for desde, hasta in ocupados)
        if inicio > ahora and not se_cruza:
            libres.append(inicio)
        inicio += INTERVALO
    return libres
