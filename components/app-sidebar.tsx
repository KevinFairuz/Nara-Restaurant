"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"
import {
  Calendar,
  ChefHat,
  CreditCard,
  Home,
  Package,
  Receipt,
  Users,
  Clock,
  BarChart3,
  Eye,
  LogOut,
  Globe,
} from "lucide-react"
import { useTranslation } from "react-i18next"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Menu items based on user roles
const getMenuItems = (userRole: string) => {
  const baseItems = [
    {
      title: "dashboard.title",
      url: "/dashboard",
      icon: Home,
      roles: ["admin", "waiter", "cook", "cashier"],
    },
  ]

  const roleBasedItems = [
    // Waiter items
    {
      title: "sidebar.reservations",
      url: "/dashboard/reservations",
      icon: Calendar,
      roles: ["admin", "waiter"],
    },
    

    // Cook items
    {
      title: "sidebar.inventory",
      url: "/dashboard/inventory",
      icon: Package,
      roles: ["admin", "cook"],
    },

    // Admin/Manager items
    {
      title: "sidebar.staff",
      url: "/dashboard/staff",
      icon: Users,
      roles: ["admin", "manager"],
    },
    {
      title: "sidebar.manage_tables",
      url: "/dashboard/tables",
      icon: Users,
      roles: ["admin"],
    },
    {
      title: "sidebar.reports",
      url: "/dashboard/reports",
      icon: BarChart3,
      roles: ["admin", "cashier"],
    },
  ]

  return [...baseItems, ...roleBasedItems.filter((item) => item.roles.includes(userRole))]
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = React.useState<any>(null)
  const { t, i18n } = useTranslation()

  React.useEffect(() => {
    const userInfo = sessionStorage.getItem("user")
    if (userInfo) {
      setUser(JSON.parse(userInfo))
    }
  }, [])

  const handleLogout = () => {
    sessionStorage.removeItem("user")
    router.push("/login")
  }

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  if (!user) {
    return null
  }

  const menuItems = getMenuItems(user.role)

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <ChefHat className="h-8 w-8 text-orange-500" />
          <div>
            <h2 className="text-lg font-semibold">Nara</h2>
            <p className="text-xs text-muted-foreground">Management System</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("sidebar.navigation")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url || (item.url.includes("?tab=") && pathname === "/dashboard")}
                    onClick={() => router.push(item.url)}
                  >
                    <a>
                      <item.icon />
                      <span>{t(item.title)}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2 px-2 py-1">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{user.username?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left text-sm">
                <div className="font-medium">{user.username}</div>
                <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <div className="flex items-center gap-2 px-2 py-1">
              <Globe className="h-4 w-4" />
              <Select onValueChange={changeLanguage} defaultValue={i18n.language}>
                <SelectTrigger className="w-[120px] h-8">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="id">Bahasa Indonesia</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Button variant="ghost" onClick={handleLogout} className="w-full justify-start">
              <LogOut className="h-4 w-4" />
              <span>{t("sidebar.logout")}</span>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
