from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

from .models import Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    rol = serializers.ChoiceField(choices=['cliente', 'admin'], read_only=True)

    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'correo', 'rol']


class RegistroSerializer(serializers.ModelSerializer):
    nombre = serializers.CharField(min_length=2, max_length=80)
    clave = serializers.CharField(write_only=True, max_length=128, trim_whitespace=False)

    class Meta:
        model = Usuario
        fields = ['nombre', 'correo', 'clave']
        # La unicidad se revisa abajo, sin distinguir mayúsculas
        extra_kwargs = {'correo': {'validators': []}}

    def validate_correo(self, correo):
        correo = correo.lower()
        if Usuario.objects.filter(correo=correo).exists():
            raise serializers.ValidationError('Ya existe una cuenta con ese correo.')
        return correo

    def validate_clave(self, clave):
        validate_password(clave)
        return clave

    def create(self, datos):
        return Usuario.objects.create_user(
            correo=datos['correo'], password=datos['clave'], nombre=datos['nombre']
        )


class IngresoSerializer(serializers.Serializer):
    correo = serializers.EmailField()
    clave = serializers.CharField(trim_whitespace=False)

    def validate(self, datos):
        usuario = authenticate(username=datos['correo'].lower(), password=datos['clave'])
        if usuario is None:
            # El mismo mensaje en ambos casos evita revelar qué correos están registrados
            raise AuthenticationFailed('Correo o contraseña incorrectos')
        return {'usuario': usuario}


class SesionSerializer(serializers.Serializer):
    """Respuesta al registrarse o ingresar."""

    token = serializers.CharField()
    usuario = UsuarioSerializer()
