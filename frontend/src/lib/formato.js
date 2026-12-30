// Las citas se muestran siempre en la hora del salón, sin importar dónde esté quien las mira
const ZONA = 'America/Bogota'

const formateador = (opciones) => {
  const formato = new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, ...opciones })
  return (instante) => formato.format(new Date(instante))
}

const formatoHora = formateador({ hour: 'numeric', minute: '2-digit' })
// Con espacios duros para que "a. m." no se parta en dos renglones
export const hora = (instante) => formatoHora(instante).replace(/\s/g, '\u00a0')
export const numeroDia = formateador({ day: 'numeric' })
export const mesCorto = formateador({ month: 'short' })
export const diaLargo = formateador({ weekday: 'long', day: 'numeric', month: 'long' })
// en-CA escribe la fecha como AAAA-MM-DD, el formato que espera la API
export const claveDia = (instante) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date(instante))
export const horaDelDia = (instante) =>
  Number(new Intl.DateTimeFormat('en-US', { timeZone: ZONA, hour: 'numeric', hourCycle: 'h23' }).format(new Date(instante)))

const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})
export const precio = (valor) => pesos.format(valor)

export function duracion(minutos) {
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return [horas && `${horas} h`, resto && `${resto} min`].filter(Boolean).join(' ')
}

// El calendario trabaja con fechas locales; estas dos funciones las pasan a texto y de vuelta
export const fechaATexto = (fecha) =>
  [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
    .map((parte) => String(parte).padStart(2, '0'))
    .join('-')

export const textoAFecha = (texto) => {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}
