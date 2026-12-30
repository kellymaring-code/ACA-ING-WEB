import { Pagina } from '@/componentes/Pagina'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Agenda } from './Agenda'
import { GestionServicios } from './GestionServicios'

export function Admin() {
  return (
    <Pagina titulo="Administrar">
      <Tabs defaultValue="agenda">
        <TabsList className="mb-6 rounded-full">
          <TabsTrigger value="agenda" className="rounded-full">
            Agenda
          </TabsTrigger>
          <TabsTrigger value="servicios" className="rounded-full">
            Servicios
          </TabsTrigger>
        </TabsList>
        <TabsContent value="agenda" className="text-base">
          <Agenda />
        </TabsContent>
        <TabsContent value="servicios" className="text-base">
          <GestionServicios />
        </TabsContent>
      </Tabs>
    </Pagina>
  )
}
