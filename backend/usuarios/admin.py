from django.contrib import admin

from .models import Usuario


@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'correo', 'is_staff', 'is_active']
    search_fields = ['nombre', 'correo']
    fields = ['nombre', 'correo', 'is_staff', 'is_active', 'last_login', 'date_joined']
    readonly_fields = ['last_login', 'date_joined']

    def has_add_permission(self, request):
        # Las cuentas se crean desde el sitio, que guarda la contraseña cifrada
        return False
