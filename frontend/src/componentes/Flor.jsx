import { cn } from '@/lib/utils'

const PETALO = 'M0 0C-14-22-46-52-36-82-30-99-9-99 0-87 9-99 30-99 36-82 46-52 14-22 0 0Z'
const NERVADURAS = [
  'M0-14V-78',
  'M-1.5-16C-4-38-10-58-12-82',
  'M1.5-16C4-38 10-58 12-82',
  'M-3-18C-8-38-20-54-24-76',
  'M3-18C8-38 20-54 24-76',
]

/** Flor de malva: el símbolo del salón. Es decorativa, los lectores de pantalla la omiten. */
export function Flor({ className, detallada = false, seAbre = false }) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      className={cn('overflow-visible', seAbre && 'flor-que-abre', className)}
    >
      {[0, 1, 2, 3, 4].map((indice) => (
        <g
          key={indice}
          className="petalo"
          style={{ '--giro': `${indice * 72}deg`, '--espera': `${indice * 90}ms` }}
        >
          <path d={PETALO} fill="currentColor" fillOpacity={detallada ? 0.75 : 1} />
          {detallada &&
            NERVADURAS.map((linea) => (
              <path
                key={linea}
                d={linea}
                fill="none"
                stroke="var(--nervadura)"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            ))}
        </g>
      ))}
      <circle r={detallada ? 6 : 13} fill={detallada ? 'var(--primary)' : 'var(--background)'} />
    </svg>
  )
}
