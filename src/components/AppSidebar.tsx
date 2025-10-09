import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Calendar,
  TrendingUp,
  ClipboardList,
  ScanEye,
  Eye,
  FileText,
  RefreshCcw,
  Database,
  UserCircle,
  Settings as SettingsIcon,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const managementItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Customers", url: "/customers", icon: Users },
  { title: "Customer Portal", items: [
    { title: "View Portal", url: "/admin/customer-portal-preview", icon: Eye },
    { title: "Add Account", url: "/admin/add-customer", icon: Users },
  ]},
  { title: "Auctions", url: "/admin", icon: Calendar },
  { title: "Auction Data", url: "/auction-data", icon: Database },
  { title: "Reports", url: "/reports", icon: TrendingUp },
];

const auctionDayItems = [
  { title: "Pre-auction", items: [
    { title: "Intake", url: "/intake", icon: ClipboardList },
    { title: "Scan Tags", url: "/", icon: ScanEye },
  ]},
  { title: "Clerk View", url: "/clerk", icon: Eye },
];

const deptOfAgricultureItems = [
  { title: "Report History", url: "/report-history", icon: FileText },
  { title: "Herd Transfers", url: "/herd-transfers", icon: RefreshCcw },
];

const customerItems = [
  { title: "My Portal", url: "/customer-portal", icon: UserCircle },
  { title: "Settings", url: "/customer-settings", icon: SettingsIcon },
];

export function AppSidebar() {
  const { userRole } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;
  const isCustomerView = !userRole; // No staff role = customer

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
            IM
          </div>
          <div>
            <div className="font-bold">Irish Mart</div>
            <div className="text-xs text-muted-foreground">Auction Management</div>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {isCustomerView ? (
          <SidebarGroup>
            <SidebarGroupLabel>Customer Portal</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {customerItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <NavLink to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : (
          <>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {managementItems.map((item) => {
                if ('items' in item) {
                  return (
                    <div key={item.title}>
                      <SidebarMenuItem>
                        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                          {item.title}
                        </div>
                      </SidebarMenuItem>
                      {item.items.map((subItem) => (
                        <SidebarMenuItem key={subItem.title}>
                          <SidebarMenuButton asChild isActive={isActive(subItem.url)}>
                            <NavLink to={subItem.url} className="pl-6">
                              <subItem.icon className="h-4 w-4" />
                              <span>{subItem.title}</span>
                            </NavLink>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </div>
                  );
                }
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <NavLink to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Auction Day Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {auctionDayItems.map((item) => {
                if ('items' in item) {
                  return (
                    <div key={item.title}>
                      <SidebarMenuItem>
                        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                          {item.title}
                        </div>
                      </SidebarMenuItem>
                      {item.items.map((subItem) => (
                        <SidebarMenuItem key={subItem.title}>
                          <SidebarMenuButton asChild isActive={isActive(subItem.url)}>
                            <NavLink to={subItem.url} className="pl-6">
                              <subItem.icon className="h-4 w-4" />
                              <span>{subItem.title}</span>
                            </NavLink>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </div>
                  );
                }
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <NavLink to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Dept of Agriculture</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {deptOfAgricultureItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        </>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
