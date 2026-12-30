import os

from django.core.management.base import BaseCommand

from servicios.models import Servicio
from usuarios.models import Usuario

SERVICIOS = [
    ('Corte de cabello', 'Asesoría de estilo, lavado y corte a tijera o máquina.', 45, 35_000),
    ('Arreglo de barba', 'Perfilado con navaja, toalla caliente y aceite hidratante.', 30, 22_000),
    ('Manicure', 'Limpieza, forma y esmaltado tradicional o semipermanente.', 60, 40_000),
    ('Limpieza facial', 'Exfoliación, extracción y mascarilla según tu tipo de piel.', 60, 75_000),
    ('Masaje relajante', 'Masaje de cuerpo completo con aceites esenciales.', 90, 110_000),
    ('Tinte y color', 'Diagnóstico, aplicación del color y cepillado final.', 120, 150_000),
]


class Command(BaseCommand):
    help = 'Crea los servicios de ejemplo y la cuenta de administrador. Se puede repetir.'

    def handle(self, *args, **options):
        for nombre, descripcion, duracion_min, precio in SERVICIOS:
            Servicio.objects.get_or_create(
                nombre=nombre,
                defaults={
                    'descripcion': descripcion,
                    'duracion_min': duracion_min,
                    'precio': precio,
                },
            )
        self.stdout.write('Servicios de ejemplo listos.')

        correo, clave = os.getenv('ADMIN_CORREO'), os.getenv('ADMIN_CLAVE')
        if not (correo and clave):
            self.stdout.write('Sin administrador: faltan ADMIN_CORREO y ADMIN_CLAVE.')
        elif Usuario.objects.filter(correo=correo.lower()).exists():
            self.stdout.write('El administrador ya existe.')
        else:
            Usuario.objects.create_superuser(correo, clave, nombre='Administrador')
            self.stdout.write(f'Administrador creado: {correo}')
