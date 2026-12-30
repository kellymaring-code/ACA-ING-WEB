# Backend: API de reservas de citas

API REST en Django y Django REST Framework, con PostgreSQL.

## Ejecutar en el computador

Requiere Python 3.12 o superior y Docker Desktop abierto.

```bash
cd backend
python -m venv .venv
source .venv/Scripts/activate      # en macOS o Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # y escribir una clave en ADMIN_CLAVE
docker compose up -d
python manage.py migrate
python manage.py cargar_datos
python manage.py runserver
```

- Documentación Swagger: http://localhost:8000/api/docs
- Panel de administración: http://localhost:8000/admin/

## Endpoints

| Método | Ruta | Uso | Quién |
| --- | --- | --- | --- |
| GET | `/api/salud` | Estado de la API y la base de datos | Público |
| POST | `/api/auth/registro` | Crear una cuenta | Público |
| POST | `/api/auth/ingreso` | Iniciar sesión | Público |
| GET | `/api/auth/perfil` | Datos de la cuenta | Con sesión |
| GET | `/api/servicios` | Listar y buscar (`?buscar=`) | Público |
| GET | `/api/servicios/{id}` | Ver un servicio | Público |
| GET | `/api/servicios/{id}/disponibilidad?fecha=` | Horarios libres | Público |
| POST | `/api/servicios` | Crear un servicio | Administrador |
| PUT, PATCH | `/api/servicios/{id}` | Editar un servicio | Administrador |
| DELETE | `/api/servicios/{id}` | Eliminar un servicio sin citas | Administrador |
| GET | `/api/citas` | Listar (`?estado=`) | Con sesión |
| POST | `/api/citas` | Reservar una cita | Con sesión |
| GET, PUT, PATCH, DELETE | `/api/citas/{id}` | Ver, editar o eliminar | Quien reservó o administrador |
| PATCH | `/api/citas/{id}/estado` | Confirmar, completar o cancelar | El cliente solo cancela |

## Códigos de respuesta

| Código | Cuándo |
| --- | --- |
| 200, 201, 204 | Consulta o cambio correcto, creación, eliminación |
| 400 | Datos inválidos |
| 401 | Falta iniciar sesión o el token venció |
| 403 | La cuenta no tiene permiso |
| 404 | No existe, o la cita es de otra persona |
| 409 | Horario ocupado, cita ya cerrada o servicio con citas |
| 429 | Demasiados intentos de ingreso |
| 500 | Error inesperado |

Todos los errores tienen el mismo formato:

```json
{ "error": { "codigo": "conflicto", "mensaje": "Ese horario ya está ocupado. Elige otro." } }
```

## Reglas del negocio

- Atención de lunes a sábado, de 8:00 a. m. a 6:00 p. m., hora de Colombia.
- No se reserva en el pasado ni sobre otra cita del mismo servicio. La base de datos también lo impide.
- Si el cliente mueve una cita, vuelve a quedar pendiente de confirmación.
