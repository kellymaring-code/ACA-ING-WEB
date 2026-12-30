from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UsuarioManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, correo, password=None, **campos):
        if not correo:
            raise ValueError('El correo es obligatorio')
        usuario = self.model(correo=correo.lower(), **campos)
        usuario.set_password(password)
        usuario.save(using=self._db)
        return usuario

    def create_superuser(self, correo, password=None, **campos):
        return self.create_user(
            correo, password, **{**campos, 'is_staff': True, 'is_superuser': True}
        )


class Usuario(AbstractUser):
    """Persona que usa el sitio. Ingresa con su correo en lugar de un nombre de usuario."""

    username = None
    first_name = None
    last_name = None
    email = None

    nombre = models.CharField(max_length=80)
    correo = models.EmailField(max_length=120, unique=True)

    USERNAME_FIELD = 'correo'
    EMAIL_FIELD = 'correo'
    REQUIRED_FIELDS = ['nombre']

    objects = UsuarioManager()

    class Meta:
        ordering = ['nombre']

    def __str__(self):
        return self.nombre

    @property
    def rol(self):
        return 'admin' if self.is_staff else 'cliente'
