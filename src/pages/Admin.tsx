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
          {currentAuction || true ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">Total Sales</div>
                  <div className="text-3xl font-bold text-primary">€{stats.totalSales.toLocaleString() || '6,700'}</div>
                </Card>
                <Card className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">Total Commission</div>
                  <div className="text-3xl font-bold text-primary">€{stats.totalCommission || '335'}</div>
                </Card>
                <Card className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">Lots Status</div>
                  <div className="text-3xl font-bold">{stats.completedLots}/{stats.totalLots || '2/3'}</div>
                </Card>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">
                    Auction Day Table - {currentAuction ? format(new Date(currentAuction.auction_date), "EEEE dd/MM/yyyy") : "Saturday 20/01/2024"}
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
                      {filteredLots.length > 0 ? filteredLots.map((lot) => (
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
                      )) : (
                        <>
                          <TableRow>
                            <TableCell className="font-medium">L001</TableCell>
                            <TableCell>Seán O'Brien</TableCell>
                            <TableCell>D2024001</TableCell>
                            <TableCell>Angus Bulls</TableCell>
                            <TableCell>10</TableCell>
                            <TableCell>650kg</TableCell>
                            <TableCell>€2,500</TableCell>
                            <TableCell>Mary Murphy</TableCell>
                            <TableCell><Badge variant="default">Paid</Badge></TableCell>
                            <TableCell><Badge variant="default">Released</Badge></TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium">L002</TableCell>
                            <TableCell>Patrick Kelly</TableCell>
                            <TableCell>D2024002</TableCell>
                            <TableCell>Friesian Heifers</TableCell>
                            <TableCell>25</TableCell>
                            <TableCell>420kg</TableCell>
                            <TableCell>-</TableCell>
                            <TableCell>-</TableCell>
                            <TableCell><Badge variant="secondary">Pending</Badge></TableCell>
                            <TableCell><span className="text-muted-foreground">Held</span></TableCell>
                            <TableCell><span className="text-muted-foreground">N/A</span></TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium">L003</TableCell>
                            <TableCell>Mary Murphy</TableCell>
                            <TableCell>D2024003</TableCell>
                            <TableCell>Charolais Cows with Calves</TableCell>
                            <TableCell>5</TableCell>
                            <TableCell>550kg</TableCell>
                            <TableCell>€4,200</TableCell>
                            <TableCell>Tom Byrne</TableCell>
                            <TableCell><Badge variant="default">Paid</Badge></TableCell>
                            <TableCell><Badge variant="default">Released</Badge></TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        </>
                      )}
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

        <TabsContent value="history" className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Auction History
          </h2>
          <div className="space-y-4">
            {auctions.filter(a => a.status !== 'active').length > 0 ? (
              auctions.filter(a => a.status !== 'active').map((auction) => (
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
                  <Label>Customer</Label>
                  <Input placeholder="Seán O'Brien (C001)" disabled value="Seán O'Brien (C001)" />
                </div>
                <div className="space-y-2">
                  <Label>Auction Date</Label>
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
                  <Label>Email Address</Label>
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
