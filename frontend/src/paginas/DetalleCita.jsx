import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CalendarX, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { BotonEnlace } from '@/componentes/BotonEnlace'
import { Confirmar } from '@/componentes/Confirmar'
import { EstadoCita } from '@/componentes/EstadoCita'
import { Cargando, Fallo } from '@/componentes/Estados'
import { useTitulo } from '@/componentes/Pagina'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { estaAbierta } from '@/lib/citas'
import { diaLargo, duracion, hora, precio } from '@/lib/formato'
import { useSesion } from '@/sesion/contexto'

const MENSAJES = {
  pendiente: 'Recibimos tu reserva. Te la confirmaremos pronto.',
  confirmada: 'Todo listo. Te esperamos.',
  completada: 'Gracias por venir.',
  cancelada: 'Esta cita fue cancelada.',
}

function Dato({ nombre, ancho, children }) {
  return (
    <div className={ancho ? 'col-span-2' : undefined}>
      <dt className="text-muted-foreground">{nombre}</dt>
      <dd className="text-lg break-words whitespace-pre-line">{children}</dd>
    </div>
  )
}

export function DetalleCita() {
  const { id } = useParams()
  const { esAdmin } = useSesion()
  const volver = esAdmin ? '/admin' : '/citas'
  const navegar = useNavigate()
  const cache = useQueryClient()
  const [dialogo, setDialogo] = useState(null)
  const cerrar = () => setDialogo(null)
  const { data: cita, isPending, error, refetch } = useQuery({
    queryKey: ['citas', id],
    queryFn: () => api.cita(id),
  })
  useTitulo(cita?.servicio_detalle.nombre ?? 'Cita')

  const alFallar = (fallo) => {
    cerrar()
    toast.error(fallo.message)
  }
  const cancelar = useMutation({
    mutationFn: () => api.cambiarEstado({ id, estado: 'cancelada' }),
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['citas'] })
      cerrar()
      toast.success('Cancelamos la cita')
    },
    onError: alFallar,
  })
  const eliminar = useMutation({
    mutationFn: () => api.eliminarCita(id),
    onSuccess: () => {
      navegar(volver, { replace: true })
      cache.invalidateQueries({ queryKey: ['citas'], exact: true })
      toast.success('Eliminamos la cita del historial')
    },
    onError: alFallar,
  })
  const noExiste = error?.estado === 404

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <Link to={volver} className="mb-6 inline-flex items-center gap-2 py-2 text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> {esAdmin ? 'Agenda' : 'Mis citas'}
      </Link>
      {isPending && <Cargando filas={2} />}
      {error && (
        <Fallo
          error={noExiste ? { message: 'No encontramos esa cita.' } : error}
          reintentar={noExiste ? undefined : refetch}
        />
      )}
      {cita && (
        <article className="grid gap-10 md:grid-cols-2">
          <div className="flex flex-col items-start rounded-[2.5rem_2.5rem_2.5rem_5rem] bg-secondary p-8 pb-10 sm:rounded-bl-[8rem] sm:p-12">
            <EstadoCita estado={cita.estado} />
            <p className="mt-10 font-heading text-5xl lg:text-6xl">{hora(cita.inicio)}</p>
            <p className="mt-3 text-xl first-letter:uppercase">{diaLargo(cita.inicio)}</p>
          </div>
          <div>
            <h1 className="text-4xl">{cita.servicio_detalle.nombre}</h1>
            {!esAdmin && <p className="mt-3 text-lg text-muted-foreground">{MENSAJES[cita.estado]}</p>}
            <dl className="mt-8 grid grid-cols-2 gap-6">
              <Dato nombre="Duración">{duracion(cita.servicio_detalle.duracion_min)}</Dato>
              <Dato nombre="Precio">{precio(cita.servicio_detalle.precio)}</Dato>
              {esAdmin && (
                <Dato nombre="Cliente" ancho>
                  {cita.cliente.nombre}
                  <span className="block text-base text-muted-foreground">{cita.cliente.correo}</span>
                </Dato>
              )}
              {cita.notas && (
                <Dato nombre="Notas" ancho>
                  {cita.notas}
                </Dato>
              )}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              {estaAbierta(cita) ? (
                <>
                  <BotonEnlace to={`/citas/${cita.id}/editar`}>
                    <Pencil aria-hidden="true" /> Cambiar
                  </BotonEnlace>
                  <Button variant="outline" onClick={() => setDialogo('cancelar')}>
                    <CalendarX aria-hidden="true" /> Cancelar cita
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setDialogo('eliminar')}>
                  <Trash2 aria-hidden="true" /> Eliminar del historial
                </Button>
              )}
            </div>
          </div>
          <Confirmar
            abierto={dialogo === 'cancelar'}
            alCerrar={cerrar}
            titulo="¿Cancelar esta cita?"
            detalle="El horario quedará libre para otra persona."
            accion="Sí, cancelar"
            alConfirmar={() => cancelar.mutate()}
            ocupado={cancelar.isPending}
          />
          <Confirmar
            abierto={dialogo === 'eliminar'}
            alCerrar={cerrar}
            titulo="¿Eliminar del historial?"
            detalle="No podrás recuperarla."
            accion="Sí, eliminar"
            alConfirmar={() => eliminar.mutate()}
            ocupado={eliminar.isPending}
          />
        </article>
      )}
    </div>
  )
}
