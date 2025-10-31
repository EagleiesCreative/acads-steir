import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default function AcademicsDatabasePage() {
  return (
    <SidebarProvider style={{
      "--sidebar-width": "calc(var(--spacing) * 72)",
      "--header-height": "calc(var(--spacing) * 12)",
    } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <div className="p-8">
          <h1 className="text-2xl font-bold mb-4">Campus Information</h1>
          <p className="text-muted-foreground mb-8">This is the Campus Information subpage. Add your campus resources, notes, and materials here.</p>
          {/* Add your campus information management UI here */}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
