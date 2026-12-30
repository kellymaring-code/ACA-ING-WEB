from django.conf import settings
from django.contrib.postgres.constraints import ExclusionConstraint
from django.contrib.postgres.fields import DateTimeRangeField, RangeOperators
from django.db import models

from servicios.models import Servicio


class RangoHorario(models.Func):
    function = 'TSTZRANGE'
    output_field = DateTimeRangeField()


class Cita(models.Model):
    """Reserva de un servicio hecha por un cliente."""

    class Estado(models.TextChoices):
        PENDIENTE = 'pendiente'
        CONFIRMADA = 'confirmada'
        CANCELADA = 'cancelada'
        COMPLETADA = 'completada'

    ESTADOS_CERRADOS = (Estado.CANCELADA, Estado.COMPLETADA)

    cliente = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='citas'
    )
    # PROTECT evita perder el historial al borrar un servicio
    servicio = models.ForeignKey(Servicio, on_delete=models.PROTECT, related_name='citas')
    inicio = models.DateTimeField()
    fin = models.DateTimeField(editable=False)
    estado = models.CharField(max_length=12, choices=Estado, default=Estado.PENDIENTE)
    notas = models.CharField(max_length=300, blank=True)
    creada_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['inicio']
        constraints = [
            models.CheckConstraint(
                condition=models.Q(fin__gt=models.F('inicio')), name='cita_fin_despues_de_inicio'
            ),
            # La base impide que se crucen dos citas del mismo servicio,
            # aunque dos personas reserven en el mismo instante.
            ExclusionConstraint(
                name='cita_sin_cruce',
                expressions=[
                    ('servicio', RangeOperators.EQUAL),
                    (RangoHorario('inicio', 'fin'), RangeOperators.OVERLAPS),
                ],
                condition=~models.Q(estado='cancelada'),
            ),
        ]

    def __str__(self):
        return f'{self.servicio} - {self.cliente}'
