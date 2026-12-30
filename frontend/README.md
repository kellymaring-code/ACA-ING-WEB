# Frontend: sitio de reservas

Sitio en React con Vite, Tailwind CSS y componentes de shadcn/ui.

## Ejecutar en el computador

Con la API encendida en http://localhost:8000:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

El sitio abre en http://localhost:5173.

## Vistas

| Ruta | Vista | Qué usa de la API |
| --- | --- | --- |
| `/` | Inicio, con servicios destacados y la próxima cita | Listar servicios y citas |
| `/servicios` | Catálogo con búsqueda | Listar servicios |
| `/reservar`, `/citas/:id/editar` | Formulario para crear o cambiar una cita | Horarios libres, crear y editar cita |
| `/citas`, `/citas/:id` | Mis citas y detalle | Listar, ver, cancelar y eliminar |
| `/ingreso`, `/registro` | Acceso | Registro e ingreso |
| `/admin` | Agenda y gestión de servicios | Cambiar estado y CRUD de servicios |

## Organización

- `src/paginas`: una por vista.
- `src/componentes`: piezas propias del sitio.
- `src/components/ui`: componentes base de shadcn/ui, adaptados a la marca.
- `src/lib`: conexión con la API y formato de fechas y precios.
- `src/sesion`: sesión de la persona y rutas protegidas.

El nombre del salón se cambia en `src/lib/negocio.js` y los colores en `src/index.css`.
