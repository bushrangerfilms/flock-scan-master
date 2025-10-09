import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Check, X, Clock, DollarSign } from "lucide-react";
import { CustomerSearch } from "@/components/intake/CustomerSearch";

interface AuctionLot {
  id: string;
  lot_number: string;
  seller_id: string;
  seller_name: string;
  stock_type: string;
  stock_type_code: string | null;
  total_count: number;
  average_weight: string | null;
  sale_status: string;
  buyer_id: string | null;
  buyer_name: string | null;
  buyer_payment_status: string | null;
  seller_payment_status: string | null;
  sold_price: number | null;
  auction_id: string;
}

interface Auction {
  id: string;
  auction_name: string;
  auction_date: string;
  status: string;
}

export default function Clerk() {
  const [currentAuction, setCurrentAuction] = useState<Auction | null>(null);
  const [allLots, setAllLots] = useState<AuctionLot[]>([]);
  const [currentLotIndex, setCurrentLotIndex] = useState(0);
  const [currentLot, setCurrentLot] = useState<AuctionLot | null>(null);
  const [buyerId, setBuyerId] = useState("");
  const [soldPrice, setSoldPrice] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "Clerk View | Irish Mart";
    fetchActiveAuction();
  }, []);

  useEffect(() => {
    if (!currentAuction) return;

    fetchAuctionLots();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('clerk-lot-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'auction_lots',
          filter: `auction_id=eq.${currentAuction.id}`
        },
        () => {
          fetchAuctionLots();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentAuction]);

  useEffect(() => {
    if (allLots.length > 0) {
      const lot = allLots[currentLotIndex];
      setCurrentLot(lot);
      setBuyerId(lot?.buyer_id || "");
      setSoldPrice(lot?.sold_price?.toString() || "");
    }
  }, [currentLotIndex, allLots]);

  const fetchActiveAuction = async () => {
    try {
      const { data, error } = await supabase
        .from("auctions")
        .select("*")
        .eq("status", "in_progress")
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setCurrentAuction(data);
      } else {
        toast.error("No active auction found", {
          description: "Please create an auction from the Admin page",
        });
      }
    } catch (error: any) {
      toast.error("Error loading auction", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAuctionLots = async () => {
    if (!currentAuction) return;

    try {
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .eq("auction_id", currentAuction.id)
        .order("lot_number", { ascending: true });

      if (error) throw error;
      setAllLots(data || []);
    } catch (error: any) {
      toast.error("Error loading lots", {
        description: error.message,
      });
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
          buyer_payment_status: "unpaid",
          seller_payment_status: "unpaid",
        })
        .eq("id", currentLot.id);

      if (error) throw error;

      // Trigger notification for buyer (if they have Stripe enabled)
      try {
        const { data: buyer } = await supabase
          .from('customers')
          .select('stripe_customer_id')
          .eq('id', buyerId)
          .single();

        if (buyer?.stripe_customer_id) {
          await supabase.functions.invoke('send-buyer-notification', {
            body: {
              lotId: currentLot.id,
              buyerId: buyerId,
              auctionId: currentAuction.id
            }
          });
        }
      } catch (notificationError) {
        console.error('Error sending notification:', notificationError);
        // Don't fail the sale if notification fails
      }

      toast.success("Sale recorded!", {
        description: `Lot ${currentLot.lot_number} sold for €${price.toLocaleString()}`,
      });

      // Move to next lot
      if (currentLotIndex < allLots.length - 1) {
        setCurrentLotIndex(currentLotIndex + 1);
      }
    } catch (error: any) {
      toast.error("Error recording sale", {
        description: error.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWithdrawn = async () => {
    if (!currentLot) return;

    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from("auction_lots")
        .update({
          sale_status: "withdrawn",
          buyer_id: null,
          sold_price: null,
        })
        .eq("id", currentLot.id);

      if (error) throw error;

      toast.success("Lot withdrawn", {
        description: `Lot ${currentLot.lot_number} marked as withdrawn`,
      });

      // Move to next lot
      if (currentLotIndex < allLots.length - 1) {
        setCurrentLotIndex(currentLotIndex + 1);
      }
    } catch (error: any) {
      toast.error("Error processing lot", {
        description: error.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentStatusChange = async (type: 'buyer' | 'seller', status: string) => {
    if (!currentLot) return;

    try {
      const field = type === 'buyer' ? 'buyer_payment_status' : 'seller_payment_status';
      const { error } = await supabase
        .from("auction_lots")
        .update({ [field]: status })
        .eq("id", currentLot.id);

      if (error) throw error;

      toast.success("Payment status updated");
    } catch (error: any) {
      toast.error("Error updating payment status", {
        description: error.message,
      });
    }
  };

  const goToPreviousLot = () => {
    if (currentLotIndex > 0) {
      setCurrentLotIndex(currentLotIndex - 1);
    }
  };

  const goToNextLot = () => {
    if (currentLotIndex < allLots.length - 1) {
      setCurrentLotIndex(currentLotIndex + 1);
    }
  };

  const getSaleStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      sold: "default",
      pending: "secondary",
      withdrawn: "destructive",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading auction...</p>
        </div>
      </div>
    );
  }

  if (!currentAuction) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Active Auction</CardTitle>
            <CardDescription>
              There is no auction currently in progress. Please create one from the Admin page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (allLots.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Lots Available</CardTitle>
            <CardDescription>
              No lots have been added to this auction yet. Add lots from the Intake page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!currentLot) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                Clerk - {currentAuction.auction_name}
              </h1>
              <p className="text-sm text-muted-foreground">
                Lot {currentLotIndex + 1} of {allLots.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPreviousLot}
                disabled={currentLotIndex === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNextLot}
                disabled={currentLotIndex === allLots.length - 1}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="text-2xl sm:text-3xl">Lot {currentLot.lot_number}</CardTitle>
                <CardDescription className="text-base sm:text-lg mt-1">
                  {currentLot.seller_name}
                </CardDescription>
              </div>
              {getSaleStatusBadge(currentLot.sale_status || "pending")}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 sm:gap-6">
              <div className="text-center p-3 sm:p-4 border rounded-lg">
                <div className="text-xs sm:text-sm text-muted-foreground mb-1">Stock Type</div>
                <div className="text-lg sm:text-2xl font-bold">{currentLot.stock_type}</div>
                {currentLot.stock_type_code && (
                  <div className="text-xs text-muted-foreground mt-1">{currentLot.stock_type_code}</div>
                )}
              </div>
              <div className="text-center p-3 sm:p-4 border rounded-lg">
                <div className="text-xs sm:text-sm text-muted-foreground mb-1">Count</div>
                <div className="text-lg sm:text-2xl font-bold">{currentLot.total_count}</div>
              </div>
              <div className="text-center p-3 sm:p-4 border rounded-lg">
                <div className="text-xs sm:text-sm text-muted-foreground mb-1">Avg Weight</div>
                <div className="text-lg sm:text-2xl font-bold">{currentLot.average_weight || "N/A"}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sale Recording */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Record Sale
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-2 block">Buyer</Label>
                <CustomerSearch
                  customerType="buyer"
                  onSelect={setBuyerId}
                  selectedCustomerId={buyerId}
                />
              </div>

              <div>
                <Label className="mb-2 block">Sale Price</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">€</span>
                  <Input
                    type="number"
                    step="0.01"
                    value={soldPrice}
                    onChange={(e) => setSoldPrice(e.target.value)}
                    placeholder="0.00"
                    className="pl-8"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  onClick={handleRecordSale}
                  disabled={isProcessing || !buyerId || !soldPrice}
                  className="w-full"
                  size="lg"
                >
                  <Check className="mr-1 sm:mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Sold</span>
                  <span className="sm:hidden">✓</span>
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleWithdrawn}
                  disabled={isProcessing}
                  size="lg"
                >
                  <X className="mr-1 sm:mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Withdrawn</span>
                  <span className="sm:hidden">✗</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Payment Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Payment Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-2 block">Buyer Payment</Label>
                <Select
                  value={currentLot.buyer_payment_status || "unpaid"}
                  onValueChange={(value) => handlePaymentStatusChange('buyer', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-2 block">Seller Payment</Label>
                <Select
                  value={currentLot.seller_payment_status || "unpaid"}
                  onValueChange={(value) => handlePaymentStatusChange('seller', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {currentLot.sold_price && (
                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground mb-1">Current Sale Price</div>
                  <div className="text-2xl font-bold text-primary">
                    €{currentLot.sold_price.toLocaleString()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
