import { BotonEnlace } from '@/componentes/BotonEnlace'
import { Vacio } from '@/componentes/Estados'
import { useTitulo } from '@/componentes/Pagina'

export function NoEncontrada() {
  useTitulo('Página no encontrada')
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <Vacio titulo="Esta página no existe" accion={<BotonEnlace to="/">Ir al inicio</BotonEnlace>}>
        Puede que el enlace esté incompleto.
      </Vacio>
    </div>
  )
}
