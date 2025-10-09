import { useState, useEffect } from "react";
import { LotEntry } from "@/components/LotEntry";
import { ScanningInterface } from "@/components/ScanningInterface";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Index = () => {
  const [currentLot, setCurrentLot] = useState<any>(null);
  const [scannedCount, setScannedCount] = useState(0);

  // Set page title
  useEffect(() => {
    document.title = "Scan Tags - Irish Mart";
  }, []);

  const fetchLotData = async (lotNumber: string) => {
    try {
      console.log("Fetching lot with number:", lotNumber);
      
      // Check if we have a session
      const { data: { session } } = await supabase.auth.getSession();
      console.log("Current session:", session ? "Active" : "None", session?.user?.email);
      
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .eq("lot_number", lotNumber)
        .maybeSingle();

      console.log("Query result - data:", data, "error:", error);

      if (error) {
        console.error("Supabase error:", error);
        throw error;
      }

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

  return (
    <>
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
    </>
  );
};

export default Index;
