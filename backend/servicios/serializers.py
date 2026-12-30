from rest_framework import serializers

from .models import Servicio


class ServicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Servicio
        fields = ['id', 'nombre', 'descripcion', 'duracion_min', 'precio', 'activo']
        extra_kwargs = {
            'nombre': {'min_length': 3},
            'descripcion': {'min_length': 10},
        }
