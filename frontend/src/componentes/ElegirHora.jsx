import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { hora, horaDelDia } from '@/lib/formato'

import { Fallo } from './Estados'

export function ElegirHora({ consulta, horarios, valor, alElegir }) {
  if (consulta.isPending) {
    return (
      <div role="status" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        <span className="sr-only">Buscando horarios</span>
        {Array.from({ length: 8 }, (_, indice) => (
          <Skeleton key={indice} className="h-11 rounded-full" />
        ))}
      </div>
    )
  }
  if (consulta.isError) return <Fallo error={consulta.error} reintentar={consulta.refetch} />
  if (horarios.length === 0) {
    return <p className="text-muted-foreground">Ese día no quedan horarios. Prueba con otro.</p>
  }

  const jornadas = [
    ['Mañana', horarios.filter((inicio) => horaDelDia(inicio) < 12)],
    ['Tarde', horarios.filter((inicio) => horaDelDia(inicio) >= 12)],
  ].filter(([, lista]) => lista.length > 0)

  return jornadas.map(([nombre, lista]) => (
    <div key={nombre} role="group" aria-label={nombre} className="mb-5">
      <p className="mb-2 text-muted-foreground">{nombre}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {lista.map((inicio) => (
          <Button
            key={inicio}
            variant={inicio === valor ? 'default' : 'outline'}
            aria-pressed={inicio === valor}
            onClick={() => alElegir(inicio)}
            className="px-1 tabular-nums"
          >
            {hora(inicio)}
          </Button>
        ))}
      </div>
    </div>
  ))
}
