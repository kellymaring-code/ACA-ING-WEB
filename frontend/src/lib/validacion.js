import { z } from 'zod'

// La política de seguridad del sitio publicado no permite generar código, y Zod lo intenta por defecto
z.config({ jitless: true })

export { z }
