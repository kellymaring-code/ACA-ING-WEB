/** Pone cada error de la API junto a su campo. Lo demás se muestra como error general. */
export function aplicarErrores(error, setError, campos) {
  const deCampo = Object.entries(error.detalles ?? {}).filter(([campo]) => campos.includes(campo))
  deCampo.forEach(([campo, mensajes], indice) =>
    setError(campo, { message: [mensajes].flat().join(' ') }, { shouldFocus: indice === 0 }),
  )
  if (deCampo.length === 0) setError('root', { message: error.message })
}
