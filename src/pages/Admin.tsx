import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Calendar, Edit, Trash2, Plus } from "lucide-react";
import { format } from "date-fns";

interface Auction {
  id: string;
  auction_name: string;
  auction_date: string;
  location: string | null;
  status: string;
  created_at: string;
}

export default function Admin() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAuction, setSelectedAuction] = useState<Auction | null>(null);
  const [formData, setFormData] = useState({
    auction_name: "",
    auction_date: "",
    location: "",
    status: "upcoming",
  });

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
    } catch (error) {
      console.error("Error fetching auctions:", error);
      toast.error("Failed to load auctions");
    } finally {
      setIsLoading(false);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Auctions</h1>
        <Button onClick={handleAddNew}>
          <Plus className="mr-2 h-4 w-4" />
          Create Auction
        </Button>
      </div>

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
            {auctions.map((auction) => (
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
