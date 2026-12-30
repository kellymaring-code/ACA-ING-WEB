import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { BotonEnlace } from '@/componentes/BotonEnlace'
import { CartaServicios } from '@/componentes/CartaServicios'
import { Cargando, Fallo } from '@/componentes/Estados'
import { FilaCita } from '@/componentes/FilaCita'
import { Flor } from '@/componentes/Flor'
import { useTitulo } from '@/componentes/Pagina'
import { api } from '@/lib/api'
import { esActiva } from '@/lib/citas'
import { useSesion } from '@/sesion/contexto'

function ProximaCita() {
  const { data: citas } = useQuery({ queryKey: ['citas'], queryFn: () => api.citas() })
  const proxima = citas?.find(esActiva)
  if (!proxima) return null
  return (
    <section aria-labelledby="proxima" className="mx-auto max-w-5xl px-5 pt-14 sm:px-8">
      <h2 id="proxima" className="mb-2 text-2xl">
        Tu próxima cita
      </h2>
      <FilaCita cita={proxima} />
    </section>
  )
}

export function Inicio() {
  useTitulo()
  const { usuario, esAdmin } = useSesion()
  const servicios = useQuery({ queryKey: ['servicios'], queryFn: api.servicios })
  const destacados = servicios.data?.filter((servicio) => servicio.activo).slice(0, 3)

  return (
    <>
      <section className="mx-auto max-w-6xl sm:px-8">
        <div className="relative overflow-hidden bg-secondary px-5 pt-14 pb-64 sm:rounded-[2.5rem_2.5rem_2.5rem_10rem] sm:px-14 sm:py-24 lg:py-32">
          <Flor
            detallada
            seAbre
            className="absolute -right-20 -bottom-28 w-96 text-petalo sm:-right-24 sm:-bottom-24 sm:w-[26rem] lg:-top-8 lg:-right-10 lg:bottom-auto lg:w-[38rem]"
          />
          <div className="relative max-w-md lg:max-w-lg">
            <h1 className="text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">Un rato para ti</h1>
            <p className="mt-5 max-w-sm text-lg">
              Elige el servicio, el día y la hora. Te esperamos en el salón.
            </p>
            <BotonEnlace to={esAdmin ? '/admin' : '/reservar'} size="lg" className="mt-8">
              {esAdmin ? 'Ver la agenda' : 'Reservar una cita'}
            </BotonEnlace>
          </div>
        </div>
      </section>

      {usuario && !esAdmin && <ProximaCita />}

      <section aria-labelledby="servicios" className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="servicios" className="text-3xl sm:text-4xl">
            Servicios
          </h2>
          <Link to="/servicios" className="flex items-center gap-2 py-2 text-primary hover:underline">
            Ver todos <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {servicios.isPending && <Cargando filas={3} />}
        {servicios.isError && <Fallo error={servicios.error} reintentar={servicios.refetch} />}
        {destacados && <CartaServicios servicios={destacados} />}
      </section>
    </>
  )
}
