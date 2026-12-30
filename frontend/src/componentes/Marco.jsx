import { CalendarHeart, CircleUser, Clock, LogOut, Menu, NotebookPen, Sparkles } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { negocio } from '@/lib/negocio'
import { cn } from '@/lib/utils'
import { useSesion } from '@/sesion/contexto'

import { BotonEnlace } from './BotonEnlace'
import { Flor } from './Flor'

const SERVICIOS = { a: '/servicios', texto: 'Servicios', Icono: Sparkles }
const MIS_CITAS = { a: '/citas', texto: 'Mis citas', Icono: CalendarHeart }
const PANEL = { a: '/admin', texto: 'Administrar', Icono: NotebookPen }

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${negocio.nombre}, ir al inicio`}>
      <Flor className="size-7 text-primary" />
      <span className="font-heading text-2xl">{negocio.nombre}</span>
    </Link>
  )
}

function Encabezado() {
  const { usuario, esAdmin, cerrar } = useSesion()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const navegar = useNavigate()
  const enlaces = [SERVICIOS, ...(esAdmin ? [PANEL] : usuario ? [MIS_CITAS] : [])]

  const salir = () => {
    setMenuAbierto(false)
    cerrar()
    navegar('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-2 md:flex">
          {enlaces.map(({ a, texto }) => (
            <NavLink
              key={a}
              to={a}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-4 py-2.5 transition-colors hover:text-primary',
                  isActive && 'text-primary underline decoration-1 underline-offset-8',
                )
              }
            >
              {texto}
            </NavLink>
          ))}
          {usuario ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" />}>
                <CircleUser aria-hidden="true" /> {usuario.nombre.split(' ')[0]}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuItem onClick={salir}>
                  <LogOut aria-hidden="true" /> Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <NavLink to="/ingreso" className="rounded-full px-4 py-2.5 hover:text-primary">
              Ingresar
            </NavLink>
          )}
          {!esAdmin && (
            <BotonEnlace to="/reservar" className="ml-2">
              Reservar
            </BotonEnlace>
          )}
        </nav>

        <Sheet open={menuAbierto} onOpenChange={setMenuAbierto}>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú" />}
          >
            <Menu className="size-6" aria-hidden="true" />
          </SheetTrigger>
          <SheetContent className="px-3">
            <SheetHeader>
              <SheetTitle>{usuario ? `Hola, ${usuario.nombre.split(' ')[0]}` : 'Menú'}</SheetTitle>
            </SheetHeader>
            <nav aria-label="Principal" className="flex flex-col gap-1 text-lg">
              {[...enlaces, ...(usuario ? [] : [{ a: '/ingreso', texto: 'Ingresar', Icono: CircleUser }])].map(
                ({ a, texto, Icono }) => (
                  <Link
                    key={a}
                    to={a}
                    onClick={() => setMenuAbierto(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-muted"
                  >
                    <Icono className="size-5 text-primary" strokeWidth={1.5} aria-hidden="true" /> {texto}
                  </Link>
                ),
              )}
              {usuario && (
                <button
                  type="button"
                  onClick={salir}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-left hover:bg-muted"
                >
                  <LogOut className="size-5 text-primary" strokeWidth={1.5} aria-hidden="true" /> Cerrar sesión
                </button>
              )}
              {!esAdmin && (
                <BotonEnlace to="/reservar" size="lg" className="mt-4" onClick={() => setMenuAbierto(false)}>
                  Reservar
                </BotonEnlace>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

export function Marco() {
  const { pathname } = useLocation()
  const contenido = useRef(null)
  const primera = useRef(true)

  // Al cambiar de página, el foco y el scroll vuelven arriba, también para lectores de pantalla
  useEffect(() => {
    if (primera.current) {
      primera.current = false
      return
    }
    window.scrollTo(0, 0)
    contenido.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:text-primary-foreground"
      >
        Ir al contenido
      </a>
      <Encabezado />
      <main id="contenido" ref={contenido} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="mt-10 border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-muted-foreground sm:px-8">
          <span>
            {negocio.nombre}, {negocio.descripcion.toLowerCase()}
          </span>
          <span className="flex items-center gap-2">
            <Clock className="size-4" aria-hidden="true" /> {negocio.horario}
          </span>
        </div>
      </footer>
    </div>
  )
}
