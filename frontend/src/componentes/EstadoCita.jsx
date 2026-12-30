import { CalendarCheck, CircleCheck, CircleX, Clock } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const ESTADOS = {
  pendiente: { texto: 'Por confirmar', Icono: Clock, estilo: 'bg-[#fdf0d8] text-[#6e4a00]' },
  confirmada: { texto: 'Confirmada', Icono: CalendarCheck, estilo: 'bg-[#e2f1e7] text-[#1d5a36]' },
  completada: { texto: 'Completada', Icono: CircleCheck, estilo: 'bg-muted text-muted-foreground' },
  cancelada: { texto: 'Cancelada', Icono: CircleX, estilo: 'bg-[#f3ecef] text-[#6b5361]' },
}

export const NOMBRES_ESTADO = Object.fromEntries(
  Object.entries(ESTADOS).map(([clave, { texto }]) => [clave, texto]),
)

export function EstadoCita({ estado }) {
  const { texto, Icono, estilo } = ESTADOS[estado]
  return (
    <Badge className={cn('gap-1.5', estilo)}>
      <Icono aria-hidden="true" /> {texto}
    </Badge>
  )
}
