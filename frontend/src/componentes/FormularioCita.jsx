import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { es } from 'date-fns/locale'
import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api'
import { claveDia, diaLargo, duracion, fechaATexto, hora, precio, textoAFecha } from '@/lib/formato'
import { useSesion } from '@/sesion/contexto'

import { Campo } from './Campo'
import { ElegirHora } from './ElegirHora'
import { ElegirServicio } from './ElegirServicio'

const DOMINGO = 0

const limpiar = (seleccion) =>
  Object.fromEntries(Object.entries(seleccion).filter(([, valor]) => valor))

function seleccionInicial(parametros, cita) {
  if (cita && parametros.size === 0) {
    return { servicio: cita.servicio, fecha: claveDia(cita.inicio), hora: cita.inicio }
  }
  return {
    servicio: parametros.get('servicio'),
    fecha: parametros.get('fecha'),
    hora: parametros.get('hora'),
  }
}

function Paso({ titulo, error, children }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 font-heading text-2xl">{titulo}</legend>
      {error && (
        <p role="alert" className="mb-3 text-destructive">
          {error}
        </p>
      )}
      {children}
    </fieldset>
  )
}

/** Horarios libres del día. Al editar se suma el que la cita ya tiene, que es suyo. */
function useHorarios(servicio, fecha, cita) {
  const consulta = useQuery({
    queryKey: ['disponibilidad', servicio?.id, fecha],
    queryFn: () => api.disponibilidad(servicio.id, fecha),
    enabled: !!servicio && !!fecha,
    staleTime: 0,
  })
  const horarios = [...(consulta.data?.horarios ?? [])]
  const esElMismoDia = cita && servicio?.id === cita.servicio && fecha === claveDia(cita.inicio)
  if (esElMismoDia && consulta.data && !horarios.includes(cita.inicio)) {
    horarios.push(cita.inicio)
    horarios.sort()
  }
  return { consulta, horarios }
}

export function FormularioCita({ servicios, cita }) {
  const [parametros, setParametros] = useSearchParams()
  const [seleccion, setSeleccion] = useState(() => seleccionInicial(parametros, cita))
  const { usuario } = useSesion()
  const { pathname, state } = useLocation()
  const navegar = useNavigate()
  const cache = useQueryClient()
  const [notas, setNotas] = useState(state?.notas ?? cita?.notas ?? '')
  const [errores, setErrores] = useState({})

  const { fecha } = seleccion
  const servicio = servicios.find(({ id }) => id === Number(seleccion.servicio))
  const { consulta, horarios } = useHorarios(servicio, fecha, cita)
  const inicio = horarios.includes(seleccion.hora) ? seleccion.hora : null

  const elegir = (cambios) => {
    setErrores({})
    const nueva = { ...seleccion, ...cambios }
    setSeleccion(nueva)
    // También queda en la dirección, para no perderla al recargar ni al ir a iniciar sesión
    setParametros(limpiar(nueva), { replace: true })
  }

  const guardar = useMutation({
    mutationFn: cita ? api.editarCita : api.crearCita,
    onSuccess: (guardada) => {
      cache.invalidateQueries({ queryKey: ['citas'] })
      cache.invalidateQueries({ queryKey: ['disponibilidad'] })
      toast.success(cita ? 'Cambiamos tu cita' : 'Tu cita quedó reservada')
      navegar(`/citas/${guardada.id}`, { replace: true })
    },
    onError: (error) => {
      // 409: otra persona tomó el horario mientras tanto
      if (error.estado === 409) consulta.refetch()
      // El 401 ya lo avisa la sesión
      if (error.estado !== 401) toast.error([error.detalles.inicio ?? error.message].flat()[0])
    },
  })

  const enviar = (evento) => {
    evento.preventDefault()
    const faltante = !servicio
      ? { servicio: 'Elige un servicio para continuar.' }
      : !fecha
        ? { fecha: 'Elige un día en el calendario.' }
        : !inicio
          ? { hora: 'Elige una hora.' }
          : {}
    setErrores(faltante)
    if (Object.keys(faltante).length > 0) return
    if (!usuario) {
      navegar('/ingreso', {
        state: { volverA: `${pathname}?${new URLSearchParams(limpiar(seleccion))}`, alVolver: { notas } },
      })
      return
    }
    guardar.mutate({ id: cita?.id, servicio: servicio.id, inicio, notas: notas.trim() })
  }

  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)

  return (
    <form
      noValidate
      onSubmit={enviar}
      className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="space-y-12">
        <Paso titulo="¿Qué te quieres hacer?" error={errores.servicio}>
          <ElegirServicio
            servicios={servicios}
            elegido={servicio}
            alElegir={(id) => elegir({ servicio: id, hora: null })}
          />
        </Paso>

        {servicio && (
          <Paso titulo="¿Qué día?" error={errores.fecha}>
            <Calendar
              mode="single"
              locale={es}
              selected={fecha ? textoAFecha(fecha) : undefined}
              defaultMonth={fecha ? textoAFecha(fecha) : undefined}
              onSelect={(dia) => dia && elegir({ fecha: fechaATexto(dia), hora: null })}
              startMonth={hoy}
              disabled={[{ before: hoy }, { dayOfWeek: [DOMINGO] }]}
              showOutsideDays={false}
            />
            <p className="mt-3 text-muted-foreground">Los domingos descansamos.</p>
          </Paso>
        )}

        {servicio && fecha && (
          <Paso titulo="¿A qué hora?" error={errores.hora}>
            <ElegirHora
              consulta={consulta}
              horarios={horarios}
              valor={inicio}
              alElegir={(elegida) => elegir({ hora: elegida })}
            />
          </Paso>
        )}

        {inicio && (
          <Campo
            etiqueta="¿Algo que debamos saber? (opcional)"
            ayuda="Por ejemplo, una alergia o el color que quieres."
          >
            {(control) => (
              <Textarea
                {...control}
                maxLength={300}
                value={notas}
                onChange={(evento) => setNotas(evento.target.value)}
              />
            )}
          </Campo>
        )}
      </div>

      <aside
        aria-label="Resumen de la cita"
        className="rounded-[2rem_2rem_2rem_5rem] bg-secondary p-7 lg:sticky lg:top-24"
      >
        <h2 className="text-2xl">Tu cita</h2>
        <div aria-live="polite" className="mt-4 min-h-24 space-y-1">
          {servicio ? (
            <>
              <p className="text-lg">{servicio.nombre}</p>
              <p>
                {duracion(servicio.duracion_min)}, {precio(servicio.precio)}
              </p>
              {inicio && (
                <p className="pt-2 text-lg first-letter:uppercase">
                  {diaLargo(inicio)}, {hora(inicio)}
                </p>
              )}
            </>
          ) : (
            <p>Aquí verás el resumen mientras eliges.</p>
          )}
        </div>
        <Button type="submit" size="lg" className="mt-6 w-full" disabled={guardar.isPending}>
          {guardar.isPending ? 'Guardando…' : cita ? 'Guardar cambios' : 'Reservar'}
        </Button>
        {cita?.estado === 'confirmada' && (
          <p className="mt-4 text-sm">Si cambias la cita, la confirmaremos de nuevo.</p>
        )}
      </aside>
    </form>
  )
}
