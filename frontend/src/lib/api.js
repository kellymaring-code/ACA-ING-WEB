import { leerSesion } from '@/sesion/almacen'

const URL_API = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export const SESION_VENCIDA = 'sesion-vencida'

export class ErrorApi extends Error {
  constructor(estado, { mensaje, detalles } = {}) {
    super(mensaje || 'Algo salió mal. Inténtalo de nuevo.')
    this.estado = estado
    this.detalles = detalles || {}
  }
}

async function pedir(metodo, ruta, datos) {
  const token = leerSesion()?.token
  let respuesta
  try {
    respuesta = await fetch(`${URL_API}/api${ruta}`, {
      method: metodo,
      headers: {
        ...(datos && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: datos && JSON.stringify(datos),
    })
  } catch {
    throw new ErrorApi(0, { mensaje: 'No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo.' })
  }

  const contenido = respuesta.status === 204 ? null : await respuesta.json().catch(() => null)
  if (respuesta.ok) return contenido
  if (respuesta.status === 401 && token) window.dispatchEvent(new Event(SESION_VENCIDA))
  throw new ErrorApi(respuesta.status, contenido?.error)
}

const consulta = (parametros) => {
  const texto = new URLSearchParams(
    Object.entries(parametros).filter(([, valor]) => valor),
  ).toString()
  return texto && `?${texto}`
}

export const api = {
  registrar: (datos) => pedir('POST', '/auth/registro', datos),
  ingresar: (datos) => pedir('POST', '/auth/ingreso', datos),

  servicios: () => pedir('GET', '/servicios'),
  disponibilidad: (id, fecha) => pedir('GET', `/servicios/${id}/disponibilidad${consulta({ fecha })}`),
  crearServicio: (datos) => pedir('POST', '/servicios', datos),
  editarServicio: ({ id, ...datos }) => pedir('PUT', `/servicios/${id}`, datos),
  eliminarServicio: (id) => pedir('DELETE', `/servicios/${id}`),

  citas: (filtros = {}) => pedir('GET', `/citas${consulta(filtros)}`),
  cita: (id) => pedir('GET', `/citas/${id}`),
  crearCita: (datos) => pedir('POST', '/citas', datos),
  editarCita: ({ id, ...datos }) => pedir('PUT', `/citas/${id}`, datos),
  cambiarEstado: ({ id, estado }) => pedir('PATCH', `/citas/${id}/estado`, { estado }),
  eliminarCita: (id) => pedir('DELETE', `/citas/${id}`),
}
