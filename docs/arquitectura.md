# Arquitectura

## Componentes

```mermaid
flowchart LR
    persona([Cliente o administrador])
    subgraph google[Google Cloud]
        web[Frontend<br/>React, Tailwind y shadcn/ui<br/>Firebase Hosting]
    end
    subgraph vercel[Vercel]
        api[API REST<br/>Django y DRF]
    end
    subgraph neon[Neon]
        db[(PostgreSQL)]
    end
    persona -->|HTTPS| web
    web -->|HTTPS, JSON y token JWT| api
    api -->|SQL sobre TLS| db
```

La API solo acepta peticiones de navegador desde el dominio del frontend (CORS). Las claves y la
conexión a la base se guardan en variables de entorno, nunca en el repositorio.

## Despliegue

| Componente | Servicio gratuito | Configuración |
| --- | --- | --- |
| Frontend | Firebase Hosting, plan Spark | `frontend/firebase.json` y `frontend/.env.production` |
| API | Vercel, plan Hobby | `backend/vercel.json`, con `backend` como directorio raíz |
| Base de datos | Neon, plan Free | `DATABASE_URL`, guardada en Vercel |

Cada cambio en `main` vuelve a publicar la API: aplica las migraciones y carga los servicios de
ejemplo que falten. La API se ejecuta en Portland porque la base está en Oregon, y así cada consulta
recorre menos distancia.

Variables que se definen en Vercel: `SECRET_KEY`, `DATABASE_URL`, `ALLOWED_HOSTS`,
`CORS_ALLOWED_ORIGINS`, `ADMIN_CORREO` y `ADMIN_CLAVE`.

Para publicar el frontend:

```bash
cd frontend
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting
```

## Modelo entidad-relación

```mermaid
erDiagram
    USUARIO ||--o{ CITA : reserva
    SERVICIO ||--o{ CITA : "se agenda en"
    USUARIO {
        bigint id PK
        varchar nombre
        varchar correo UK
        varchar password
        boolean is_staff
    }
    SERVICIO {
        bigint id PK
        varchar nombre UK
        text descripcion
        smallint duracion_min
        integer precio
        boolean activo
    }
    CITA {
        bigint id PK
        bigint cliente_id FK
        bigint servicio_id FK
        timestamptz inicio
        timestamptz fin
        varchar estado
        varchar notas
        timestamptz creada_en
    }
```

- Al eliminar un usuario se eliminan sus citas.
- Un servicio con citas no se puede eliminar, para conservar el historial. Se desactiva.
- Una restricción de exclusión impide que se crucen dos citas activas del mismo servicio.

## Por qué Django y Django REST Framework

- **Está entre los frameworks que acepta el enunciado** y usa Python, un lenguaje claro de leer y sustentar.
- **Trae resuelto lo común.** Usuarios, contraseñas cifradas, permisos, migraciones y un panel de
  administración vienen incluidos. En Express habría que elegir y unir una librería para cada cosa.
- **Seguridad por defecto.** Protege contra inyección SQL, XSS, CSRF y clickjacking
  ([documentación de Django](https://docs.djangoproject.com/en/stable/topics/security/)).
- **DRF agrega la capa REST.** Los [serializadores](https://www.django-rest-framework.org/api-guide/serializers/)
  validan los datos y los convierten a JSON, y los
  [viewsets](https://www.django-rest-framework.org/api-guide/viewsets/) reúnen el CRUD de cada entidad.
- **Buen soporte de PostgreSQL.** Permite declarar en el modelo la regla que evita citas cruzadas.

El costo es que Django es más pesado que Express para una API muy pequeña. Aquí se compensa porque
el proyecto necesita usuarios, roles y administración.
