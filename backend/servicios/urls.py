from rest_framework.routers import SimpleRouter

from .views import ServicioViewSet

router = SimpleRouter(trailing_slash=False)
router.register('servicios', ServicioViewSet, basename='servicio')

urlpatterns = router.urls
