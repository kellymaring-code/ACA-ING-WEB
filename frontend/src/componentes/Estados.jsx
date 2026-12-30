import { CloudOff, RotateCw } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { Flor } from './Flor'

/** Espera con siluetas. Si tarda, explica por qué: el plan gratuito duerme la API sin uso. */
export function Cargando({ filas = 4 }) {
  const [tarda, setTarda] = useState(false)
  useEffect(() => {
    const reloj = setTimeout(() => setTarda(true), 5000)
    return () => clearTimeout(reloj)
  }, [])

  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Cargando</span>
      {tarda && (
        <p className="text-muted-foreground">
          Estamos despertando el servidor. La primera vez puede tardar un minuto.
        </p>
      )}
      {Array.from({ length: filas }, (_, fila) => (
        <Skeleton key={fila} className="h-20 rounded-2xl" />
      ))}
    </div>
  )
}

export function Fallo({ error, reintentar }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 py-10">
      <CloudOff className="size-7 text-primary" strokeWidth={1.5} aria-hidden="true" />
      <p className="max-w-prose text-lg">{error.message}</p>
      {reintentar && (
        <Button variant="outline" onClick={() => reintentar()}>
          <RotateCw aria-hidden="true" /> Intentar de nuevo
        </Button>
      )}
    </div>
  )
}

export function Vacio({ titulo, children, accion }) {
  return (
    <div className="flex flex-col items-start gap-4 py-12">
      <Flor className="size-14 text-petalo" />
      <h2 className="text-2xl">{titulo}</h2>
      {children && <p className="max-w-prose text-muted-foreground">{children}</p>}
      {accion}
    </div>
  )
}
