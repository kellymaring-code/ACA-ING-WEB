from rest_framework.routers import SimpleRouter

from .views import CitaViewSet

router = SimpleRouter(trailing_slash=False)
router.register('citas', CitaViewSet, basename='cita')

urlpatterns = router.urls
