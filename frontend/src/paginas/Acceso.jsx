import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router-dom'

import { Campo } from '@/componentes/Campo'
import { Flor } from '@/componentes/Flor'
import { useTitulo } from '@/componentes/Pagina'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { api } from '@/lib/api'
import { aplicarErrores } from '@/lib/formularios'
import { z } from '@/lib/validacion'
import { useSesion } from '@/sesion/contexto'

const correo = z.email('Escribe un correo válido, como ana@correo.com')

const ingreso = z.object({ correo, clave: z.string().min(1, 'Escribe tu contraseña') })
const registro = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre').max(80, 'Usa máximo 80 letras'),
  correo,
  clave: z.string().min(8, 'Usa al menos 8 caracteres'),
})

const TEXTOS = {
  ingreso: {
    pestana: 'Ingresar',
    titulo: 'Qué bueno verte',
    ayuda: 'Ingresa para reservar y ver tus citas.',
    boton: 'Ingresar',
    pregunta: '¿Primera vez aquí?',
    otra: 'Crea tu cuenta',
  },
  registro: {
    pestana: 'Crear cuenta',
    titulo: 'Crea tu cuenta',
    ayuda: 'La usarás para reservar y ver tus citas.',
    boton: 'Crear cuenta',
    pregunta: '¿Ya tienes cuenta?',
    otra: 'Ingresa',
  },
}

function CampoClave({ esNueva, error, registrar }) {
  const [visible, setVisible] = useState(false)
  const Icono = visible ? EyeOff : Eye
  return (
    <Campo etiqueta="Contraseña" ayuda={esNueva && 'Mínimo 8 caracteres.'} error={error}>
      {(control) => (
        <div className="relative">
          <Input
            {...control}
            {...registrar('clave')}
            type={visible ? 'text' : 'password'}
            autoComplete={esNueva ? 'new-password' : 'current-password'}
            className="pr-13"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-0.5 right-0.5"
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onClick={() => setVisible(!visible)}
          >
            <Icono strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </div>
      )}
    </Campo>
  )
}

export function Acceso({ esRegistro = false }) {
  const textos = esRegistro ? TEXTOS.registro : TEXTOS.ingreso
  useTitulo(textos.pestana)
  const { usuario, iniciar } = useSesion()
  const { state } = useLocation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(esRegistro ? registro : ingreso),
    defaultValues: { nombre: '', correo: '', clave: '' },
  })
  const enviar = useMutation({
    mutationFn: esRegistro ? api.registrar : api.ingresar,
    onSuccess: iniciar,
    onError: (error) => aplicarErrores(error, setError, ['nombre', 'correo', 'clave']),
  })

  if (usuario) {
    return (
      <Navigate
        to={state?.volverA ?? (usuario.rol === 'admin' ? '/admin' : '/')}
        state={state?.alVolver}
        replace
      />
    )
  }

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="text-4xl sm:text-5xl">{textos.titulo}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {state?.volverA?.startsWith('/reservar') ? 'Un paso más y tu cita queda lista.' : textos.ayuda}
        </p>
        <form noValidate onSubmit={handleSubmit((datos) => enviar.mutate(datos))} className="mt-8">
          <FieldGroup>
            {esRegistro && (
              <Campo etiqueta="Nombre" error={errors.nombre}>
                {(control) => <Input {...control} {...register('nombre')} autoComplete="name" />}
              </Campo>
            )}
            <Campo etiqueta="Correo" error={errors.correo}>
              {(control) => (
                <Input {...control} {...register('correo')} type="email" autoComplete="email" />
              )}
            </Campo>
            <CampoClave esNueva={esRegistro} error={errors.clave} registrar={register} />
            {errors.root && (
              <p role="alert" className="text-destructive">
                {errors.root.message}
              </p>
            )}
            <Button type="submit" size="lg" disabled={enviar.isPending}>
              {enviar.isPending ? 'Un momento…' : textos.boton}
            </Button>
          </FieldGroup>
        </form>
        <p className="mt-6 text-muted-foreground">
          {textos.pregunta}{' '}
          <Link
            to={esRegistro ? '/ingreso' : '/registro'}
            state={state}
            className="text-primary underline underline-offset-4"
          >
            {textos.otra}
          </Link>
        </p>
      </div>
      <div className="hidden overflow-hidden rounded-[10rem_2.5rem_2.5rem_2.5rem] bg-secondary p-16 lg:block">
        <Flor detallada className="mx-auto w-full max-w-sm text-petalo" />
      </div>
    </div>
  )
}
