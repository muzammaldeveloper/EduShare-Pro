"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { GraduationCap, LayoutDashboard, Compass, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const links = [
  { href: "/", label: "Discover", icon: Compass },
  { href: "/admin", label: "Admin", icon: LayoutDashboard },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="glass sticky top-0 z-50 w-full border-0 border-b border-border">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2">
          <span className="silver-surface metal-edge flex size-8 items-center justify-center rounded-lg">
            <GraduationCap className="size-5" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            EduShare<span className="text-silver"> Pro</span>
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href)
            return (
              <Button
                key={href}
                render={<Link href={href} />}
                nativeButton={false}
                variant="ghost"
                size="sm"
                className={cn(
                  "gap-2 text-muted-foreground transition-colors",
                  active && "bg-secondary text-foreground",
                )}
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
              </Button>
            )
          })}
        </nav>

        {/* Mobile: hamburger menu */}
        <div className="sm:hidden">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="sm" className="p-2" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[250px] sm:w-[300px]">
              <SheetHeader>
                <SheetTitle className="text-left text-lg font-semibold tracking-tight">
                  Menu
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-3">
                {links.map(({ href, label, icon: Icon }) => {
                  const active =
                    href === "/" ? pathname === "/" : pathname.startsWith(href)
                  return (
                    <Button
                      key={href}
                      render={<Link href={href} />}
                      nativeButton={false}
                      variant={active ? "secondary" : "ghost"}
                      className="justify-start gap-3"
                    >
                      <Icon className="size-4" />
                      {label}
                    </Button>
                  )
                })}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
