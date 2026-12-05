import type { CSSProperties } from "react"
import { Outlet } from "react-router-dom"
import Header from "@/shared/layout/Header/Header"
import Sidebar from "@/shared/layout/Sidebar/Sidebar"
import { SidebarInset, SidebarProvider } from "@/shared/components/ui/sidebar"
import { TooltipProvider } from "@/shared/components/ui/tooltip"

const sidebarStyle = {
  "--sidebar-width": "16rem"
} as CSSProperties

export default function AppLayout() {
  return (
    <TooltipProvider>
      {/* <SidebarProvider style={sidebarStyle} className='bg-background text-left text-foreground'>
        <Sidebar />
        <SidebarInset className='h-svh min-h-0 overflow-hidden bg-background'>
          <Header /> */}
          <main className='min-h-0 flex-1 overflow-auto px-4'>
            <Outlet />
          </main>
        {/* </SidebarInset> */}
      {/* </SidebarProvider> */}
    </TooltipProvider>
  )
}
