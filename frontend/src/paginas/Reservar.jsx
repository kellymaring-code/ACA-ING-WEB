import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'

import { Cargando, Fallo, Vacio } from '@/componentes/Estados'
import { FormularioCita } from '@/componentes/FormularioCita'
import { Pagina } from '@/componentes/Pagina'
import { api } from '@/lib/api'

export function Reservar() {
  const { id } = useParams()
  const servicios = useQuery({ queryKey: ['servicios'], queryFn: api.servicios })
  const cita = useQuery({ queryKey: ['citas', id], queryFn: () => api.cita(id), enabled: !!id })

  const activos = servicios.data?.filter((servicio) => servicio.activo)
  const error = servicios.error ?? cita.error
  const cargando = servicios.isPending || (id && cita.isPending)

  return (
    <Pagina titulo={id ? 'Cambiar cita' : 'Reservar una cita'}>
      {error ? (
        <Fallo error={error} reintentar={servicios.isError ? servicios.refetch : cita.refetch} />
      ) : cargando ? (
        <Cargando />
      ) : activos.length === 0 ? (
        <Vacio titulo="Pronto habrá servicios">Vuelve en unos días para reservar.</Vacio>
      ) : (
        <FormularioCita key={id} servicios={activos} cita={cita.data} />
      )}
    </Pagina>
  )
}
