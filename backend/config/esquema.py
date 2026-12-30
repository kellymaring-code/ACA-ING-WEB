"""Piezas comunes de la documentación OpenAPI."""

from drf_spectacular.utils import OpenApiResponse, inline_serializer
from rest_framework import serializers

ErrorSerializer = inline_serializer(
    'Error',
    {
        'error': inline_serializer(
            'DetalleError',
            {
                'codigo': serializers.CharField(),
                'mensaje': serializers.CharField(),
                'detalles': serializers.DictField(required=False),
            },
        )
    },
)

DESCRIPCIONES = {
    400: 'Datos inválidos',
    401: 'Falta iniciar sesión o el token venció',
    403: 'Sin permiso',
    404: 'No existe',
    409: 'Choca con el estado actual de los datos',
}


def errores(*codigos):
    return {codigo: OpenApiResponse(ErrorSerializer, DESCRIPCIONES[codigo]) for codigo in codigos}
