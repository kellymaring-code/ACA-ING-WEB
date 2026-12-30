import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useSesion } from './contexto'

export function RutaProtegida({ soloAdmin = false }) {
  const { usuario, esAdmin } = useSesion()
  const { pathname, search } = useLocation()

  if (!usuario) return <Navigate to="/ingreso" replace state={{ volverA: pathname + search }} />
  if (soloAdmin && !esAdmin) return <Navigate to="/" replace />
  return <Outlet />
}
