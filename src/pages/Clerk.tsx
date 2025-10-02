import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Edit, Loader2, X } from "lucide-react";
import { CustomerSearch } from "@/components/intake/CustomerSearch";

interface LotData {
  id: string;
  lot_number: string;
  seller_id: string;
  seller_name: string;
  stock_type: string;
  total_count: number;
  average_weight: string | null;
  sale_status: string;
  buyer_id: string | null;
  buyer_name: string | null;
  sold_price: number | null;
  auction_id: string;
}

export default function Clerk() {
  const [currentAuction, setCurrentAuction] = useState<any>(null);
  const [lotNumber, setLotNumber] = useState("");
  const [currentLot, setCurrentLot] = useState<LotData | null>(null);
  const [buyerId, setBuyerId] = useState("");
  const [soldPrice, setSoldPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoadingLot, setIsLoadingLot] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchActiveAuction();
  }, []);

  const fetchActiveAuction = async () => {
    try {
      let { data, error } = await supabase
        .from("auctions")
        .select("*")
        .eq("status", "in_progress")
        .maybeSingle();

      if (!data) {
        const today = new Date().toISOString().split('T')[0];
        const result = await supabase
          .from("auctions")
          .select("*")
          .eq("auction_date", today)
          .maybeSingle();
        data = result.data;
        error = result.error;
      }

      if (!data) {
        const result = await supabase
          .from("auctions")
          .select("*")
          .order("auction_date", { ascending: false })
          .limit(1)
          .maybeSingle();
        data = result.data;
        error = result.error;
      }

      if (error) throw error;
      
      if (data) {
        setCurrentAuction(data);
      } else {
        toast.error("No auction found", {
          description: "Please create an auction first",
        });
      }
    } catch (error: any) {
      toast.error("Error loading auction", {
        description: error.message,
      });
    }
  };

  const handleLoadLot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotNumber.trim() || !currentAuction) {
      toast.error("Missing information", {
        description: "Please enter a lot number",
      });
      return;
    }

    setIsLoadingLot(true);
    try {
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .eq("lot_number", lotNumber.toUpperCase().trim())
        .eq("auction_id", currentAuction.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        toast.error("Lot not found", {
          description: `No lot found with number ${lotNumber}`,
        });
        return;
      }

      setCurrentLot(data);
      setBuyerId(data.buyer_id || "");
      setSoldPrice(data.sold_price?.toString() || "");
      setNotes("");
    } catch (error: any) {
      toast.error("Error loading lot", {
        description: error.message,
      });
    } finally {
      setIsLoadingLot(false);
    }
  };

  const handleRecordSale = async () => {
    if (!currentLot || !buyerId || !soldPrice) {
      toast.error("Missing information", {
        description: "Please select a buyer and enter a price",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const price = parseFloat(soldPrice);

      const { error } = await supabase
        .from("auction_lots")
        .update({
          sale_status: "sold",
          buyer_id: buyerId,
          sold_price: price,
        })
        .eq("id", currentLot.id);

      if (error) throw error;

      toast.success("Sale recorded", {
        description: `Lot ${currentLot.lot_number} sold for €${price.toFixed(2)}`,
      });

      resetForm();
    } catch (error: any) {
      toast.error("Error recording sale", {
        description: error.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePassedIn = async () => {
    if (!currentLot) return;

    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from("auction_lots")
        .update({
          sale_status: "passed_in",
          buyer_id: null,
          sold_price: null,
        })
        .eq("id", currentLot.id);

      if (error) throw error;

      toast.success("Lot marked as passed in", {
        description: `Lot ${currentLot.lot_number} did not sell`,
      });

      resetForm();
    } catch (error: any) {
      toast.error("Error processing lot", {
        description: error.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setCurrentLot(null);
    setLotNumber("");
    setBuyerId("");
    setSoldPrice("");
    setNotes("");
  };

  if (!currentLot) {
    return (
      <div className="min-h-screen bg-background flex items-start justify-center pt-20">
        <div className="w-full max-w-2xl px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">Clerk View</h1>
            <p className="text-muted-foreground text-lg">
              Lot management and sales tracking for auction day
            </p>
          </div>

          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <Edit className="h-6 w-6" />
              <h2 className="text-2xl font-semibold">Enter Lot Number</h2>
            </div>
            
            <form onSubmit={handleLoadLot}>
              <div className="space-y-3">
                <Label htmlFor="lotNumber" className="text-base">Lot Number</Label>
                <div className="flex gap-3">
                  <Input
                    id="lotNumber"
                    value={lotNumber}
                    onChange={(e) => setLotNumber(e.target.value)}
                    placeholder="Enter lot number"
                    className="text-lg h-12"
                    autoFocus
                  />
                  <Button 
                    type="submit" 
                    disabled={isLoadingLot}
                    className="px-8 h-12"
                  >
                    {isLoadingLot ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Enter"
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Lot {currentLot.lot_number}</h1>
            <p className="text-muted-foreground">Record sale details for auction day</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">Ready for Sale</Button>
            <Button variant="outline" onClick={resetForm}>New Lot</Button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Auction Day Details */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Auction Day Details</h2>
            <div className="grid grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary mb-1">
                  {currentLot.seller_name}
                </div>
                <div className="text-sm text-muted-foreground">Seller Name</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary mb-1">
                  {currentLot.stock_type}
                </div>
                <div className="text-sm text-muted-foreground">Stock Type</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary mb-1">
                  {currentLot.total_count}
                </div>
                <div className="text-sm text-muted-foreground">Number of Stock</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary mb-1">
                  {currentLot.average_weight || "-"}
                </div>
                <div className="text-sm text-muted-foreground">Average Weight</div>
              </div>
            </div>
          </Card>

          {/* Auction Notes */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Auction Notes</h2>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter any notes about this sale..."
              className="min-h-24 resize-none"
            />
          </Card>

          {/* Record Sale */}
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">$</span>
              <h2 className="text-xl font-semibold">Record Sale</h2>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-base mb-2 block">Buyer's Name</Label>
                <CustomerSearch
                  customerType="buyer"
                  onSelect={setBuyerId}
                  selectedCustomerId={buyerId}
                />
              </div>

              <div>
                <Label className="text-base mb-3 block">Sale Outcome</Label>
                <div className="grid grid-cols-2 gap-6 items-center">
                  <div>
                    <Label className="text-sm mb-2 block">Total Sale Price</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        €
                      </span>
                      <Input
                        type="number"
                        step="0.01"
                        value={soldPrice}
                        onChange={(e) => setSoldPrice(e.target.value)}
                        placeholder="0.00"
                        className="pl-8 h-12"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">Or</span>
                    <Button
                      variant="outline"
                      onClick={handlePassedIn}
                      disabled={isProcessing}
                      className="flex-1 h-12"
                    >
                      <X className="mr-2 h-4 w-4" />
                      Passed In
                    </Button>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleRecordSale}
                disabled={isProcessing || !buyerId || !soldPrice}
                className="w-full h-14 text-lg"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Record Sale"
                )}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
