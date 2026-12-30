import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useState } from 'react'

import { CartaServicios } from '@/componentes/CartaServicios'
import { Cargando, Fallo, Vacio } from '@/componentes/Estados'
import { Pagina } from '@/componentes/Pagina'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api } from '@/lib/api'

const sinTildes = (texto) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export function Servicios() {
  const [busqueda, setBusqueda] = useState('')
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['servicios'],
    queryFn: api.servicios,
  })
  const visibles = data?.filter(
    ({ activo, nombre, descripcion }) =>
      activo && sinTildes(`${nombre} ${descripcion}`).includes(sinTildes(busqueda.trim())),
  )

  return (
    <Pagina titulo="Servicios" ayuda="Toca uno para ver los horarios libres.">
      <div className="relative mb-4 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <Input
          type="search"
          aria-label="Buscar un servicio"
          placeholder="Buscar, por ejemplo manicure"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          className="pl-12"
        />
      </div>
      {isPending && <Cargando />}
      {isError && <Fallo error={error} reintentar={refetch} />}
      {visibles?.length > 0 && <CartaServicios servicios={visibles} />}
      {visibles?.length === 0 && (
        <Vacio
          titulo={busqueda ? 'No encontramos ese servicio' : 'Pronto habrá servicios'}
          accion={
            busqueda && (
              <Button variant="outline" onClick={() => setBusqueda('')}>
                Ver todos
              </Button>
            )
          }
        >
          {busqueda && 'Prueba con otra palabra.'}
        </Vacio>
      )}
    </Pagina>
  )
}
