import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Search, UserPlus, Edit, Check, X } from "lucide-react";
import { CustomerDialog } from "@/components/customers/CustomerDialog";

interface Customer {
  id: string;
  business_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  pic_number: string | null;
  herd_number: string | null;
  flock_number: string | null;
  address: string | null;
  customer_type: string;
  account_status: string;
  preferred_payment_method: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  bank_sort_code: string | null;
  dept_of_agr_verified: boolean;
  created_at: string;
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error("Failed to load customers");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (customerId: string) => {
    try {
      const { error } = await supabase
        .from("customers")
        .update({ account_status: "approved" })
        .eq("id", customerId);

      if (error) throw error;

      toast.success("Customer approved");
      fetchCustomers();
    } catch (error: any) {
      toast.error("Failed to approve customer", {
        description: error.message,
      });
    }
  };

  const handleReject = async (customerId: string) => {
    try {
      const { error } = await supabase
        .from("customers")
        .update({ account_status: "rejected" })
        .eq("id", customerId);

      if (error) throw error;

      toast.success("Customer rejected");
      fetchCustomers();
    } catch (error: any) {
      toast.error("Failed to reject customer", {
        description: error.message,
      });
    }
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setSelectedCustomer(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedCustomer(null);
    fetchCustomers();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      approved: "default",
      pending: "secondary",
      rejected: "destructive",
      suspended: "outline",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      buyer: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      seller: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      both: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    };
    return (
      <Badge className={colors[type] || ""} variant="outline">
        {type}
      </Badge>
    );
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.contact_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.pic_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCustomers = filteredCustomers.filter((c) => c.account_status === "pending");
  const activeCustomers = filteredCustomers.filter((c) => c.account_status !== "pending");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Customer Management</h1>
            <p className="text-muted-foreground">
              Total: {customers.length} customers ({pendingCustomers.length} pending approval)
            </p>
          </div>
          <Button onClick={handleAddNew}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add Customer
          </Button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Pending Approvals */}
        {pendingCustomers.length > 0 && (
          <Card className="mb-6 border-yellow-500">
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>
                {pendingCustomers.length} customer{pendingCustomers.length !== 1 ? "s" : ""} waiting for approval
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{customer.business_name}</p>
                      {getTypeBadge(customer.customer_type)}
                    </div>
                    {customer.contact_name && (
                      <p className="text-sm text-muted-foreground">{customer.contact_name}</p>
                    )}
                    <p className="text-sm text-muted-foreground">{customer.email}</p>
                    {customer.pic_number && (
                      <p className="text-sm text-muted-foreground">PIC: {customer.pic_number}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleEdit(customer)} variant="outline">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button size="sm" onClick={() => handleApprove(customer.id)} variant="default">
                      <Check className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleReject(customer.id)}
                      variant="destructive"
                    >
                      <X className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Active Customers */}
        <Card>
          <CardHeader>
            <CardTitle>All Customers</CardTitle>
            <CardDescription>{activeCustomers.length} active customers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeCustomers.map((customer) => (
              <div
                key={customer.id}
                className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{customer.business_name}</p>
                    {getTypeBadge(customer.customer_type)}
                    {getStatusBadge(customer.account_status)}
                    {customer.dept_of_agr_verified && (
                      <Badge variant="outline" className="bg-green-50">
                        Verified
                      </Badge>
                    )}
                  </div>
                  {customer.contact_name && (
                    <p className="text-sm text-muted-foreground">{customer.contact_name}</p>
                  )}
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    {customer.email && <span>{customer.email}</span>}
                    {customer.phone && <span>{customer.phone}</span>}
                  </div>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    {customer.pic_number && <span>PIC: {customer.pic_number}</span>}
                    {customer.herd_number && <span>Herd: {customer.herd_number}</span>}
                    {customer.flock_number && <span>Flock: {customer.flock_number}</span>}
                  </div>
                </div>
                <Button size="sm" onClick={() => handleEdit(customer)} variant="outline">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <CustomerDialog
          open={isDialogOpen}
          onClose={handleDialogClose}
          customer={selectedCustomer}
        />
      </div>
    </div>
  );
}
