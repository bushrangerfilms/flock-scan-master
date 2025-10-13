import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface BuyerStatement {
  id: string;
  statement_number: string;
  generated_at: string;
  total_amount: number;
  payment_status: string;
  paid_at: string | null;
  auction_id: string;
  auctions?: {
    auction_name: string;
    auction_date: string;
  };
}

interface SellerLot {
  id: string;
  lot_number: string;
  auction_date: string;
  stock_type: string;
  total_count: number;
  sold_price: number | null;
  seller_commission_amount: number | null;
  seller_payment_status: string;
  auction_id: string;
  auctions?: {
    auction_name: string;
  };
}

interface StatementsViewProps {
  customerId: string;
}

export default function StatementsView({ customerId }: StatementsViewProps) {
  const [buyerStatements, setBuyerStatements] = useState<BuyerStatement[]>([]);
  const [sellerLots, setSellerLots] = useState<SellerLot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatements();
  }, [customerId]);

  const fetchStatements = async () => {
    try {
      setLoading(true);

      // Fetch buyer statements
      const { data: buyerData, error: buyerError } = await supabase
        .from("buyer_statements")
        .select(`
          *,
          auctions (
            auction_name,
            auction_date
          )
        `)
        .eq("customer_id", customerId)
        .order("generated_at", { ascending: false });

      if (buyerError) throw buyerError;

      // Fetch seller lots (as seller statements)
      const { data: sellerData, error: sellerError } = await supabase
        .from("auction_lots")
        .select(`
          *,
          auctions (
            auction_name
          )
        `)
        .eq("seller_id", customerId)
        .not("sold_price", "is", null)
        .order("auction_date", { ascending: false });

      if (sellerError) throw sellerError;

      setBuyerStatements(buyerData || []);
      setSellerLots(sellerData || []);
    } catch (error: any) {
      console.error("Error fetching statements:", error);
      toast.error("Failed to load statements");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBuyerStatement = async (statementId: string, statementNumber: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("generate-buyer-statement", {
        body: { statementId },
      });

      if (error) throw error;

      // Create a blob from the PDF data
      const blob = new Blob([Uint8Array.from(atob(data.pdf), c => c.charCodeAt(0))], {
        type: "application/pdf",
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `buyer-statement-${statementNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Statement downloaded");
    } catch (error: any) {
      console.error("Error downloading statement:", error);
      toast.error("Failed to download statement");
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge variant="default" className="bg-primary">
            <CheckCircle className="mr-1 h-3 w-3" />
            Paid
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      case "unpaid":
        return (
          <Badge variant="destructive">
            <AlertCircle className="mr-1 h-3 w-3" />
            Unpaid
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading statements...</p>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          My Statements
        </CardTitle>
        <CardDescription>
          View and download your buyer and seller statements
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="buyer" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="buyer">
              Buyer Statements ({buyerStatements.length})
            </TabsTrigger>
            <TabsTrigger value="seller">
              Seller Statements ({sellerLots.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="buyer" className="space-y-4">
            {buyerStatements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No buyer statements found</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Statement #</TableHead>
                      <TableHead>Auction</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {buyerStatements.map((statement) => (
                      <TableRow key={statement.id}>
                        <TableCell className="font-mono font-medium">
                          {statement.statement_number}
                        </TableCell>
                        <TableCell>
                          {statement.auctions?.auction_name || "N/A"}
                        </TableCell>
                        <TableCell>
                          {new Date(statement.generated_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          €{Number(statement.total_amount).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>{getPaymentStatusBadge(statement.payment_status)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleDownloadBuyerStatement(statement.id, statement.statement_number)
                            }
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="seller" className="space-y-4">
            {sellerLots.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No seller statements found</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lot #</TableHead>
                      <TableHead>Auction</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Stock Type</TableHead>
                      <TableHead className="text-right">Head Count</TableHead>
                      <TableHead className="text-right">Sale Price</TableHead>
                      <TableHead className="text-right">Commission</TableHead>
                      <TableHead className="text-right">Net Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sellerLots.map((lot) => {
                      const salePrice = Number(lot.sold_price || 0);
                      const commission = Number(lot.seller_commission_amount || 0);
                      const netAmount = salePrice - commission;

                      return (
                        <TableRow key={lot.id}>
                          <TableCell className="font-mono font-medium">
                            {lot.lot_number}
                          </TableCell>
                          <TableCell>
                            {lot.auctions?.auction_name || "N/A"}
                          </TableCell>
                          <TableCell>
                            {new Date(lot.auction_date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{lot.stock_type}</TableCell>
                          <TableCell className="text-right">{lot.total_count}</TableCell>
                          <TableCell className="text-right">
                            €{salePrice.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            €{commission.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            €{netAmount.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell>{getPaymentStatusBadge(lot.seller_payment_status)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
