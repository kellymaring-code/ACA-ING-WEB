from django.contrib import admin

from .models import Cita


@admin.register(Cita)
class CitaAdmin(admin.ModelAdmin):
    list_display = ['servicio', 'cliente', 'inicio', 'estado']
    list_filter = ['estado', 'servicio']
    date_hierarchy = 'inicio'
    list_select_related = ['servicio', 'cliente']
    fields = ['cliente', 'servicio', 'inicio', 'fin', 'estado', 'notas']
    readonly_fields = ['cliente', 'servicio', 'inicio', 'fin']

    def has_add_permission(self, request):
        # Las citas se crean desde la API, que revisa el horario
        return False
