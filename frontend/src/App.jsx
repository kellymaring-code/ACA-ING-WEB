import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { Marco } from '@/componentes/Marco'
import { Toaster } from '@/components/ui/sonner'
import { Acceso } from '@/paginas/Acceso'
import { DetalleCita } from '@/paginas/DetalleCita'
import { Inicio } from '@/paginas/Inicio'
import { MisCitas } from '@/paginas/MisCitas'
import { NoEncontrada } from '@/paginas/NoEncontrada'
import { Servicios } from '@/paginas/Servicios'
import { ProveedorSesion } from '@/sesion/ProveedorSesion'
import { RutaProtegida } from '@/sesion/RutaProtegida'

// Se descargan solo al entrar, para que el inicio cargue más rápido
const Admin = lazy(() => import('@/paginas/admin/Admin').then((m) => ({ default: m.Admin })))
const Reservar = lazy(() => import('@/paginas/Reservar').then((m) => ({ default: m.Reservar })))

const cache = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Reintentar solo sirve cuando falla la conexión o el servidor
      retry: (intentos, error) => intentos < 2 && (error.estado === 0 || error.estado >= 500),
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={cache}>
      <ProveedorSesion>
        <BrowserRouter>
          <Routes>
            <Route element={<Marco />}>
              <Route index element={<Inicio />} />
              <Route path="servicios" element={<Servicios />} />
              <Route path="reservar" element={<Reservar />} />
              <Route path="ingreso" element={<Acceso key="ingreso" />} />
              <Route path="registro" element={<Acceso key="registro" esRegistro />} />
              <Route element={<RutaProtegida />}>
                <Route path="citas" element={<MisCitas />} />
                <Route path="citas/:id" element={<DetalleCita />} />
                <Route path="citas/:id/editar" element={<Reservar />} />
              </Route>
              <Route element={<RutaProtegida soloAdmin />}>
                <Route path="admin" element={<Admin />} />
              </Route>
              <Route path="*" element={<NoEncontrada />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster position="bottom-center" theme="light" />
      </ProveedorSesion>
    </QueryClientProvider>
  )
}
