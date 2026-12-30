from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Servicio(models.Model):
    """Servicio que el negocio ofrece y para el que se reservan citas."""

    nombre = models.CharField(max_length=80, unique=True)
    descripcion = models.TextField('descripción', max_length=500)
    duracion_min = models.PositiveSmallIntegerField(
        'duración en minutos', validators=[MinValueValidator(15), MaxValueValidator(240)]
    )
    precio = models.PositiveIntegerField(
        'precio en pesos', validators=[MaxValueValidator(10_000_000)]
    )
    activo = models.BooleanField(default=True, help_text='Solo los activos se pueden reservar')

    class Meta:
        ordering = ['nombre']
        constraints = [
            models.CheckConstraint(
                condition=models.Q(duracion_min__range=(15, 240)),
                name='servicio_duracion_valida',
            ),
        ]

    def __str__(self):
        return self.nombre
