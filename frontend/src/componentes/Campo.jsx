import { useId } from 'react'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'

/** Une etiqueta, control, ayuda y error para que los lectores de pantalla los anuncien juntos. */
export function Campo({ etiqueta, ayuda, error, children }) {
  const id = useId()
  const descripcion = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id} className="text-base text-foreground">
        {etiqueta}
      </FieldLabel>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': descripcion })}
      {error ? (
        <FieldError id={descripcion}>{error.message}</FieldError>
      ) : (
        ayuda && <FieldDescription id={descripcion}>{ayuda}</FieldDescription>
      )}
    </Field>
  )
}
