import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Campo } from '@/componentes/Campo'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api'
import { aplicarErrores } from '@/lib/formularios'
import { z } from '@/lib/validacion'

const numero = (mensaje) => z.number({ error: mensaje }).int(mensaje)

const esquema = z.object({
  nombre: z.string().trim().min(3, 'Usa al menos 3 letras').max(80, 'Usa máximo 80 letras'),
  descripcion: z
    .string()
    .trim()
    .min(10, 'Cuéntalo en al menos 10 letras')
    .max(500, 'Usa máximo 500 letras'),
  duracion_min: numero('Escribe los minutos').min(15, 'Mínimo 15 minutos').max(240, 'Máximo 240 minutos'),
  precio: numero('Escribe el precio').min(0, 'No puede ser negativo').max(10_000_000, 'Es demasiado alto'),
  activo: z.boolean(),
})

const NUEVO = { nombre: '', descripcion: '', duracion_min: 60, precio: '', activo: true }

export function FormularioServicio({ servicio, alTerminar }) {
  const cache = useQueryClient()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(esquema), defaultValues: servicio ?? NUEVO })

  const guardar = useMutation({
    mutationFn: servicio ? api.editarServicio : api.crearServicio,
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['servicios'] })
      toast.success(servicio ? 'Guardamos los cambios' : 'Servicio agregado')
      alTerminar()
    },
    onError: (error) => aplicarErrores(error, setError, Object.keys(NUEVO)),
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((datos) => guardar.mutate({ ...(servicio && { id: servicio.id }), ...datos }))}
    >
      <FieldGroup>
        <Campo etiqueta="Nombre" error={errors.nombre}>
          {(accesible) => <Input {...accesible} {...register('nombre')} />}
        </Campo>
        <Campo etiqueta="Descripción" ayuda="Qué incluye, en una frase." error={errors.descripcion}>
          {(accesible) => <Textarea {...accesible} {...register('descripcion')} />}
        </Campo>
        <div className="grid grid-cols-2 gap-4">
          <Campo etiqueta="Minutos" error={errors.duracion_min}>
            {(accesible) => (
              <Input
                {...accesible}
                {...register('duracion_min', { valueAsNumber: true })}
                type="number"
                inputMode="numeric"
                step={5}
              />
            )}
          </Campo>
          <Campo etiqueta="Precio en pesos" error={errors.precio}>
            {(accesible) => (
              <Input
                {...accesible}
                {...register('precio', { valueAsNumber: true })}
                type="number"
                inputMode="numeric"
                step={1000}
              />
            )}
          </Campo>
        </div>
        <Controller
          name="activo"
          control={control}
          render={({ field }) => (
            <label className="flex items-center justify-between gap-4 py-1">
              <span>
                <span className="block text-base">Se puede reservar</span>
                <span className="block text-muted-foreground">Apágalo para ocultarlo a los clientes.</span>
              </span>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </label>
          )}
        />
        {errors.root && (
          <p role="alert" className="text-destructive">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="lg" disabled={guardar.isPending}>
          {guardar.isPending ? 'Guardando…' : 'Guardar'}
        </Button>
      </FieldGroup>
    </form>
  )
}
