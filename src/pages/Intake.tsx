import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, Shield } from "lucide-react";
import { LotCreationForm } from "@/components/intake/LotCreationForm";

const Intake = () => {
  const { user, userRole, signOut } = useAuth();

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">Flock Scan - Intake</h1>
            {userRole && (
              <Badge variant={getRoleBadgeVariant()}>
                {userRole.replace("_", " ")}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.email}
            </span>
            {userRole === "admin" && (
              <Button variant="outline" size="sm" asChild>
                <a href="/admin">
                  <Shield className="mr-2 h-4 w-4" />
                  Admin
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <LotCreationForm />
      </main>
    </div>
  );
};

export default Intake;
