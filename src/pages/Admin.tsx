import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Calendar, Edit, Trash2, Plus, Search, Filter, Eye } from "lucide-react";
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
  stock_type: string;
  total_count: number;
  average_weight: string | null;
  sold_price: number | null;
  buyer_name: string | null;
  buyer_payment_status: string | null;
  seller_payment_status: string | null;
}

export default function Admin() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [auctionLots, setAuctionLots] = useState<AuctionLot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAuction, setSelectedAuction] = useState<Auction | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentAuction, setCurrentAuction] = useState<Auction | null>(null);
  const [formData, setFormData] = useState({
    auction_name: "",
    auction_date: "",
    location: "",
    status: "upcoming",
  });

  useEffect(() => {
    fetchAuctions();
    fetchCurrentAuction();
  }, []);

  useEffect(() => {
    if (currentAuction) {
      fetchAuctionLots(currentAuction.id);
    }
  }, [currentAuction]);

  const fetchAuctions = async () => {
    try {
      const { data, error } = await supabase
        .from("auctions")
        .select("*")
        .order("auction_date", { ascending: false });

      if (error) throw error;
      setAuctions(data || []);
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
        .eq("status", "active")
        .single();

      if (error && error.code !== 'PGRST116') throw error;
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

  const handleAddNew = () => {
    setSelectedAuction(null);
    setFormData({
      auction_name: "",
      auction_date: "",
      location: "",
      status: "upcoming",
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (auction: Auction) => {
    setSelectedAuction(auction);
    setFormData({
      auction_name: auction.auction_name,
      auction_date: auction.auction_date,
      location: auction.location || "",
      status: auction.status,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (auctionId: string) => {
    if (!confirm("Are you sure you want to delete this auction?")) return;

    try {
      const { error } = await supabase
        .from("auctions")
        .delete()
        .eq("id", auctionId);

      if (error) throw error;
      toast.success("Auction deleted");
      fetchAuctions();
    } catch (error: any) {
      toast.error("Failed to delete auction", {
        description: error.message,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (selectedAuction) {
        const { error } = await supabase
          .from("auctions")
          .update(formData)
          .eq("id", selectedAuction.id);

        if (error) throw error;
        toast.success("Auction updated");
      } else {
        const { error } = await supabase
          .from("auctions")
          .insert(formData);

        if (error) throw error;
        toast.success("Auction created");
      }

      setIsDialogOpen(false);
      fetchAuctions();
    } catch (error: any) {
      toast.error("Failed to save auction", {
        description: error.message,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      upcoming: "secondary",
      active: "default",
      completed: "outline",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  const getPaymentStatusBadge = (status: string | null) => {
    if (!status) return <span className="text-muted-foreground">-</span>;
    if (status === "paid") return <Badge variant="default">Paid</Badge>;
    if (status === "pending") return <Badge variant="secondary">Pending</Badge>;
    return <Badge variant="outline">{status}</Badge>;
  };

  const calculateStats = () => {
    const totalSales = auctionLots.reduce((sum, lot) => sum + (lot.sold_price || 0), 0);
    const totalCommission = 0; // Calculate based on commission rates
    const completedLots = auctionLots.filter(lot => lot.sold_price).length;
    const totalLots = auctionLots.length;

    return { totalSales, totalCommission, completedLots, totalLots };
  };

  const filteredLots = auctionLots.filter(lot =>
    lot.lot_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lot.seller_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lot.stock_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <Button onClick={handleAddNew} className="bg-primary">
          <Plus className="mr-2 h-4 w-4" />
          Create New Auction
        </Button>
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
                <Card className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">Total Sales</div>
                  <div className="text-3xl font-bold text-primary">€{stats.totalSales.toLocaleString()}</div>
                </Card>
                <Card className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">Total Commission</div>
                  <div className="text-3xl font-bold text-primary">€{stats.totalCommission}</div>
                </Card>
                <Card className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">Lots Status</div>
                  <div className="text-3xl font-bold">{stats.completedLots}/{stats.totalLots}</div>
                </Card>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">
                    Auction Day Table - {format(new Date(currentAuction.auction_date), "EEEE dd/MM/yyyy")}
                  </h2>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search lots..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 w-64"
                      />
                    </div>
                    <Button variant="outline" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Lot</TableHead>
                        <TableHead>Seller</TableHead>
                        <TableHead>Dispatch number</TableHead>
                        <TableHead>Stock type</TableHead>
                        <TableHead>Number of stock</TableHead>
                        <TableHead>Average Weight</TableHead>
                        <TableHead>Sold price</TableHead>
                        <TableHead>Buyer</TableHead>
                        <TableHead>Paid status</TableHead>
                        <TableHead>Released</TableHead>
                        <TableHead>Seller Statement</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLots.map((lot) => (
                        <TableRow key={lot.id}>
                          <TableCell className="font-medium">{lot.lot_number}</TableCell>
                          <TableCell>{lot.seller_name}</TableCell>
                          <TableCell>{lot.dispatch_number || "-"}</TableCell>
                          <TableCell>{lot.stock_type}</TableCell>
                          <TableCell>{lot.total_count}</TableCell>
                          <TableCell>{lot.average_weight || "-"}</TableCell>
                          <TableCell>{lot.sold_price ? `€${lot.sold_price.toLocaleString()}` : "-"}</TableCell>
                          <TableCell>{lot.buyer_name || "-"}</TableCell>
                          <TableCell>{getPaymentStatusBadge(lot.buyer_payment_status)}</TableCell>
                          <TableCell>
                            {lot.buyer_payment_status === "paid" ? (
                              <Badge variant="default">Released</Badge>
                            ) : (
                              <span className="text-muted-foreground">Held</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {lot.seller_payment_status === "paid" && (
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            )}
                            {!lot.seller_payment_status && <span className="text-muted-foreground">N/A</span>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">No active auction found</p>
              <Button onClick={handleAddNew}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Auction
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history">
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Auction Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auctions.filter(a => a.status !== 'active').map((auction) => (
                  <TableRow key={auction.id}>
                    <TableCell className="font-medium">{auction.auction_name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {format(new Date(auction.auction_date), "MMM dd, yyyy")}
                      </div>
                    </TableCell>
                    <TableCell>{auction.location || "-"}</TableCell>
                    <TableCell>{getStatusBadge(auction.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(auction)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(auction.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="statements">
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">Sales statements will appear here</p>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedAuction ? "Edit Auction" : "Create Auction"}</DialogTitle>
            <DialogDescription>
              {selectedAuction ? "Update auction details" : "Add a new auction"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="auction_name">Auction Name</Label>
              <Input
                id="auction_name"
                value={formData.auction_name}
                onChange={(e) => setFormData({ ...formData, auction_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auction_date">Date</Label>
              <Input
                id="auction_date"
                type="date"
                value={formData.auction_date}
                onChange={(e) => setFormData({ ...formData, auction_date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {selectedAuction ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
