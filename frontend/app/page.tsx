import { Navbar } from "@/components/navbar"
import { DiscoveryHub } from "@/components/public/discovery-hub"

export default function HomePage() {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <DiscoveryHub />
    </div>
  )
}
