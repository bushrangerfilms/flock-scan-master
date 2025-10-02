import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Search, Check, X, Loader2, Calendar } from "lucide-react";
import { CustomerSearch } from "@/components/intake/CustomerSearch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface LotData {
  id: string;
  lot_number: string;
  seller_id: string;
  seller_name: string;
  stock_type: string;
  stock_type_code: string;
  total_count: number;
  average_weight: string | null;
  sale_status: string;
  buyer_id: string | null;
  sold_price: number | null;
}

interface CommissionRate {
  stock_type_code: string;
  stock_type_name: string;
  buyer_commission_type: string;
  buyer_commission_amount: number;
  seller_commission_type: string;
  seller_commission_amount: number;
}

interface Auction {
  id: string;
  auction_name: string;
  auction_date: string;
  status: string;
}

export default function Clerk() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [selectedAuctionId, setSelectedAuctionId] = useState<string>("");
  const [lotNumber, setLotNumber] = useState("");
  const [currentLot, setCurrentLot] = useState<LotData | null>(null);
  const [scannedCount, setScannedCount] = useState(0);
  const [commissionRates, setCommissionRates] = useState<CommissionRate | null>(null);
  const [buyerId, setBuyerId] = useState("");
  const [soldPrice, setSoldPrice] = useState("");
  const [isLoadingLot, setIsLoadingLot] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchAuctions();
  }, []);

  const fetchAuctions = async () => {
    try {
      const { data, error } = await supabase
        .from("auctions")
        .select("*")
        .order("auction_date", { ascending: false });

      if (error) throw error;
      setAuctions(data || []);
      
      // Auto-select today's auction if available
      const today = new Date().toISOString().split('T')[0];
      const todayAuction = data?.find(a => a.auction_date === today);
      if (todayAuction) {
        setSelectedAuctionId(todayAuction.id);
      }
    } catch (error: any) {
      toast.error("Error loading auctions", {
        description: error.message,
      });
    }
  };

  useEffect(() => {
    if (currentLot) {
      fetchScannedCount();
      fetchCommissionRates();
      
      // Set up realtime subscription for scanned count
      const channel = supabase
        .channel("clerk-scanned-tags")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "scanned_tags",
            filter: `lot_id=eq.${currentLot.id}`,
          },
          () => {
            fetchScannedCount();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [currentLot]);

  const fetchScannedCount = async () => {
    if (!currentLot) return;
    
    try {
      const { count, error } = await supabase
        .from("scanned_tags")
        .select("*", { count: "exact", head: true })
        .eq("lot_id", currentLot.id);

      if (error) throw error;
      setScannedCount(count || 0);
    } catch (error) {
      console.error("Error fetching scanned count:", error);
    }
  };

  const fetchCommissionRates = async () => {
    if (!currentLot) return;

    try {
      const { data, error } = await supabase
        .from("commission_rates")
        .select("*")
        .eq("stock_type_code", currentLot.stock_type_code)
        .single();

      if (error) throw error;
      setCommissionRates(data);
    } catch (error) {
      console.error("Error fetching commission rates:", error);
    }
  };

  const handleLoadLot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotNumber.trim() || !selectedAuctionId) {
      toast.error("Missing information", {
        description: "Please select an auction first",
      });
      return;
    }

    setIsLoadingLot(true);
    try {
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .eq("lot_number", lotNumber.toUpperCase().trim())
        .eq("auction_id", selectedAuctionId)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        toast.error("Lot not found", {
          description: `No lot found with number ${lotNumber} for this auction`,
        });
        return;
      }

      setCurrentLot(data);
      setBuyerId(data.buyer_id || "");
      setSoldPrice(data.sold_price?.toString() || "");
    } catch (error: any) {
      toast.error("Error loading lot", {
        description: error.message,
      });
    } finally {
      setIsLoadingLot(false);
    }
  };

  const calculateCommissions = (price: number) => {
    if (!commissionRates || !currentLot) return { buyer: 0, seller: 0 };

    let buyerCommission = 0;
    let sellerCommission = 0;

    // Calculate buyer commission
    if (commissionRates.buyer_commission_type === "per_head") {
      buyerCommission = commissionRates.buyer_commission_amount * currentLot.total_count;
    } else {
      buyerCommission = (price * commissionRates.buyer_commission_amount) / 100;
    }

    // Calculate seller commission
    if (commissionRates.seller_commission_type === "per_head") {
      sellerCommission = commissionRates.seller_commission_amount * currentLot.total_count;
    } else {
      sellerCommission = (price * commissionRates.seller_commission_amount) / 100;
    }

    return {
      buyer: Number(buyerCommission.toFixed(2)),
      seller: Number(sellerCommission.toFixed(2)),
    };
  };

  const handleSold = async () => {
    if (!currentLot || !buyerId || !soldPrice) {
      toast.error("Missing information", {
        description: "Please select a buyer and enter a price",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const price = parseFloat(soldPrice);
      const commissions = calculateCommissions(price);

      // Update lot
      const { error: lotError } = await supabase
        .from("auction_lots")
        .update({
          sale_status: "sold",
          buyer_id: buyerId,
          sold_price: price,
          buyer_commission_amount: commissions.buyer,
          seller_commission_amount: commissions.seller,
          buyer_payment_status: "unpaid",
          seller_payment_status: "unpaid",
        })
        .eq("id", currentLot.id);

      if (lotError) throw lotError;

      toast.success("Lot marked as sold", {
        description: `Lot ${currentLot.lot_number} sold for €${price.toFixed(2)}`,
      });

      // Reset for next lot
      setCurrentLot(null);
      setLotNumber("");
      setBuyerId("");
      setSoldPrice("");
      setScannedCount(0);
    } catch (error: any) {
      toast.error("Error processing sale", {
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
          buyer_commission_amount: null,
          seller_commission_amount: null,
        })
        .eq("id", currentLot.id);

      if (error) throw error;

      toast.success("Lot marked as passed in", {
        description: `Lot ${currentLot.lot_number} did not sell`,
      });

      // Reset for next lot
      setCurrentLot(null);
      setLotNumber("");
      setBuyerId("");
      setSoldPrice("");
      setScannedCount(0);
    } catch (error: any) {
      toast.error("Error processing lot", {
        description: error.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const commissions = soldPrice && commissionRates ? calculateCommissions(parseFloat(soldPrice)) : null;

  const selectedAuction = auctions.find(a => a.id === selectedAuctionId);

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Clerk - Record Sales</h1>
        <p className="text-muted-foreground">Load a lot and record the sale details</p>
      </div>

      {/* Auction Selection */}
      {!currentLot && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Select Auction</CardTitle>
            <CardDescription>Choose which auction you're clerking for</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Auction</Label>
              <Select value={selectedAuctionId} onValueChange={setSelectedAuctionId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an auction" />
                </SelectTrigger>
                <SelectContent>
                  {auctions.map((auction) => (
                    <SelectItem key={auction.id} value={auction.id}>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {auction.auction_name} - {new Date(auction.auction_date).toLocaleDateString()}
                        <Badge variant={auction.status === "active" ? "default" : "secondary"} className="ml-2">
                          {auction.status}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Load Lot Form */}
      {!currentLot && selectedAuctionId && (
        <Card>
          <CardHeader>
            <CardTitle>Load Lot</CardTitle>
            <CardDescription>
              Enter the lot number to begin recording the sale
              {selectedAuction && (
                <span className="block mt-1 text-primary">
                  Working on: {selectedAuction.auction_name} ({new Date(selectedAuction.auction_date).toLocaleDateString()})
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLoadLot} className="flex gap-3">
              <div className="flex-1">
                <Input
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  placeholder="Enter lot number (e.g., L001)"
                  autoFocus
                />
              </div>
              <Button type="submit" disabled={isLoadingLot}>
                {isLoadingLot ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Load Lot
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Lot Details & Sale Recording */}
      {currentLot && (
        <div className="space-y-6">
          {/* Lot Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Lot {currentLot.lot_number}</CardTitle>
                <Badge variant={currentLot.sale_status === "pending" ? "secondary" : "default"}>
                  {currentLot.sale_status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Seller</Label>
                  <p className="font-medium">{currentLot.seller_name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Stock Type</Label>
                  <p className="font-medium">
                    {currentLot.stock_type_code} - {commissionRates?.stock_type_name}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Total Count</Label>
                  <p className="font-medium">{currentLot.total_count} head</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Scanned Count</Label>
                  <p className="font-medium">
                    {scannedCount} / {currentLot.total_count}
                    {scannedCount === currentLot.total_count && (
                      <Badge className="ml-2" variant="default">Complete</Badge>
                    )}
                  </p>
                </div>
                {currentLot.average_weight && (
                  <div>
                    <Label className="text-muted-foreground">Avg Weight</Label>
                    <p className="font-medium">{currentLot.average_weight} kg</p>
                  </div>
                )}
              </div>

              {/* Commission Info */}
              {commissionRates && (
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Commission Rates</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Buyer: </span>
                      {commissionRates.buyer_commission_type === "per_head"
                        ? `€${commissionRates.buyer_commission_amount} per head`
                        : `${commissionRates.buyer_commission_amount}%`}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Seller: </span>
                      {commissionRates.seller_commission_type === "per_head"
                        ? `€${commissionRates.seller_commission_amount} per head`
                        : `${commissionRates.seller_commission_amount}%`}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sale Details */}
          <Card>
            <CardHeader>
              <CardTitle>Record Sale</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Buyer Selection */}
              <div className="space-y-2">
                <Label>Buyer *</Label>
                <CustomerSearch
                  customerType="buyer"
                  onSelect={setBuyerId}
                  selectedCustomerId={buyerId}
                />
              </div>

              {/* Price Entry */}
              <div className="space-y-2">
                <Label htmlFor="price">Sold Price (€) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={soldPrice}
                  onChange={(e) => setSoldPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              {/* Commission Calculation Display */}
              {commissions && (
                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <h4 className="font-medium">Commission Breakdown</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Buyer Commission:</span>
                      <p className="font-medium">€{commissions.buyer.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Seller Commission:</span>
                      <p className="font-medium">€{commissions.seller.toFixed(2)}</p>
                    </div>
                    <div className="col-span-2 pt-2 border-t">
                      <span className="text-muted-foreground">Total Buyer Pays:</span>
                      <p className="font-medium text-lg">
                        €{(parseFloat(soldPrice) + commissions.buyer).toFixed(2)}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Seller Receives:</span>
                      <p className="font-medium text-lg">
                        €{(parseFloat(soldPrice) - commissions.seller).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSold}
                  disabled={isProcessing || !buyerId || !soldPrice}
                  className="flex-1"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Mark as Sold
                    </>
                  )}
                </Button>
                <Button
                  onClick={handlePassedIn}
                  disabled={isProcessing}
                  variant="destructive"
                  className="flex-1"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <X className="mr-2 h-4 w-4" />
                      Passed In
                    </>
                  )}
                </Button>
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  setCurrentLot(null);
                  setLotNumber("");
                  setBuyerId("");
                  setSoldPrice("");
                }}
                className="w-full"
              >
                Cancel / Load Different Lot
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
