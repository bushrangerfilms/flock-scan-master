import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { ShoppingCart, FileText, Bell, History, CreditCard } from "lucide-react";
import { BuyerNotifications } from "@/components/BuyerNotifications";

interface CustomerData {
  id: string;
  business_name: string;
  account_status: string;
  stripe_enabled: boolean;
}

interface WonLot {
  id: string;
  lot_number: string;
  stock_type: string;
  total_count: number;
  sold_price: number;
  buyer_payment_status: string;
  auction: {
    auction_name: string;
    auction_date: string;
  };
}

interface Statement {
  id: string;
  statement_number: string;
  total_amount: number;
  payment_status: string;
  generated_at: string;
  auction: {
    auction_name: string;
  };
}

export default function CustomerPortal() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [wonLots, setWonLots] = useState<WonLot[]>([]);
  const [statements, setStatements] = useState<Statement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.email) {
      fetchCustomerData();
    }
  }, [user]);

  const fetchCustomerData = async () => {
    if (!user?.email) return;

    try {
      // Fetch customer profile
      const { data: customerData, error: customerError } = await supabase
        .from("customers")
        .select("id, business_name, account_status, stripe_enabled")
        .eq("email", user.email)
        .maybeSingle();

      if (customerError) throw customerError;

      if (!customerData) {
        toast.error("No customer account found", {
          description: "Please contact support or register for an account.",
        });
        return;
      }

      setCustomer(customerData);

      // Fetch won lots
      const { data: lotsData, error: lotsError } = await supabase
        .from("auction_lots")
        .select(`
          id,
          lot_number,
          stock_type,
          total_count,
          sold_price,
          buyer_payment_status,
          auctions!inner(auction_name, auction_date)
        `)
        .eq("buyer_id", customerData.id)
        .eq("sale_status", "sold")
        .order("created_at", { ascending: false });

      if (lotsError) throw lotsError;

      setWonLots(lotsData?.map(lot => ({
        ...lot,
        auction: lot.auctions
      })) || []);

      // Fetch buyer statements
      const { data: statementsData, error: statementsError } = await supabase
        .from("buyer_statements")
        .select(`
          id,
          statement_number,
          total_amount,
          payment_status,
          generated_at,
          auctions!inner(auction_name)
        `)
        .eq("customer_id", customerData.id)
        .order("generated_at", { ascending: false });

      if (statementsError) throw statementsError;

      setStatements(statementsData?.map(stmt => ({
        ...stmt,
        auction: stmt.auctions
      })) || []);

    } catch (error: any) {
      console.error("Error fetching customer data:", error);
      toast.error("Failed to load customer data");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your account...</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Customer Account</CardTitle>
            <CardDescription>
              Your account is not linked to a customer profile. Please contact support or register.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      paid: "default",
      unpaid: "secondary",
      partial: "destructive",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  const pendingLots = wonLots.filter(lot => lot.buyer_payment_status !== "paid");
  const paidLots = wonLots.filter(lot => lot.buyer_payment_status === "paid");
  const pendingStatements = statements.filter(stmt => stmt.payment_status === "pending");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Customer Portal</h1>
              <p className="text-muted-foreground mt-1">Welcome, {customer.business_name}</p>
            </div>
            <Badge variant={customer.account_status === "approved" ? "default" : "secondary"}>
              {customer.account_status}
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Won Lots</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{wonLots.length}</div>
              <p className="text-xs text-muted-foreground">Total lots won</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Payment</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingLots.length}</div>
              <p className="text-xs text-muted-foreground">Lots awaiting payment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Statements</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statements.length}</div>
              <p className="text-xs text-muted-foreground">Total statements</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Online Payments</CardTitle>
              <Badge variant={customer.stripe_enabled ? "default" : "outline"}>
                {customer.stripe_enabled ? "Enabled" : "Disabled"}
              </Badge>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {customer.stripe_enabled 
                  ? "Pay instantly online" 
                  : "Contact office to enable"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Notifications */}
        <BuyerNotifications customerId={customer.id} />

        {/* Tabs */}
        <Tabs defaultValue="lots" className="space-y-4">
          <TabsList>
            <TabsTrigger value="lots">My Lots ({wonLots.length})</TabsTrigger>
            <TabsTrigger value="statements">Statements ({statements.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="lots">
            <Card>
              <CardHeader>
                <CardTitle>Won Lots</CardTitle>
                <CardDescription>Lots you've purchased at auction</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lot #</TableHead>
                      <TableHead>Auction</TableHead>
                      <TableHead>Stock Type</TableHead>
                      <TableHead>Count</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Payment Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {wonLots.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No lots won yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      wonLots.map((lot) => (
                        <TableRow key={lot.id}>
                          <TableCell className="font-medium">{lot.lot_number}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{lot.auction.auction_name}</div>
                              <div className="text-muted-foreground">
                                {new Date(lot.auction.auction_date).toLocaleDateString()}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{lot.stock_type}</TableCell>
                          <TableCell>{lot.total_count}</TableCell>
                          <TableCell>€{lot.sold_price?.toLocaleString()}</TableCell>
                          <TableCell>{getPaymentStatusBadge(lot.buyer_payment_status || "unpaid")}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="statements">
            <Card>
              <CardHeader>
                <CardTitle>Buyer Statements</CardTitle>
                <CardDescription>Payment statements for your purchases</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Statement #</TableHead>
                      <TableHead>Auction</TableHead>
                      <TableHead>Generated</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {statements.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No statements yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      statements.map((stmt) => (
                        <TableRow key={stmt.id}>
                          <TableCell className="font-medium">{stmt.statement_number}</TableCell>
                          <TableCell>{stmt.auction.auction_name}</TableCell>
                          <TableCell>
                            {new Date(stmt.generated_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="font-semibold">
                            €{stmt.total_amount.toLocaleString()}
                          </TableCell>
                          <TableCell>{getPaymentStatusBadge(stmt.payment_status)}</TableCell>
                          <TableCell>
                            {stmt.payment_status === "pending" && customer.stripe_enabled && (
                              <Button size="sm" asChild>
                                <Link to={`/pay-statement/${stmt.id}`}>Pay Now</Link>
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
