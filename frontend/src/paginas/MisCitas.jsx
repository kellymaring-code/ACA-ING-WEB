import { useQuery } from '@tanstack/react-query'

import { BotonEnlace } from '@/componentes/BotonEnlace'
import { Cargando, Fallo, Vacio } from '@/componentes/Estados'
import { FilaCita } from '@/componentes/FilaCita'
import { Pagina } from '@/componentes/Pagina'
import { api } from '@/lib/api'
import { esActiva } from '@/lib/citas'

function Lista({ titulo, citas }) {
  if (citas.length === 0) return null
  return (
    <section className="mb-12">
      <h2 className="mb-2 text-2xl">{titulo}</h2>
      <ul className="divide-y">
        {citas.map((cita) => (
          <li key={cita.id}>
            <FilaCita cita={cita} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function MisCitas() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['citas'],
    queryFn: () => api.citas(),
  })

  return (
    <Pagina titulo="Mis citas">
      {isPending && <Cargando filas={3} />}
      {isError && <Fallo error={error} reintentar={refetch} />}
      {data?.length === 0 && (
        <Vacio
          titulo="Aún no tienes citas"
          accion={<BotonEnlace to="/reservar">Reservar la primera</BotonEnlace>}
        >
          Cuando reserves, podrás verla, cambiarla o cancelarla aquí.
        </Vacio>
      )}
      {data?.length > 0 && (
        <>
          <Lista titulo="Próximas" citas={data.filter(esActiva)} />
          <Lista titulo="Anteriores" citas={data.filter((cita) => !esActiva(cita)).reverse()} />
        </>
      )}
    </Pagina>
  )
}
