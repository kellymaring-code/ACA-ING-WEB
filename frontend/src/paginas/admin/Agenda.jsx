import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { EstadoCita, NOMBRES_ESTADO } from '@/componentes/EstadoCita'
import { Cargando, Fallo, Vacio } from '@/componentes/Estados'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import { claveDia, diaLargo, hora } from '@/lib/formato'

const FILTROS = { activas: 'Por atender', ...NOMBRES_ESTADO }

const cumple = (cita, filtro) =>
  filtro === 'activas'
    ? ['pendiente', 'confirmada'].includes(cita.estado)
    : cita.estado === filtro

function Fila({ cita, cambiar }) {
  const siguiente =
    cita.estado === 'pendiente'
      ? { estado: 'confirmada', texto: 'Confirmar', Icono: Check }
      : cita.estado === 'confirmada' && new Date(cita.inicio) < new Date()
        ? { estado: 'completada', texto: 'Completar', Icono: CheckCheck }
        : null

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
      <span className="w-24 shrink-0 text-lg tabular-nums">{hora(cita.inicio)}</span>
      <Link to={`/citas/${cita.id}`} className="group min-w-48 flex-1">
        <span className="block text-lg group-hover:text-primary group-hover:underline">
          {cita.servicio_detalle.nombre}
        </span>
        <span className="block text-muted-foreground">{cita.cliente.nombre}</span>
      </Link>
      <span className="flex items-center gap-3">
        {/* La cita pendiente ya se reconoce por su botón de confirmar */}
        {cita.estado !== 'pendiente' && <EstadoCita estado={cita.estado} />}
        {siguiente && (
          <Button
            size="sm"
            variant="outline"
            className="h-11"
            disabled={cambiar.isPending}
            aria-label={`${siguiente.texto} cita de ${cita.cliente.nombre}, ${hora(cita.inicio)}`}
            onClick={() => cambiar.mutate({ id: cita.id, estado: siguiente.estado })}
          >
            <siguiente.Icono aria-hidden="true" /> {siguiente.texto}
          </Button>
        )}
      </span>
    </li>
  )
}

export function Agenda() {
  const [filtro, setFiltro] = useState('activas')
  const cache = useQueryClient()
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['citas'],
    queryFn: () => api.citas(),
  })
  const cambiar = useMutation({
    mutationFn: api.cambiarEstado,
    onSuccess: (cita) => {
      cache.invalidateQueries({ queryKey: ['citas'] })
      toast.success(cita.estado === 'confirmada' ? 'Cita confirmada' : 'Cita completada')
    },
    onError: (fallo) => toast.error(fallo.message),
  })

  if (isPending) return <Cargando />
  if (isError) return <Fallo error={error} reintentar={refetch} />

  const porDia = Map.groupBy(
    data.filter((cita) => cumple(cita, filtro)),
    (cita) => claveDia(cita.inicio),
  )

  return (
    <>
      <Select items={FILTROS} value={filtro} onValueChange={setFiltro}>
        <SelectTrigger aria-label="Mostrar citas" className="min-w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(FILTROS).map(([valor, texto]) => (
            <SelectItem key={valor} value={valor}>
              {texto}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {porDia.size === 0 && <Vacio titulo="No hay citas aquí">Cambia el filtro para ver otras.</Vacio>}
      {[...porDia].map(([dia, citas]) => (
        <section key={dia} className="mt-10">
          <h2 className="border-b pb-3 text-2xl first-letter:uppercase">{diaLargo(citas[0].inicio)}</h2>
          <ul className="divide-y">
            {citas.map((cita) => (
              <Fila key={cita.id} cita={cita} cambiar={cambiar} />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
