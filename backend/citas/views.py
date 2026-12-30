from contextlib import contextmanager

from django.db import IntegrityError, transaction
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from config.errores import Conflicto
from config.esquema import errores

from .models import Cita
from .serializers import CitaSerializer, EstadoSerializer


@contextmanager
def sin_cruces():
    """Convierte el rechazo de la base por horario ocupado en un error 409."""
    try:
        with transaction.atomic():
            yield
    except IntegrityError as error:
        if 'cita_sin_cruce' in str(error):
            raise Conflicto('Ese horario ya está ocupado. Elige otro.') from error
        raise


@extend_schema(tags=['Citas'])
@extend_schema_view(
    list=extend_schema(
        parameters=[OpenApiParameter('estado', str, enum=Cita.Estado.values)],
        responses={200: CitaSerializer(many=True), **errores(400, 401)},
    ),
    retrieve=extend_schema(responses={200: CitaSerializer, **errores(401, 404)}),
    create=extend_schema(responses={201: CitaSerializer, **errores(400, 401, 409)}),
    update=extend_schema(responses={200: CitaSerializer, **errores(400, 401, 404, 409)}),
    partial_update=extend_schema(responses={200: CitaSerializer, **errores(400, 401, 404, 409)}),
    destroy=extend_schema(responses={204: None, **errores(401, 404)}),
)
class CitaViewSet(ModelViewSet):
    """Citas de la persona que inició sesión. El administrador ve y gestiona todas."""

    queryset = Cita.objects.select_related('servicio', 'cliente')
    serializer_class = CitaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        citas = super().get_queryset()
        if not self.request.user.is_staff:
            citas = citas.filter(cliente=self.request.user)
        if self.action == 'list' and 'estado' in self.request.query_params:
            filtro = EstadoSerializer(data=self.request.query_params)
            filtro.is_valid(raise_exception=True)
            citas = citas.filter(estado=filtro.validated_data['estado'])
        return citas

    def perform_create(self, serializer):
        with sin_cruces():
            serializer.save(cliente=self.request.user)

    def perform_update(self, serializer):
        cita = serializer.instance
        if cita.estado in Cita.ESTADOS_CERRADOS:
            raise Conflicto(f'No se puede editar una cita {cita.estado}.')
        cambios = {}
        if 'fin' in serializer.validated_data:
            # Al mover la cita, el negocio debe confirmarla de nuevo
            cambios['estado'] = Cita.Estado.PENDIENTE
        with sin_cruces():
            serializer.save(**cambios)

    @extend_schema(responses={200: CitaSerializer, **errores(400, 401, 403, 404, 409)})
    @action(detail=True, methods=['patch'], serializer_class=EstadoSerializer)
    def estado(self, request, pk=None):
        """Confirma, completa o cancela una cita. El cliente solo puede cancelar."""
        datos = EstadoSerializer(data=request.data)
        datos.is_valid(raise_exception=True)
        nuevo = datos.validated_data['estado']

        cita = self.get_object()
        if not request.user.is_staff and nuevo != Cita.Estado.CANCELADA:
            raise PermissionDenied('Solo el administrador puede cambiar a ese estado.')
        if cita.estado in Cita.ESTADOS_CERRADOS:
            raise Conflicto(f'La cita ya está {cita.estado}.')
        cita.estado = nuevo
        cita.save(update_fields=['estado'])
        return Response(CitaSerializer(cita).data)
