import { Navbar } from "@/components/navbar"
import { AdminWorkspace } from "@/components/admin/admin-workspace"

export default function AdminPage() {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <AdminWorkspace />
    </div>
  )
}
