from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from .views import salud

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/salud', salud),
    path('api/esquema', SpectacularAPIView.as_view(), name='esquema'),
    path('api/docs', SpectacularSwaggerView.as_view(url_name='esquema'), name='docs'),
    path('api/auth/', include('usuarios.urls')),
    path('api/', include('servicios.urls')),
    path('api/', include('citas.urls')),
]

handler404 = 'config.errores.ruta_no_encontrada'
handler500 = 'config.errores.error_interno'
