import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { diaLargo, hora, mesCorto, numeroDia } from '@/lib/formato'

import { EstadoCita } from './EstadoCita'

export function FilaCita({ cita }) {
  return (
    <Link
      to={`/citas/${cita.id}`}
      className="group flex items-center gap-5 rounded-2xl px-3 py-5 transition-colors hover:bg-muted sm:-mx-3"
    >
      <span className="w-14 shrink-0 text-center" aria-hidden="true">
        <span className="block font-heading text-4xl leading-none text-primary">
          {numeroDia(cita.inicio)}
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{mesCorto(cita.inicio)}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg">{cita.servicio_detalle.nombre}</span>
        <span className="block text-muted-foreground first-letter:uppercase">
          {diaLargo(cita.inicio)}, {hora(cita.inicio)}
        </span>
        <span className="mt-2 block sm:hidden">
          <EstadoCita estado={cita.estado} />
        </span>
      </span>
      <span className="hidden sm:block">
        <EstadoCita estado={cita.estado} />
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-input transition-transform group-hover:translate-x-1"
        aria-hidden="true"
      />
    </Link>
  )
}
