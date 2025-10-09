import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, ArrowLeft } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface LotDetail {
  lot_number: string;
  stock_type: string;
  total_count: number;
  sold_price: number;
}

export default function PayStatement() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [lots, setLots] = useState<LotDetail[]>([]);
  const [customerId, setCustomerId] = useState<string>("");
  const [auctionId, setAuctionId] = useState<string>("");

  const notificationId = searchParams.get('notification');
  const action = searchParams.get('action');

  useEffect(() => {
    if (notificationId && action === 'pay') {
      fetchNotificationDetails();
    }
  }, [notificationId, action]);

  const fetchNotificationDetails = async () => {
    try {
      const { data: notification, error } = await supabase
        .from('buyer_notifications')
        .select('customer_id, auction_id')
        .eq('id', notificationId!)
        .single();

      if (error) throw error;

      setCustomerId(notification.customer_id);
      setAuctionId(notification.auction_id);

      // Fetch unpaid lots
      const { data: unpaidLots, error: lotsError } = await supabase
        .from('auction_lots')
        .select('lot_number, stock_type, total_count, sold_price')
        .eq('auction_id', notification.auction_id)
        .eq('buyer_id', notification.customer_id)
        .is('buyer_statement_id', null)
        .eq('sale_status', 'sold');

      if (lotsError) throw lotsError;
      setLots(unpaidLots || []);
    } catch (error: any) {
      console.error('Error fetching details:', error);
      toast({
        title: "Error",
        description: "Failed to load payment details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStatement = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-buyer-statement', {
        body: {
          customerId,
          auctionId,
          notificationId
        }
      });

      if (error) throw error;

      // Redirect to Stripe Checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error: any) {
      console.error('Error generating statement:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate statement",
        variant: "destructive",
      });
      setGenerating(false);
    }
  };

  const totalPrice = lots.reduce((sum, lot) => sum + Number(lot.sold_price || 0), 0);

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Buyer Statement - Pay Now</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Lots to be Released:</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lot #</TableHead>
                  <TableHead>Stock Type</TableHead>
                  <TableHead className="text-right">Count</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lots.map((lot) => (
                  <TableRow key={lot.lot_number}>
                    <TableCell className="font-medium">{lot.lot_number}</TableCell>
                    <TableCell>{lot.stock_type}</TableCell>
                    <TableCell className="text-right">{lot.total_count}</TableCell>
                    <TableCell className="text-right">€{Number(lot.sold_price).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={3} className="font-bold text-right">
                    Subtotal:
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    €{totalPrice.toFixed(2)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={4} className="text-sm text-muted-foreground text-right">
                    Commission will be calculated and added at checkout
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <Button 
              onClick={handleGenerateStatement}
              disabled={generating || lots.length === 0}
              size="lg"
            >
              <CreditCard className="mr-2 h-5 w-5" />
              {generating ? "Processing..." : "Proceed to Payment"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
