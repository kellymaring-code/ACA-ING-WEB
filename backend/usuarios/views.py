from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import AccessToken

from config.esquema import errores

from .serializers import (
    IngresoSerializer,
    RegistroSerializer,
    SesionSerializer,
    UsuarioSerializer,
)


def crear_sesion(usuario):
    return SesionSerializer({'token': str(AccessToken.for_user(usuario)), 'usuario': usuario}).data


class RegistroView(APIView):
    """Crea una cuenta de cliente e inicia su sesión."""

    permission_classes = [AllowAny]
    throttle_scope = 'acceso'

    @extend_schema(
        tags=['Acceso'],
        request=RegistroSerializer,
        responses={201: SesionSerializer, **errores(400)},
    )
    def post(self, request):
        datos = RegistroSerializer(data=request.data)
        datos.is_valid(raise_exception=True)
        return Response(crear_sesion(datos.save()), status=status.HTTP_201_CREATED)


class IngresoView(APIView):
    """Inicia sesión con correo y contraseña."""

    permission_classes = [AllowAny]
    throttle_scope = 'acceso'

    @extend_schema(
        tags=['Acceso'],
        request=IngresoSerializer,
        responses={200: SesionSerializer, **errores(400, 401)},
    )
    def post(self, request):
        datos = IngresoSerializer(data=request.data)
        datos.is_valid(raise_exception=True)
        return Response(crear_sesion(datos.validated_data['usuario']))


@extend_schema(tags=['Acceso'], responses={200: UsuarioSerializer, **errores(401)})
class PerfilView(RetrieveAPIView):
    """Datos de la persona que inició sesión."""

    permission_classes = [IsAuthenticated]
    serializer_class = UsuarioSerializer

    def get_object(self):
        return self.request.user
