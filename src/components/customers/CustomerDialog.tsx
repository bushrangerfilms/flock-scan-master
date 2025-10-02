import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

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
}

interface CustomerDialogProps {
  open: boolean;
  onClose: () => void;
  customer: Customer | null;
}

export function CustomerDialog({ open, onClose, customer }: CustomerDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    business_name: "",
    contact_name: "",
    email: "",
    phone: "",
    address: "",
    pic_number: "",
    herd_number: "",
    flock_number: "",
    customer_type: "both",
    preferred_payment_method: "in_person",
    bank_account_name: "",
    bank_account_number: "",
    bank_sort_code: "",
  });

  useEffect(() => {
    if (customer) {
      setFormData({
        business_name: customer.business_name || "",
        contact_name: customer.contact_name || "",
        email: customer.email || "",
        phone: customer.phone || "",
        address: customer.address || "",
        pic_number: customer.pic_number || "",
        herd_number: customer.herd_number || "",
        flock_number: customer.flock_number || "",
        customer_type: customer.customer_type || "both",
        preferred_payment_method: customer.preferred_payment_method || "in_person",
        bank_account_name: customer.bank_account_name || "",
        bank_account_number: customer.bank_account_number || "",
        bank_sort_code: customer.bank_sort_code || "",
      });
    } else {
      setFormData({
        business_name: "",
        contact_name: "",
        email: "",
        phone: "",
        address: "",
        pic_number: "",
        herd_number: "",
        flock_number: "",
        customer_type: "both",
        preferred_payment_method: "in_person",
        bank_account_name: "",
        bank_account_number: "",
        bank_sort_code: "",
      });
    }
  }, [customer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (customer) {
        // Update existing customer
        const { error } = await supabase
          .from("customers")
          .update(formData)
          .eq("id", customer.id);

        if (error) throw error;
        toast.success("Customer updated successfully");
      } else {
        // Create new customer
        const { error } = await supabase.from("customers").insert({
          ...formData,
          account_status: "pending",
          dept_of_agr_verified: false,
        });

        if (error) throw error;
        toast.success("Customer created successfully");
      }

      onClose();
    } catch (error: any) {
      console.error("Error saving customer:", error);
      toast.error("Failed to save customer", {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{customer ? "Edit Customer" : "Add New Customer"}</DialogTitle>
          <DialogDescription>
            {customer
              ? "Update customer information"
              : "Create a new customer account"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-medium">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="business_name">Business Name *</Label>
                <Input
                  id="business_name"
                  value={formData.business_name}
                  onChange={(e) => handleChange("business_name", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_name">Contact Name</Label>
                <Input
                  id="contact_name"
                  value={formData.contact_name}
                  onChange={(e) => handleChange("contact_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Farm Details */}
          <div className="space-y-4">
            <h3 className="font-medium">Farm Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pic_number">PIC Number</Label>
                <Input
                  id="pic_number"
                  value={formData.pic_number}
                  onChange={(e) => handleChange("pic_number", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="herd_number">Herd Number</Label>
                <Input
                  id="herd_number"
                  value={formData.herd_number}
                  onChange={(e) => handleChange("herd_number", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="flock_number">Flock Number</Label>
                <Input
                  id="flock_number"
                  value={formData.flock_number}
                  onChange={(e) => handleChange("flock_number", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Customer Type & Payment */}
          <div className="space-y-4">
            <h3 className="font-medium">Account Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer_type">Customer Type *</Label>
                <Select
                  value={formData.customer_type}
                  onValueChange={(value) => handleChange("customer_type", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="buyer">Buyer</SelectItem>
                    <SelectItem value="seller">Seller</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferred_payment_method">Preferred Payment Method</Label>
                <Select
                  value={formData.preferred_payment_method}
                  onValueChange={(value) => handleChange("preferred_payment_method", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stripe">Card (Stripe)</SelectItem>
                    <SelectItem value="in_person">In Person</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Bank Details (for sellers) */}
          {(formData.customer_type === "seller" || formData.customer_type === "both") && (
            <div className="space-y-4">
              <h3 className="font-medium">Bank Details (for seller payments)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bank_account_name">Account Name</Label>
                  <Input
                    id="bank_account_name"
                    value={formData.bank_account_name}
                    onChange={(e) => handleChange("bank_account_name", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bank_account_number">Account Number</Label>
                  <Input
                    id="bank_account_number"
                    value={formData.bank_account_number}
                    onChange={(e) => handleChange("bank_account_number", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bank_sort_code">Sort Code</Label>
                  <Input
                    id="bank_sort_code"
                    value={formData.bank_sort_code}
                    onChange={(e) => handleChange("bank_sort_code", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>{customer ? "Update Customer" : "Create Customer"}</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
