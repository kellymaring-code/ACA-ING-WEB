from django.urls import path

from .views import IngresoView, PerfilView, RegistroView

urlpatterns = [
    path('registro', RegistroView.as_view()),
    path('ingreso', IngresoView.as_view()),
    path('perfil', PerfilView.as_view()),
]
