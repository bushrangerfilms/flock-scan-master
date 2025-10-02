import { useState, useEffect } from "react";
import { LotEntry } from "@/components/LotEntry";
import { ScanningInterface } from "@/components/ScanningInterface";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { LogOut, Shield } from "lucide-react";

const Index = () => {
  const { user, userRole, signOut } = useAuth();
  const [currentLot, setCurrentLot] = useState<any>(null);
  const [scannedCount, setScannedCount] = useState(0);

  const fetchLotData = async (lotNumber: string) => {
    try {
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .eq("lot_number", lotNumber)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        toast.error("Lot Not Found", {
          description: `No lot found with number ${lotNumber}. Please check and try again.`,
        });
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error fetching lot:", error);
      toast.error("Error", {
        description: "Could not fetch lot data. Please try again.",
      });
      return null;
    }
  };

  const fetchScannedCount = async (lotId: string) => {
    try {
      const { count, error } = await supabase
        .from("scanned_tags")
        .select("*", { count: "exact", head: true })
        .eq("lot_id", lotId);

      if (error) throw error;

      return count || 0;
    } catch (error) {
      console.error("Error fetching scanned count:", error);
      return 0;
    }
  };

  const normalizeLotNumber = (input: string): string => {
    // Convert to uppercase and trim
    const cleaned = input.trim().toUpperCase();
    
    // Extract numeric part and letter suffix
    const match = cleaned.match(/^L?(\d+)([A-Z]?)$/);
    
    if (match) {
      const number = match[1].padStart(3, '0');
      const letter = match[2];
      return `L${number}${letter}`;
    }
    
    // If no match, return as-is (might be already formatted)
    return cleaned;
  };

  const handleLotSubmit = async (lotNumber: string) => {
    const normalizedLotNumber = normalizeLotNumber(lotNumber);
    const lot = await fetchLotData(normalizedLotNumber);
    if (lot) {
      const count = await fetchScannedCount(lot.id);
      setScannedCount(count);
      setCurrentLot(lot);
    }
  };

  const handleNewLot = () => {
    setCurrentLot(null);
    setScannedCount(0);
  };

  const handleTagScanned = async () => {
    if (currentLot) {
      const count = await fetchScannedCount(currentLot.id);
      setScannedCount(count);
    }
  };

  // Set up realtime subscription for scanned tags
  useEffect(() => {
    if (!currentLot) return;

    const channel = supabase
      .channel("scanned-tags-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "scanned_tags",
          filter: `lot_id=eq.${currentLot.id}`,
        },
        () => {
          handleTagScanned();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentLot]);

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
            <h1 className="text-xl font-bold">Flock Scan</h1>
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
      <main>
        {!currentLot ? (
          <LotEntry onLotSubmit={handleLotSubmit} />
        ) : (
          <ScanningInterface
            lotId={currentLot.id}
            lotNumber={currentLot.lot_number}
            sellerName={currentLot.seller_name}
            stockType={currentLot.stock_type}
            totalCount={currentLot.total_count}
            scannedCount={scannedCount}
            onNewLot={handleNewLot}
            onTagScanned={handleTagScanned}
          />
        )}
      </main>
    </div>
  );
};

export default Index;
