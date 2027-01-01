# Pruebas de la API con Postman

La colección tiene 22 peticiones con aserciones automáticas. Cubre GET, POST, PUT, PATCH y DELETE,
con casos exitosos y casos de error.

1. En Postman, importa `Reservas.postman_collection.json` y `Local.postman_environment.json`.
2. En el entorno **Local**, escribe `admin_correo` y `admin_clave`. Son los del archivo `.env` del backend.
3. Elige el entorno, abre la colección y presiona **Run**. Se ejecuta completa y en orden.

Para probar la API publicada, cambia `base` por su dirección. No subas el entorno con la clave escrita.

# Pruebas automáticas con PyTest

Con PostgreSQL encendido y el archivo `.env` del backend listo:

```bash
cd backend
pip install -r requirements-dev.txt
pytest
```

Son 27 pruebas: 9 unitarias, sobre las reglas del horario, y 18 de integración, sobre la API y la base.
PyTest crea una base de datos temporal y la elimina al terminar.
