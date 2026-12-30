from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Servicio


class ServicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Servicio
        fields = ['id', 'nombre', 'descripcion', 'duracion_min', 'precio', 'activo']
        extra_kwargs = {
            'nombre': {
                'min_length': 3,
                'validators': [
                    UniqueValidator(
                        Servicio.objects.all(), message='Ya existe un servicio con ese nombre.'
                    )
                ],
            },
            'descripcion': {'min_length': 10},
        }
