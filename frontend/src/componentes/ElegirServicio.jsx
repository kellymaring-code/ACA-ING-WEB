import { Check } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { duracion, precio } from '@/lib/formato'

export function ElegirServicio({ servicios, elegido, alElegir }) {
  const [abierto, setAbierto] = useState(!elegido)

  // Con el servicio ya elegido, la lista se recoge para dejar a la vista el calendario
  if (!abierto && elegido) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-3xl border bg-card py-4 pr-4 pl-6">
        <span>
          <span className="block text-lg">{elegido.nombre}</span>
          <span className="block text-muted-foreground">
            {duracion(elegido.duracion_min)}, {precio(elegido.precio)}
          </span>
        </span>
        <Button variant="ghost" className="text-primary" onClick={() => setAbierto(true)}>
          Cambiar
        </Button>
      </div>
    )
  }

  return (
    <div className="divide-y overflow-hidden rounded-3xl border bg-card">
      {servicios.map((servicio) => (
        <label
          key={servicio.id}
          className="flex cursor-pointer items-center gap-4 px-5 py-4 hover:bg-muted has-checked:bg-secondary has-focus-visible:bg-muted has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-ring"
        >
          <input
            type="radio"
            name="servicio"
            className="peer sr-only"
            checked={servicio.id === elegido?.id}
            onChange={() => alElegir(servicio.id)}
          />
          <span
            aria-hidden="true"
            className="grid size-6 shrink-0 place-items-center rounded-full border border-input text-transparent peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"
          >
            <Check className="size-4" />
          </span>
          <span className="flex-1">
            <span className="block text-lg">{servicio.nombre}</span>
            <span className="block text-muted-foreground">{duracion(servicio.duracion_min)}</span>
          </span>
          <span className="tabular-nums">{precio(servicio.precio)}</span>
        </label>
      ))}
    </div>
  )
}
