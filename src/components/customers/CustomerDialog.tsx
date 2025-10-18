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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
  aims_approved_cattle: boolean;
  aims_approved_sheep: boolean;
  ifa_eu_fund_contributor: boolean;
  vat_registered: boolean;
  notes: string | null;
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
    address_line1: "",
    address_line2: "",
    town: "",
    county: "",
    eircode: "",
    pic_number: "",
    herd_number: "",
    flock_number: "",
    customer_type: "both",
    preferred_payment_method: "in_person",
    bank_account_name: "",
    iban: "",
    aims_approved_cattle: false,
    aims_approved_sheep: false,
    ifa_eu_fund_contributor: false,
    vat_registered: false,
    notes: "",
  });

  useEffect(() => {
    if (customer) {
      setFormData({
        business_name: customer.business_name || "",
        contact_name: customer.contact_name || "",
        email: customer.email || "",
        phone: customer.phone || "",
        address_line1: customer.address_line1 || "",
        address_line2: customer.address_line2 || "",
        town: customer.town || "",
        county: customer.county || "",
        eircode: customer.eircode || "",
        pic_number: customer.pic_number || "",
        herd_number: customer.herd_number || "",
        flock_number: customer.flock_number || "",
        customer_type: customer.customer_type || "both",
        preferred_payment_method: customer.preferred_payment_method || "in_person",
        bank_account_name: customer.bank_account_name || "",
        iban: customer.iban || "",
        aims_approved_cattle: customer.aims_approved_cattle || false,
        aims_approved_sheep: customer.aims_approved_sheep || false,
        ifa_eu_fund_contributor: customer.ifa_eu_fund_contributor || false,
        vat_registered: customer.vat_registered || false,
        notes: customer.notes || "",
      });
    } else {
      setFormData({
        business_name: "",
        contact_name: "",
        email: "",
        phone: "",
        address_line1: "",
        address_line2: "",
        town: "",
        county: "",
        eircode: "",
        pic_number: "",
        herd_number: "",
        flock_number: "",
        customer_type: "both",
        preferred_payment_method: "in_person",
        bank_account_name: "",
        iban: "",
        aims_approved_cattle: false,
        aims_approved_sheep: false,
        ifa_eu_fund_contributor: false,
        vat_registered: false,
        notes: "",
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
    if (field === "aims_approved_cattle" || field === "aims_approved_sheep" || 
        field === "ifa_eu_fund_contributor" || field === "vat_registered") {
      setFormData((prev) => ({ ...prev, [field]: value === "true" }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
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
            <div className="space-y-2">
              <Label htmlFor="business_name">Full Name *</Label>
              <Input
                id="business_name"
                placeholder="Enter customer name"
                value={formData.business_name}
                onChange={(e) => handleChange("business_name", e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  placeholder="+353 86 123 4567"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="customer@email.com"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="herd_number">Herd Number *</Label>
                <Input
                  id="herd_number"
                  placeholder="C001"
                  value={formData.herd_number}
                  onChange={(e) => handleChange("herd_number", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="flock_number">Sheep Designator Number *</Label>
                <Input
                  id="flock_number"
                  placeholder="D001"
                  value={formData.flock_number}
                  onChange={(e) => handleChange("flock_number", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Address</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="address_line1">Address Line 1</Label>
                  <Input
                    id="address_line1"
                    placeholder="e.g., Woodmount"
                    value={formData.address_line1}
                    onChange={(e) => handleChange("address_line1", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address_line2">Address Line 2</Label>
                  <Input
                    id="address_line2"
                    placeholder="e.g., Creagh"
                    value={formData.address_line2}
                    onChange={(e) => handleChange("address_line2", e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="town">Town/City</Label>
                  <Input
                    id="town"
                    placeholder="e.g., Gorey"
                    value={formData.town}
                    onChange={(e) => handleChange("town", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="county">County</Label>
                  <Input
                    id="county"
                    placeholder="e.g., Co. Wexford"
                    value={formData.county}
                    onChange={(e) => handleChange("county", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eircode">Eircode</Label>
                  <Input
                    id="eircode"
                    placeholder="e.g., Y25 XY12"
                    value={formData.eircode}
                    onChange={(e) => handleChange("eircode", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Approvals & Memberships */}
          <div className="space-y-4">
            <h3 className="font-medium">Approvals & Memberships</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="aims_approved_cattle"
                  checked={formData.aims_approved_cattle}
                  onCheckedChange={(checked) => 
                    handleChange("aims_approved_cattle", checked.toString())
                  }
                />
                <Label htmlFor="aims_approved_cattle" className="font-normal cursor-pointer">
                  AIMS Approved Cattle
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="aims_approved_sheep"
                  checked={formData.aims_approved_sheep}
                  onCheckedChange={(checked) => 
                    handleChange("aims_approved_sheep", checked.toString())
                  }
                />
                <Label htmlFor="aims_approved_sheep" className="font-normal cursor-pointer">
                  AIMS Approved Sheep
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="ifa_eu_fund_contributor"
                  checked={formData.ifa_eu_fund_contributor}
                  onCheckedChange={(checked) => 
                    handleChange("ifa_eu_fund_contributor", checked.toString())
                  }
                />
                <Label htmlFor="ifa_eu_fund_contributor" className="font-normal cursor-pointer">
                  IFA/EU Fund Contributor
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="vat_registered"
                  checked={formData.vat_registered}
                  onCheckedChange={(checked) => 
                    handleChange("vat_registered", checked.toString())
                  }
                />
                <Label htmlFor="vat_registered" className="font-normal cursor-pointer">
                  VAT Registered
                </Label>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes about the customer"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={3}
            />
          </div>

          {/* Hidden Advanced Fields - Customer Type & Payment */}
          <div className="hidden space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer_type">Customer Type</Label>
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

          {/* Submit */}
          <div className="flex gap-3 justify-end pt-4 border-t">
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
