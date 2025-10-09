import { NavLink } from "react-router-dom";
import { Home, Upload, Scan, Users, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Home", to: "/dashboard", icon: Home },
  { name: "Intake", to: "/intake", icon: Upload },
  { name: "Scan", to: "/clerk", icon: Scan },
  { name: "Customers", to: "/customers", icon: Users },
  { name: "More", to: "/admin", icon: MoreHorizontal },
];

export function MobileBottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t md:hidden">
      <div className="grid grid-cols-5 h-16">
        {navigationItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center gap-1 text-xs transition-colors",
                isActive
                  ? "text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
