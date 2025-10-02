import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface AuctionLot {
  id: string;
  lot_number: string;
  seller_name: string;
  buyer_name: string | null;
  stock_type: string;
  total_count: number;
  average_weight: string | null;
  sold_price: number | null;
  sale_status: string;
  buyer_payment_status: string;
  seller_payment_status: string;
  auction_date: string;
  created_at: string;
}

export default function AuctionData() {
  const [lots, setLots] = useState<AuctionLot[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = "Auction Data | Irish Mart";
    fetchAuctionLots();
  }, []);

  const fetchAuctionLots = async () => {
    try {
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLots(data || []);
    } catch (error: any) {
      toast.error("Failed to fetch auction data", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      sold: "default",
      pending: "secondary",
      withdrawn: "destructive",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  const getPaymentBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      paid: "default",
      unpaid: "destructive",
      partial: "secondary",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading auction data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Auction Lots Database</CardTitle>
          <CardDescription>
            Read-only view of all auction lots (source of truth)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[calc(100vh-250px)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lot #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Stock Type</TableHead>
                  <TableHead>Count</TableHead>
                  <TableHead>Avg Weight</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Sale Status</TableHead>
                  <TableHead>Buyer Payment</TableHead>
                  <TableHead>Seller Payment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lots.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center text-muted-foreground">
                      No auction lots found
                    </TableCell>
                  </TableRow>
                ) : (
                  lots.map((lot) => (
                    <TableRow key={lot.id}>
                      <TableCell className="font-medium">{lot.lot_number}</TableCell>
                      <TableCell>{new Date(lot.auction_date).toLocaleDateString()}</TableCell>
                      <TableCell>{lot.seller_name}</TableCell>
                      <TableCell>{lot.buyer_name || "-"}</TableCell>
                      <TableCell>{lot.stock_type}</TableCell>
                      <TableCell>{lot.total_count}</TableCell>
                      <TableCell>{lot.average_weight || "-"}</TableCell>
                      <TableCell>
                        {lot.sold_price ? `€${lot.sold_price.toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell>{getStatusBadge(lot.sale_status)}</TableCell>
                      <TableCell>{getPaymentBadge(lot.buyer_payment_status)}</TableCell>
                      <TableCell>{getPaymentBadge(lot.seller_payment_status)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
