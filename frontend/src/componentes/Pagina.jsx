import { useEffect } from 'react'

import { cn } from '@/lib/utils'
import { negocio } from '@/lib/negocio'

export function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${negocio.nombre}` : `${negocio.nombre}, ${negocio.descripcion.toLowerCase()}`
  }, [titulo])
}

export function Pagina({ titulo, ayuda, accion, className, children }) {
  useTitulo(titulo)
  return (
    <div className={cn('mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14', className)}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <h1 className="text-4xl sm:text-5xl">{titulo}</h1>
          {ayuda && <p className="mt-3 text-lg text-muted-foreground">{ayuda}</p>}
        </div>
        {accion}
      </header>
      {children}
    </div>
  )
}
