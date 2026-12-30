import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { duracion, precio } from '@/lib/formato'

/** Los servicios se leen como la carta del salón: nombre, detalle, tiempo y precio. */
export function CartaServicios({ servicios }) {
  return (
    <ul className="divide-y">
      {servicios.map((servicio) => (
        <li key={servicio.id}>
          <Link
            to={`/reservar?servicio=${servicio.id}`}
            aria-label={`Reservar ${servicio.nombre}, ${duracion(servicio.duracion_min)}, ${precio(servicio.precio)}`}
            className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 sm:py-7"
          >
            <span className="font-heading text-2xl transition-colors group-hover:text-primary sm:text-3xl">
              {servicio.nombre}
            </span>
            <span className="justify-self-end text-lg tabular-nums">{precio(servicio.precio)}</span>
            <span className="max-w-xl text-muted-foreground">{servicio.descripcion}</span>
            <span className="flex items-center gap-2 justify-self-end text-muted-foreground">
              {duracion(servicio.duracion_min)}
              <ArrowRight
                className="size-4 text-primary transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
