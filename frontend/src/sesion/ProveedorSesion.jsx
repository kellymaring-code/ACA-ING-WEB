import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { SESION_VENCIDA } from '@/lib/api'

import { guardarSesion, leerSesion } from './almacen'
import { ContextoSesion } from './contexto'

export function ProveedorSesion({ children }) {
  const [usuario, setUsuario] = useState(() => leerSesion()?.usuario ?? null)
  const cache = useQueryClient()

  const cambiar = useCallback(
    (sesion) => {
      guardarSesion(sesion)
      // Lo guardado en memoria es de la persona anterior
      cache.removeQueries({ queryKey: ['citas'] })
      setUsuario(sesion?.usuario ?? null)
    },
    [cache],
  )

  useEffect(() => {
    const alVencer = () => {
      if (!leerSesion()) return
      cambiar(null)
      toast.info('Tu sesión terminó. Ingresa de nuevo para continuar.')
    }
    window.addEventListener(SESION_VENCIDA, alVencer)
    return () => window.removeEventListener(SESION_VENCIDA, alVencer)
  }, [cambiar])

  const valor = useMemo(
    () => ({
      usuario,
      esAdmin: usuario?.rol === 'admin',
      iniciar: cambiar,
      cerrar: () => cambiar(null),
    }),
    [usuario, cambiar],
  )

  return <ContextoSesion value={valor}>{children}</ContextoSesion>
}
