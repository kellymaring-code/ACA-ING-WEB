from rest_framework.filters import SearchFilter
from rest_framework.viewsets import ModelViewSet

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
