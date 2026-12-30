"""Formato único de error para toda la API."""

import logging

from django.db.models import ProtectedError
from django.http import JsonResponse
from rest_framework import status
from rest_framework.exceptions import APIException, NotAuthenticated, ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

registro = logging.getLogger(__name__)

MENSAJES = {
    400: 'Revisa los datos enviados',
    401: 'Debes iniciar sesión',
    403: 'No tienes permiso para esta acción',
    404: 'El recurso no existe',
    500: 'Ocurrió un error inesperado',
}

# Para los errores que no traen un código propio
CODIGOS = {401: 'token_invalido', 403: 'permission_denied', 404: 'not_found'}


class Conflicto(APIException):
    """La petición es válida, pero choca con el estado actual de los datos."""

    status_code = status.HTTP_409_CONFLICT
    default_code = 'conflicto'
    default_detail = 'La acción no se puede completar'


def cuerpo_error(codigo, mensaje, detalles=None):
    error = {'codigo': codigo, 'mensaje': mensaje}
    if detalles:
        error['detalles'] = detalles
    return {'error': error}


def manejar_error(exc, context):
    if isinstance(exc, ProtectedError):
        exc = Conflicto('No se puede eliminar porque tiene registros asociados')

    respuesta = exception_handler(exc, context)
    if respuesta is None:
        registro.exception('Error no controlado en la API', exc_info=exc)
        return Response(cuerpo_error('error_interno', MENSAJES[500]), status=500)

    if isinstance(exc, ValidationError):
        respuesta.data = cuerpo_error('datos_invalidos', MENSAJES[400], respuesta.data)
    else:
        detalle = getattr(exc, 'detail', None)
        codigo = getattr(detalle, 'code', None) or CODIGOS.get(respuesta.status_code, 'error')
        mensaje = MENSAJES.get(respuesta.status_code)
        if isinstance(detalle, str) and not isinstance(exc, NotAuthenticated):
            mensaje = str(detalle)
        respuesta.data = cuerpo_error(codigo, mensaje or MENSAJES[400])
    return respuesta


def ruta_no_encontrada(request, exception):
    return JsonResponse(cuerpo_error('not_found', 'La ruta no existe'), status=404)


def error_interno(request):
    return JsonResponse(cuerpo_error('error_interno', MENSAJES[500]), status=500)
