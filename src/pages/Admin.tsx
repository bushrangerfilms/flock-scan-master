import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Calendar, Edit, Trash2, Plus, Search, Filter, Eye, Save, X } from "lucide-react";
import { format } from "date-fns";

interface Auction {
  id: string;
  auction_name: string;
  auction_date: string;
  location: string | null;
  status: string;
  created_at: string;
}

interface AuctionLot {
  id: string;
  lot_number: string;
  seller_name: string;
  dispatch_number: string | null;
  herd_number: string | null;
  stock_type: string;
  stock_type_code: string | null;
  total_count: number;
  average_weight: string | null;
  sold_price: number | null;
  buyer_name: string | null;
  buyer_payment_status: string | null;
  seller_payment_status: string | null;
  sale_status: string | null;
}

interface CommissionRate {
  stock_type_code: string;
  stock_type_name: string;
  buyer_commission_type: string;
  buyer_commission_amount: number;
  seller_commission_type: string;
  seller_commission_amount: number;
}

export default function Admin() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [auctionLots, setAuctionLots] = useState<AuctionLot[]>([]);
  const [commissionRates, setCommissionRates] = useState<CommissionRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [stockTypeFilter, setStockTypeFilter] = useState<string>("all");
  const [saleStatusFilter, setSaleStatusFilter] = useState<string>("all");
  const [currentAuction, setCurrentAuction] = useState<Auction | null>(null);
  const [editingLotId, setEditingLotId] = useState<string | null>(null);
  const [editedLot, setEditedLot] = useState<AuctionLot | null>(null);

  useEffect(() => {
    fetchAuctions();
    fetchCurrentAuction();
    fetchCommissionRates();
  }, []);

  useEffect(() => {
    if (currentAuction) {
      fetchAuctionLots(currentAuction.id);

      // Subscribe to realtime updates for auction lots
      const channel = supabase
        .channel('auction-lots-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'auction_lots',
            filter: `auction_id=eq.${currentAuction.id}`
          },
          () => {
            console.log('Auction lot changed, refreshing...');
            fetchAuctionLots(currentAuction.id);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [currentAuction]);

  const fetchCommissionRates = async () => {
    try {
      const { data, error } = await supabase
        .from("commission_rates")
        .select("*");

      if (error) throw error;
      setCommissionRates(data || []);
    } catch (error) {
      console.error("Error fetching commission rates:", error);
    }
  };

  const fetchAuctions = async () => {
    try {
      const { data, error } = await supabase
        .from("auctions")
        .select("*")
        .order("auction_date", { ascending: false });

      if (error) throw error;
      setAuctions(data || []);
      
      // Also update current auction state
      const activeAuction = data?.find(a => a.status === 'in_progress');
      setCurrentAuction(activeAuction || null);
    } catch (error) {
      console.error("Error fetching auctions:", error);
      toast.error("Failed to load auctions");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCurrentAuction = async () => {
    try {
      const { data, error } = await supabase
        .from("auctions")
        .select("*")
        .eq("status", "in_progress")
        .maybeSingle();

      if (error) throw error;
      setCurrentAuction(data);
    } catch (error) {
      console.error("Error fetching current auction:", error);
    }
  };

  const fetchAuctionLots = async (auctionId: string) => {
    try {
      const { data, error } = await supabase
        .from("auction_lots")
        .select("*")
        .eq("auction_id", auctionId)
        .order("lot_number", { ascending: true });

      if (error) throw error;
      setAuctionLots(data || []);
    } catch (error) {
      console.error("Error fetching auction lots:", error);
      toast.error("Failed to load auction lots");
    }
  };

  const handleCreateAuction = async () => {
    try {
      // Check if there's already an active auction
      const { data: existingAuction } = await supabase
        .from("auctions")
        .select("*")
        .eq("status", "in_progress")
        .maybeSingle();

      if (existingAuction) {
        toast.error("Cannot create new auction", {
          description: "Please close the current auction before creating a new one",
        });
        return;
      }

      const today = format(new Date(), "yyyy-MM-dd");
      const auctionName = format(new Date(), "EEEE dd/MM/yyyy");
      
      const { data, error } = await supabase
        .from("auctions")
        .insert({
          auction_date: today,
          auction_name: auctionName,
          status: "in_progress",
          location: null,
        })
        .select()
        .single();

      if (error) throw error;
      toast.success("Auction created for " + auctionName);
      setCurrentAuction(data);
      fetchAuctions();
    } catch (error: any) {
      console.error("Create auction error:", error);
      toast.error("Failed to create auction", {
        description: error.message,
      });
    }
  };

  const handleCloseAuction = async () => {
    if (!currentAuction) return;

    try {
      const { error } = await supabase
        .from("auctions")
        .update({ status: "completed" })
        .eq("id", currentAuction.id);

      if (error) throw error;

      toast.success("Auction closed successfully", {
        description: `${currentAuction.auction_name} has been moved to history`,
      });
      
      setCurrentAuction(null);
      fetchAuctions();
    } catch (error: any) {
      console.error("Close auction error:", error);
      toast.error("Failed to close auction", {
        description: error.message,
      });
    }
  };

  const handleEditLot = (lot: AuctionLot) => {
    setEditingLotId(lot.id);
    setEditedLot({ ...lot });
  };

  const handleCancelEdit = () => {
    setEditingLotId(null);
    setEditedLot(null);
  };

  const handleSaveLot = async () => {
    if (!editedLot) return;

    try {
      // Validate herd_number matches first 5 digits of dispatch_number if both exist
      if (editedLot.dispatch_number && editedLot.herd_number) {
        const expectedHerdNumber = editedLot.dispatch_number.substring(0, 5);
        if (editedLot.herd_number !== expectedHerdNumber) {
          toast.error("Herd number validation failed", {
            description: `Herd number must match first 5 digits of dispatch number (${expectedHerdNumber})`,
          });
          return;
        }
      }

      const { error } = await supabase
        .from("auction_lots")
        .update({
          lot_number: editedLot.lot_number,
          seller_name: editedLot.seller_name,
          dispatch_number: editedLot.dispatch_number,
          herd_number: editedLot.herd_number,
          stock_type: editedLot.stock_type,
          total_count: editedLot.total_count,
          average_weight: editedLot.average_weight,
          sold_price: editedLot.sold_price,
          buyer_name: editedLot.buyer_name,
        })
        .eq("id", editedLot.id);

      if (error) throw error;

      toast.success("Lot updated successfully");
      setEditingLotId(null);
      setEditedLot(null);
      if (currentAuction) {
        fetchAuctionLots(currentAuction.id);
      }
    } catch (error: any) {
      console.error("Error updating lot:", error);
      toast.error("Failed to update lot", {
        description: error.message,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
      upcoming: "secondary",
      in_progress: "default",
      completed: "outline",
      cancelled: "destructive",
    };
    const labels: Record<string, string> = {
      in_progress: "Active",
      upcoming: "Upcoming",
      completed: "Completed",
      cancelled: "Cancelled",
    };
    return <Badge variant={variants[status] || "outline"}>{labels[status] || status}</Badge>;
  };

  const getSaleStatusBadge = (status: string) => {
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

  const calculateCommission = (lot: AuctionLot): number => {
    if (!lot.sold_price || !lot.stock_type_code) return 0;
    
    const rate = commissionRates.find(r => r.stock_type_code === lot.stock_type_code);
    if (!rate) return 0;

    const buyerCommission = rate.buyer_commission_type === 'percentage' 
      ? (lot.sold_price * rate.buyer_commission_amount) / 100
      : rate.buyer_commission_amount;

    const sellerCommission = rate.seller_commission_type === 'percentage'
      ? (lot.sold_price * rate.seller_commission_amount) / 100
      : rate.seller_commission_amount;

    return buyerCommission + sellerCommission;
  };

  const calculateStats = () => {
    const soldLots = auctionLots.filter(lot => lot.sold_price);
    const totalSales = soldLots.reduce((sum, lot) => sum + (lot.sold_price || 0), 0);
    const totalCommission = soldLots.reduce((sum, lot) => sum + calculateCommission(lot), 0);
    const soldCount = soldLots.length;
    const pendingCount = auctionLots.filter(lot => !lot.sold_price || lot.sale_status === 'pending').length;
    const totalLots = auctionLots.length;

    return { totalSales, totalCommission, soldCount, pendingCount, totalLots };
  };

  const filteredLots = auctionLots.filter(lot => {
    const matchesSearch = lot.lot_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lot.seller_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lot.stock_type.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStockType = stockTypeFilter === "all" || lot.stock_type_code === stockTypeFilter;
    const matchesSaleStatus = saleStatusFilter === "all" || 
      (saleStatusFilter === "sold" && lot.sold_price) ||
      (saleStatusFilter === "pending" && (!lot.sold_price || lot.sale_status === 'pending'));

    return matchesSearch && matchesStockType && matchesSaleStatus;
  });

  const uniqueStockTypes = Array.from(new Set(auctionLots.map(lot => lot.stock_type_code).filter(Boolean)));

  const stats = calculateStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Auction Management</h1>
          <p className="text-muted-foreground">Manage auction events, track lots, and generate sales statements</p>
        </div>
        <div className="flex gap-2">
          {currentAuction && (
            <Button onClick={handleCloseAuction} variant="destructive">
              Close Current Auction
            </Button>
          )}
          <Button 
            onClick={handleCreateAuction} 
            className="bg-primary"
            disabled={!!currentAuction}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Auction
          </Button>
        </div>
      </div>

      <Tabs defaultValue="current" className="space-y-6">
        <TabsList>
          <TabsTrigger value="current">Current Auction</TabsTrigger>
          <TabsTrigger value="history">Auction History</TabsTrigger>
          <TabsTrigger value="statements">Sales Statements</TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="space-y-6">
          {currentAuction ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Sales</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-primary">€{stats.totalSales.toLocaleString()}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Commission</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-primary">€{stats.totalCommission.toLocaleString()}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Lots Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stats.soldCount}/{stats.totalLots}</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Auction Day Table - {currentAuction.auction_name}</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search lots..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9 w-64"
                        />
                      </div>
                      <select
                        value={saleStatusFilter}
                        onChange={(e) => setSaleStatusFilter(e.target.value)}
                        className="flex h-10 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="all">All Status</option>
                        <option value="sold">Sold</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[calc(100vh-450px)]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Lot</TableHead>
                          <TableHead>Seller</TableHead>
                          <TableHead>Dispatch number</TableHead>
                          <TableHead>Herd number</TableHead>
                          <TableHead>Stock type</TableHead>
                          <TableHead>Number of stock</TableHead>
                          <TableHead>Average Weight</TableHead>
                          <TableHead>Sold price</TableHead>
                          <TableHead>Buyer</TableHead>
                          <TableHead>Paid status</TableHead>
                          <TableHead>Released</TableHead>
                          <TableHead>Seller Statement</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredLots.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={13} className="text-center text-muted-foreground py-8">
                              No auction lots found
                            </TableCell>
                          </TableRow>
                        ) : (
                          filteredLots.map((lot) => {
                            const isEditing = editingLotId === lot.id;
                            const displayLot = isEditing && editedLot ? editedLot : lot;
                            const expectedHerdNumber = displayLot.dispatch_number?.substring(0, 5);
                            const herdNumberMismatch = displayLot.herd_number && expectedHerdNumber && displayLot.herd_number !== expectedHerdNumber;
                            
                            return (
                            <TableRow key={lot.id}>
                              <TableCell className="font-medium">
                                {isEditing ? (
                                  <Input
                                    value={displayLot.lot_number}
                                    onChange={(e) => setEditedLot({ ...displayLot, lot_number: e.target.value })}
                                    className="w-20"
                                  />
                                ) : (
                                  displayLot.lot_number
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    value={displayLot.seller_name}
                                    onChange={(e) => setEditedLot({ ...displayLot, seller_name: e.target.value })}
                                  />
                                ) : (
                                  displayLot.seller_name
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    value={displayLot.dispatch_number || ""}
                                    onChange={(e) => setEditedLot({ ...displayLot, dispatch_number: e.target.value })}
                                  />
                                ) : (
                                  displayLot.dispatch_number || "-"
                                )}
                              </TableCell>
                              <TableCell className={herdNumberMismatch ? "text-destructive font-semibold" : ""}>
                                {isEditing ? (
                                  <Input
                                    value={displayLot.herd_number || ""}
                                    onChange={(e) => setEditedLot({ ...displayLot, herd_number: e.target.value })}
                                    className={herdNumberMismatch ? "border-destructive" : ""}
                                  />
                                ) : (
                                  <>
                                    {displayLot.herd_number || "-"}
                                    {herdNumberMismatch && (
                                      <Badge variant="destructive" className="ml-2">Mismatch</Badge>
                                    )}
                                  </>
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    value={displayLot.stock_type}
                                    onChange={(e) => setEditedLot({ ...displayLot, stock_type: e.target.value })}
                                  />
                                ) : (
                                  displayLot.stock_type
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    type="number"
                                    value={displayLot.total_count}
                                    onChange={(e) => setEditedLot({ ...displayLot, total_count: parseInt(e.target.value) || 0 })}
                                    className="w-20"
                                  />
                                ) : (
                                  displayLot.total_count
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    value={displayLot.average_weight || ""}
                                    onChange={(e) => setEditedLot({ ...displayLot, average_weight: e.target.value })}
                                    className="w-24"
                                  />
                                ) : (
                                  displayLot.average_weight || "-"
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    type="number"
                                    value={displayLot.sold_price || ""}
                                    onChange={(e) => setEditedLot({ ...displayLot, sold_price: parseFloat(e.target.value) || null })}
                                    className="w-28"
                                  />
                                ) : (
                                  displayLot.sold_price ? `€${displayLot.sold_price.toLocaleString()}` : "-"
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    value={displayLot.buyer_name || ""}
                                    onChange={(e) => setEditedLot({ ...displayLot, buyer_name: e.target.value })}
                                  />
                                ) : (
                                  displayLot.buyer_name || "-"
                                )}
                              </TableCell>
                              <TableCell>
                                {displayLot.buyer_payment_status ? (
                                  <Badge variant={displayLot.buyer_payment_status === 'paid' ? 'default' : 'secondary'}>
                                    {displayLot.buyer_payment_status === 'paid' ? 'Paid' : 'Pending'}
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary">Pending</Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                {displayLot.seller_payment_status === 'paid' ? (
                                  <Badge variant="default">Released</Badge>
                                ) : (
                                  <Badge variant="secondary">Held</Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                <Button variant="ghost" size="sm">
                                  <Eye className="h-4 w-4 text-primary" />
                                  <span className="ml-2 text-primary">View</span>
                                </Button>
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="sm" onClick={handleSaveLot}>
                                      <Save className="h-4 w-4 text-green-600" />
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                                      <X className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                ) : (
                                  <Button variant="ghost" size="sm" onClick={() => handleEditLot(lot)}>
                                    <Edit className="h-4 w-4 text-primary" />
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                            );
                          })
                        )}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="p-12 text-center">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Active Auction</h3>
              <p className="text-muted-foreground mb-6">
                {auctions.some(a => a.status === 'completed') 
                  ? 'The previous auction has been closed. Create a new auction to continue.' 
                  : 'Create your first auction to start tracking lots and sales.'}
              </p>
              <Button onClick={handleCreateAuction} size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Create New Auction
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Auction History
          </h2>
          <div className="space-y-4">
            {auctions.filter(a => a.status !== 'in_progress').length > 0 ? (
              auctions.filter(a => a.status !== 'in_progress').map((auction) => (
                <Card key={auction.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{auction.auction_name}</h3>
                      <p className="text-sm text-muted-foreground">45 lots</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-primary">€67,200</div>
                      <p className="text-sm text-muted-foreground">Commission: €3,360</p>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <>
                <Card className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">Cattle Auction - 15/01/2024</h3>
                      <p className="text-sm text-muted-foreground">45 lots</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-primary">€67,200</div>
                      <p className="text-sm text-muted-foreground">Commission: €3,360</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">Sheep Auction - 10/01/2024</h3>
                      <p className="text-sm text-muted-foreground">38 lots</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-primary">€52,100</div>
                      <p className="text-sm text-muted-foreground">Commission: €2,605</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">Cattle Auction - 05/01/2024</h3>
                      <p className="text-sm text-muted-foreground">52 lots</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-primary">€78,900</div>
                      <p className="text-sm text-muted-foreground">Commission: €3,945</p>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="statements" className="space-y-6">
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Generate Sales Statement</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Customer</div>
                  <Input placeholder="Seán O'Brien (C001)" disabled value="Seán O'Brien (C001)" />
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Auction Date</div>
                  <Input type="date" disabled value="2024-01-20" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-semibold text-lg">Sales Statement</h3>
                  <p className="text-sm text-muted-foreground">Statement #ST-2024-001</p>
                </div>
                <Badge>Generated</Badge>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between">
                  <div>
                    <div className="font-semibold mb-1">Bill To:</div>
                    <div>Seán O'Brien</div>
                    <div className="text-sm text-muted-foreground">Customer ID: C001</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">Auction Date: 2024-01-20</div>
                    <div className="text-sm text-muted-foreground">Statement Date: 2025-10-02</div>
                  </div>
                </div>

                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Lot #</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">VAT (13.5%)</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>L005</TableCell>
                        <TableCell>3 Angus Bulls, 20-22 months</TableCell>
                        <TableCell className="text-right">€1,800</TableCell>
                        <TableCell className="text-right">€243</TableCell>
                        <TableCell className="text-right">€2,043</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>L012</TableCell>
                        <TableCell>8 Friesian Heifers, 16-18 months</TableCell>
                        <TableCell className="text-right">€2,400</TableCell>
                        <TableCell className="text-right">€324</TableCell>
                        <TableCell className="text-right">€2,724</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>€4,200</span>
                    </div>
                    <div className="flex justify-between">
                      <span>VAT Total:</span>
                      <span>€567</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Grand Total:</span>
                      <span className="text-primary">€4,767</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Email Address</div>
                  <Input type="email" value="sean.obrien@gmail.com" />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline">
                    <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download PDF
                  </Button>
                  <Button variant="outline">
                    <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print
                  </Button>
                  <Button>
                    <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Email
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
