import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { NetworkStatusIndicator } from "@/components/NetworkStatusIndicator";
import { useAuth } from "@/hooks/useAuth";
import { usePlatform } from "@/hooks/usePlatform";
import { useAutoStatusBar } from "@/hooks/useStatusBar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut } from "lucide-react";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, userRole, signOut } = useAuth();
  const { isMobile } = usePlatform();
  
  // Auto-manage status bar on mobile
  useAutoStatusBar();

  const getRoleBadgeVariant = () => {
    if (!userRole) return "outline";
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      admin: "destructive",
      scanner_operator: "default",
      clerk: "secondary",
      intake_operator: "outline",
    };
    return variants[userRole] || "outline";
  };

  return (
    <SidebarProvider>
      <NetworkStatusIndicator />
      <div className="min-h-screen flex w-full">
        {/* Desktop Sidebar - hidden on mobile */}
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-14 border-b bg-card flex items-center px-4 gap-3 sticky top-0 z-40">
            {/* Only show sidebar trigger on desktop */}
            <div className="hidden md:block">
              <SidebarTrigger />
            </div>
            <div className="flex-1" />
            {userRole && !isMobile && (
              <Badge variant={getRoleBadgeVariant()}>
                {userRole.replace("_", " ")}
              </Badge>
            )}
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.email}
            </span>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Sign Out</span>
            </Button>
          </header>

          {/* Main Content */}
          <main className="flex-1 pb-16 md:pb-0">
            {children}
          </main>

          {/* Mobile Bottom Navigation */}
          <MobileBottomNav />
        </div>
      </div>
    </SidebarProvider>
  );
}
