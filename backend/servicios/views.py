from datetime import timedelta

from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from citas.horarios import horarios_libres, limites_del_dia
from citas.models import Cita
from citas.serializers import DisponibilidadSerializer
from config.esquema import errores
from config.permisos import AdminOSoloLectura

from .models import Servicio
from .serializers import ServicioSerializer


@extend_schema(tags=['Servicios'])
@extend_schema_view(
    retrieve=extend_schema(responses={200: ServicioSerializer, **errores(404)}),
    create=extend_schema(responses={201: ServicioSerializer, **errores(400, 401, 403)}),
    update=extend_schema(responses={200: ServicioSerializer, **errores(400, 401, 403, 404)}),
    partial_update=extend_schema(responses={200: ServicioSerializer, **errores(400, 401, 403, 404)}),
    destroy=extend_schema(responses={204: None, **errores(401, 403, 404, 409)}),
)
class ServicioViewSet(ModelViewSet):
    """Catálogo de servicios. Los inactivos solo los ve el administrador."""

    serializer_class = ServicioSerializer
    permission_classes = [AdminOSoloLectura]
    filter_backends = [SearchFilter]
    search_fields = ['nombre', 'descripcion']

    def get_queryset(self):
        servicios = Servicio.objects.all()
        return servicios if self.request.user.is_staff else servicios.filter(activo=True)

    @extend_schema(
        parameters=[OpenApiParameter('fecha', str, required=True, description='AAAA-MM-DD')],
        responses={200: DisponibilidadSerializer, **errores(400, 404)},
    )
    @action(detail=True, serializer_class=DisponibilidadSerializer)
    def disponibilidad(self, request, pk=None):
        """Horarios libres del servicio en una fecha (AAAA-MM-DD)."""
        consulta = DisponibilidadSerializer(data=request.query_params)
        consulta.is_valid(raise_exception=True)
        fecha = consulta.validated_data['fecha']

        servicio = self.get_object()
        apertura, cierre = limites_del_dia(fecha)
        ocupados = (
            servicio.citas.exclude(estado=Cita.Estado.CANCELADA)
            .filter(inicio__lt=cierre, fin__gt=apertura)
            .values_list('inicio', 'fin')
        )
        horarios = horarios_libres(fecha, timedelta(minutes=servicio.duracion_min), list(ocupados))
        return Response(DisponibilidadSerializer({'fecha': fecha, 'horarios': horarios}).data)
