import { ArrowLeftRight, Landmark, LayoutDashboard, MessageCircle, UsersRound } from 'lucide-react'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from '@/components/ui/sidebar'

export type Page = 'overview' | 'beneficiaries' | 'transfers' | 'assistant'

const items = [
  { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: 'beneficiaries', label: 'Bénéficiaires', icon: UsersRound },
  { id: 'transfers', label: 'Virements', icon: ArrowLeftRight },
  { id: 'assistant', label: 'Assistant', icon: MessageCircle },
] as const

export function AppSidebar({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu><SidebarMenuItem>
          <SidebarMenuButton size="lg" onClick={() => onNavigate('overview')} tooltip="Accueil">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"><Landmark className="size-4" /></span>
            <span className="flex flex-col"><span className="font-semibold">Espace bancaire</span><span className="text-xs text-muted-foreground">Gestion des opérations</span></span>
          </SidebarMenuButton>
        </SidebarMenuItem></SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{items.map(({ id, label, icon: Icon }) => (
              <SidebarMenuItem key={id}>
                <SidebarMenuButton isActive={page === id} tooltip={label} onClick={() => onNavigate(id)}>
                  <Icon /><span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter><p className="px-2 py-1 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">Services bancaires</p></SidebarFooter>
    </Sidebar>
  )
}
