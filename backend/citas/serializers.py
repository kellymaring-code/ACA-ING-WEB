from datetime import timedelta

from django.core.exceptions import ValidationError as ErrorDeRegla
from rest_framework import serializers

from servicios.models import Servicio
from servicios.serializers import ServicioSerializer
from usuarios.serializers import UsuarioSerializer

from .horarios import validar_horario
from .models import Cita


class CitaSerializer(serializers.ModelSerializer):
    servicio = serializers.PrimaryKeyRelatedField(
        queryset=Servicio.objects.filter(activo=True),
        error_messages={'does_not_exist': 'El servicio no existe o no está disponible.'},
    )
    servicio_detalle = ServicioSerializer(source='servicio', read_only=True)
    cliente = UsuarioSerializer(read_only=True)

    class Meta:
        model = Cita
        fields = [
            'id', 'servicio', 'servicio_detalle', 'cliente',
            'inicio', 'fin', 'estado', 'notas', 'creada_en',
        ]
        read_only_fields = ['fin', 'estado', 'creada_en']

    def validate(self, datos):
        servicio = datos.get('servicio') or self.instance.servicio
        inicio = datos.get('inicio') or self.instance.inicio
        # Las notas se pueden corregir sin volver a revisar el horario
        if self.instance is None or 'servicio' in datos or 'inicio' in datos:
            datos['fin'] = inicio + timedelta(minutes=servicio.duracion_min)
            try:
                validar_horario(inicio, datos['fin'])
            except ErrorDeRegla as error:
                raise serializers.ValidationError({'inicio': error.messages}) from error
        return datos


class EstadoSerializer(serializers.Serializer):
    estado = serializers.ChoiceField(choices=Cita.Estado.choices)


class DisponibilidadSerializer(serializers.Serializer):
    fecha = serializers.DateField()
    horarios = serializers.ListField(child=serializers.DateTimeField(), read_only=True)
