export const estaAbierta = ({ estado }) => ['pendiente', 'confirmada'].includes(estado)

export const esActiva = (cita) => estaAbierta(cita) && new Date(cita.fin) > new Date()
