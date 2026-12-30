import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Confirmar } from '@/componentes/Confirmar'
import { Cargando, Fallo, Vacio } from '@/componentes/Estados'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'
import { duracion, precio } from '@/lib/formato'

import { FormularioServicio } from './FormularioServicio'

export function GestionServicios() {
  const cache = useQueryClient()
  const [edicion, setEdicion] = useState({ abierta: false, servicio: null })
  const [porEliminar, setPorEliminar] = useState(null)
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['servicios'],
    queryFn: api.servicios,
  })
  const eliminar = useMutation({
    mutationFn: api.eliminarServicio,
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['servicios'] })
      toast.success('Servicio eliminado')
    },
    onError: (fallo) =>
      toast.error(
        fallo.estado === 409
          ? 'Este servicio tiene citas. Edítalo y apaga "Se puede reservar" para ocultarlo.'
          : fallo.message,
      ),
    onSettled: () => setPorEliminar(null),
  })
  const cerrar = () => setEdicion((actual) => ({ ...actual, abierta: false }))

  if (isPending) return <Cargando />
  if (isError) return <Fallo error={error} reintentar={refetch} />

  return (
    <>
      <Button onClick={() => setEdicion({ abierta: true, servicio: null })}>
        <Plus aria-hidden="true" /> Agregar servicio
      </Button>
      {data.length === 0 ? (
        <Vacio titulo="Aún no hay servicios">Agrega el primero para empezar a recibir citas.</Vacio>
      ) : (
        <Table className="mt-6 text-base">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-0 text-muted-foreground">Servicio</TableHead>
              <TableHead className="hidden text-muted-foreground sm:table-cell">Duración</TableHead>
              <TableHead className="hidden text-right text-muted-foreground sm:table-cell">Precio</TableHead>
              <TableHead>
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((servicio) => (
              <TableRow key={servicio.id} className="hover:bg-transparent">
                <TableCell className="py-3 pl-0 whitespace-normal">
                  <span className="block text-lg">{servicio.nombre}</span>
                  <span className="block text-muted-foreground sm:hidden">
                    {duracion(servicio.duracion_min)}, {precio(servicio.precio)}
                  </span>
                  {!servicio.activo && <span className="block text-muted-foreground">Oculto</span>}
                </TableCell>
                <TableCell className="hidden sm:table-cell">{duracion(servicio.duracion_min)}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">
                  {precio(servicio.precio)}
                </TableCell>
                <TableCell className="pr-0 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${servicio.nombre}`}
                    onClick={() => setEdicion({ abierta: true, servicio })}
                  >
                    <Pencil strokeWidth={1.5} aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar ${servicio.nombre}`}
                    onClick={() => setPorEliminar(servicio)}
                  >
                    <Trash2 strokeWidth={1.5} aria-hidden="true" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={edicion.abierta} onOpenChange={(abierta) => !abierta && cerrar()}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl p-7 text-base sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{edicion.servicio ? 'Editar servicio' : 'Agregar servicio'}</DialogTitle>
          </DialogHeader>
          <FormularioServicio
            key={edicion.servicio?.id ?? 'nuevo'}
            servicio={edicion.servicio}
            alTerminar={cerrar}
          />
        </DialogContent>
      </Dialog>
      <Confirmar
        abierto={!!porEliminar}
        alCerrar={() => setPorEliminar(null)}
        titulo={`¿Eliminar ${porEliminar?.nombre ?? ''}?`}
        detalle="Desaparecerá de la carta de servicios."
        accion="Sí, eliminar"
        alConfirmar={() => eliminar.mutate(porEliminar.id)}
        ocupado={eliminar.isPending}
      />
    </>
  )
}
