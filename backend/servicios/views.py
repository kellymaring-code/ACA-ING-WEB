from datetime import timedelta

from rest_framework.decorators import action
from rest_framework.filters import SearchFilter
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from citas.horarios import horarios_libres, limites_del_dia
from citas.models import Cita
from citas.serializers import DisponibilidadSerializer
from config.permisos import AdminOSoloLectura

from .models import Servicio
from .serializers import ServicioSerializer


class ServicioViewSet(ModelViewSet):
    """Catálogo de servicios. Los inactivos solo los ve el administrador."""

    serializer_class = ServicioSerializer
    permission_classes = [AdminOSoloLectura]
    filter_backends = [SearchFilter]
    search_fields = ['nombre', 'descripcion']

    def get_queryset(self):
        servicios = Servicio.objects.all()
        return servicios if self.request.user.is_staff else servicios.filter(activo=True)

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
