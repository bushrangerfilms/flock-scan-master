import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Search, UserPlus, Edit, Trash2, CheckCircle, XCircle, CreditCard } from "lucide-react";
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
  address_line1: string | null;
  address_line2: string | null;
  town: string | null;
  county: string | null;
  eircode: string | null;
  customer_type: string;
  account_status: string;
  preferred_payment_method: string | null;
  bank_account_name: string | null;
  iban: string | null;
  dept_of_agr_verified: boolean;
  aims_approved_cattle: boolean;
  aims_approved_sheep: boolean;
  ifa_eu_fund_contributor: boolean;
  vat_registered: boolean;
  stripe_customer_id: string | null;
  notes: string | null;
  created_at: string;
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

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

  const handleEnableStripe = async (customer: Customer) => {
    if (!customer.email) {
      toast.error("Cannot enable Stripe", {
        description: "Customer must have an email address",
      });
      return;
    }

    if (customer.stripe_customer_id) {
      toast.info("Stripe already enabled for this customer");
      return;
    }

    try {
      // Call edge function to create Stripe customer
      const { data, error } = await supabase.functions.invoke('create-stripe-customer', {
        body: {
          customerId: customer.id,
          email: customer.email,
          name: customer.business_name,
        }
      });

      if (error) throw error;

      toast.success("Stripe enabled", {
        description: `Customer can now pay online via Stripe`,
      });

      fetchCustomers();
    } catch (error: any) {
      toast.error("Failed to enable Stripe", {
        description: error.message,
      });
    }
  };

  const handleStatusChange = async (customerId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("customers")
        .update({ account_status: status })
        .eq("id", customerId);

      if (error) throw error;

      toast.success(`Customer ${status}`);
      fetchCustomers();
    } catch (error: any) {
      toast.error(`Failed to update customer status`, {
        description: error.message,
      });
    }
  };

  const handleDeleteClick = (customerId: string) => {
    setCustomerToDelete(customerId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!customerToDelete) return;

    try {
      const { error } = await supabase
        .from("customers")
        .delete()
        .eq("id", customerToDelete);

      if (error) throw error;

      toast.success("Customer deleted successfully");
      fetchCustomers();
    } catch (error: any) {
      toast.error("Failed to delete customer", {
        description: error.message,
      });
    } finally {
      setDeleteDialogOpen(false);
      setCustomerToDelete(null);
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

  const renderCustomerTable = (customerList: Customer[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Full Name</TableHead>
          <TableHead>Phone / Email</TableHead>
          <TableHead>Herd Number</TableHead>
          <TableHead>Sheep Designator</TableHead>
          <TableHead>Approvals</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customerList.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
              No customers found
            </TableCell>
          </TableRow>
        ) : (
          customerList.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>
                <div className="font-medium">{customer.business_name}</div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {customer.phone && <div>{customer.phone}</div>}
                  {customer.email && <div className="text-muted-foreground">{customer.email}</div>}
                </div>
              </TableCell>
              <TableCell>{customer.herd_number || "-"}</TableCell>
              <TableCell>{customer.flock_number || "-"}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {customer.aims_approved_cattle && (
                    <Badge variant="outline" className="text-xs">AIMS Cattle</Badge>
                  )}
                  {customer.aims_approved_sheep && (
                    <Badge variant="outline" className="text-xs">AIMS Sheep</Badge>
                  )}
                  {customer.ifa_eu_fund_contributor && (
                    <Badge variant="outline" className="text-xs">IFA/EU</Badge>
                  )}
                  {customer.vat_registered && (
                    <Badge variant="outline" className="text-xs">VAT</Badge>
                  )}
                  {!customer.aims_approved_cattle && !customer.aims_approved_sheep && 
                   !customer.ifa_eu_fund_contributor && !customer.vat_registered && (
                    <span className="text-muted-foreground text-sm">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(customer.account_status)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  {customer.account_status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(customer.id, "approved")}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(customer.id, "rejected")}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </>
                  )}
                  {customer.account_status === "approved" && customer.customer_type !== "seller" && !customer.stripe_customer_id && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEnableStripe(customer)}
                      title="Enable online payments"
                    >
                      <CreditCard className="h-4 w-4 mr-1" />
                      Enable Stripe
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => handleEdit(customer)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteClick(customer.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Customer Management</h1>
          <p className="text-muted-foreground mt-1">Manage buyers and sellers</p>
        </div>
        <Button onClick={handleAddNew}>
          <UserPlus className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, herd number, PIC, email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 max-w-md"
        />
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All Customers ({filteredCustomers.length})
          </TabsTrigger>
          <TabsTrigger value="requests">
            New Customer Requests ({pendingCustomers.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({activeCustomers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>All Customers</CardTitle>
              <CardDescription>Complete list of all registered customers</CardDescription>
            </CardHeader>
            <CardContent>
              {renderCustomerTable(filteredCustomers)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle>New Customer Requests</CardTitle>
              <CardDescription>
                Review and approve customer registration requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderCustomerTable(pendingCustomers)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved">
          <Card>
            <CardHeader>
              <CardTitle>Approved Customers</CardTitle>
              <CardDescription>Active customer accounts</CardDescription>
            </CardHeader>
            <CardContent>
              {renderCustomerTable(activeCustomers)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CustomerDialog
        open={isDialogOpen}
        onClose={handleDialogClose}
        customer={selectedCustomer}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
