import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Building2 } from "lucide-react";

export default function CustomerRegistration() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    businessName: "",
    contactName: "",
    email: "",
    phone: "",
    address: "",
    customerType: "buyer",
    herdNumber: "",
    flockNumber: "",
    picNumber: "",
    vatRegistered: false,
    preferredPaymentMethod: "bank_transfer",
    notificationMethod: "in_app",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Create customer record (will be pending approval)
      const { data: customer, error: customerError } = await supabase
        .from("customers")
        .insert({
          business_name: formData.businessName,
          contact_name: formData.contactName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          customer_type: formData.customerType,
          herd_number: formData.herdNumber || null,
          flock_number: formData.flockNumber || null,
          pic_number: formData.picNumber || null,
          vat_registered: formData.vatRegistered,
          preferred_payment_method: formData.preferredPaymentMethod,
          notification_method: formData.notificationMethod,
          account_status: "pending",
        })
        .select()
        .single();

      if (customerError) throw customerError;

      toast.success("Registration submitted!", {
        description: "Your account is pending approval. You'll be notified once approved.",
      });

      navigate("/");
    } catch (error: any) {
      toast.error("Registration failed", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl">Customer Registration</CardTitle>
              <CardDescription>Register for an auction account</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Basic Information</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input
                    id="businessName"
                    required
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="contactName">Contact Name</Label>
                  <Input
                    id="contactName"
                    value={formData.contactName}
                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="customerType">Account Type *</Label>
                  <Select
                    value={formData.customerType}
                    onValueChange={(value) => setFormData({ ...formData, customerType: value })}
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
              </div>
            </div>

            {/* Contact Details */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Contact Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Livestock Details */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Livestock Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="herdNumber">Herd Number</Label>
                  <Input
                    id="herdNumber"
                    value={formData.herdNumber}
                    onChange={(e) => setFormData({ ...formData, herdNumber: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="flockNumber">Flock Number</Label>
                  <Input
                    id="flockNumber"
                    value={formData.flockNumber}
                    onChange={(e) => setFormData({ ...formData, flockNumber: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <Label htmlFor="picNumber">PIC Number</Label>
                  <Input
                    id="picNumber"
                    value={formData.picNumber}
                    onChange={(e) => setFormData({ ...formData, picNumber: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Preferences */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Preferences</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentMethod">Preferred Payment Method</Label>
                  <Select
                    value={formData.preferredPaymentMethod}
                    onValueChange={(value) => setFormData({ ...formData, preferredPaymentMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notificationMethod">Notification Method</Label>
                  <Select
                    value={formData.notificationMethod}
                    onValueChange={(value) => setFormData({ ...formData, notificationMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_app">In-App</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="push">Push Notification</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="vatRegistered"
                      checked={formData.vatRegistered}
                      onCheckedChange={(checked) => 
                        setFormData({ ...formData, vatRegistered: checked as boolean })
                      }
                    />
                    <Label htmlFor="vatRegistered" className="cursor-pointer">
                      VAT Registered
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? "Submitting..." : "Submit Registration"}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/auth")}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
