import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export default function CustomerPortalPreview() {
  const navigate = useNavigate();
  
  // Mock customer data for preview
  const [settings, setSettings] = useState({
    business_name: "Example Farm Ltd",
    email: "customer@example.com",
    contact_name: "John Doe",
    phone: "+353 86 123 4567",
    address: "123 Farm Road, County Cork",
    notification_method: "email",
    preferred_payment_method: "bank_transfer",
    // Bank details for receiving payments
    bank_account_name: "Example Farm Ltd",
    bank_account_number: "12345678",
    bank_sort_code: "90-12-34",
    // Stripe payment status
    stripe_enabled: false,
    // Registration flags
    ifa_eu_fund_contributor: false,
    vat_registered: false,
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Banner */}
      <div className="sticky top-0 z-50 border-b bg-yellow-50 dark:bg-yellow-950/20">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Alert className="flex-1 mr-4 border-yellow-200 dark:border-yellow-800">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You are viewing the customer portal as an administrator
            </AlertDescription>
          </Alert>
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard")}
            className="shrink-0"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Admin View
          </Button>
        </div>
      </div>

      {/* Customer Profile UI Preview */}
      <div className="container mx-auto p-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>This is what customers see when logged in</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="businessName">Business Name</Label>
                <Input
                  id="businessName"
                  value={settings.business_name}
                  onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Contact the mart to change business name
                </p>
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Contact the mart to change email
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="contactName">Contact Name</Label>
                <Input
                  id="contactName"
                  value={settings.contact_name}
                  onChange={(e) => setSettings({ ...settings, contact_name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold">Registration & Preferences</h3>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="ifaEuFund"
                  checked={settings.ifa_eu_fund_contributor}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, ifa_eu_fund_contributor: checked as boolean })
                  }
                />
                <Label 
                  htmlFor="ifaEuFund"
                  className="text-sm font-normal cursor-pointer"
                >
                  IFA/EU Fund Contributor
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="vatRegistered"
                  checked={settings.vat_registered}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, vat_registered: checked as boolean })
                  }
                />
                <Label 
                  htmlFor="vatRegistered"
                  className="text-sm font-normal cursor-pointer"
                >
                  VAT Registered
                </Label>
              </div>

              <div>
                <Label htmlFor="notificationMethod">Notification Method</Label>
                <Select
                  value={settings.notification_method}
                  onValueChange={(value) => setSettings({ ...settings, notification_method: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_app">In-App Notifications</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="push">Push Notifications</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="paymentMethod">Preferred Payment Method</Label>
                <Select
                  value={settings.preferred_payment_method}
                  onValueChange={(value) => setSettings({ ...settings, preferred_payment_method: value })}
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
            </div>

            {/* Receive Payments Section */}
            <div className="space-y-4 pt-4 border-t">
              <div>
                <h3 className="font-semibold">Receive Payments</h3>
                <p className="text-sm text-muted-foreground">Bank details for receiving payments from the mart</p>
              </div>

              <div>
                <Label htmlFor="bankAccountName">Account Name</Label>
                <Input
                  id="bankAccountName"
                  value={settings.bank_account_name}
                  onChange={(e) => setSettings({ ...settings, bank_account_name: e.target.value })}
                  placeholder="Account holder name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bankAccountNumber">Account Number</Label>
                  <Input
                    id="bankAccountNumber"
                    value={settings.bank_account_number}
                    onChange={(e) => setSettings({ ...settings, bank_account_number: e.target.value })}
                    placeholder="12345678"
                  />
                </div>

                <div>
                  <Label htmlFor="bankSortCode">Sort Code</Label>
                  <Input
                    id="bankSortCode"
                    value={settings.bank_sort_code}
                    onChange={(e) => setSettings({ ...settings, bank_sort_code: e.target.value })}
                    placeholder="90-12-34"
                  />
                </div>
              </div>
            </div>

            {/* Make Payments Section */}
            <div className="space-y-4 pt-4 border-t">
              <div>
                <h3 className="font-semibold">Make Payments</h3>
                <p className="text-sm text-muted-foreground">Secure card payments powered by Stripe</p>
              </div>

              {settings.stripe_enabled ? (
                <div className="rounded-lg border bg-muted/50 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-12 rounded bg-background border flex items-center justify-center">
                        <span className="text-xs font-bold">VISA</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">•••• •••• •••• 4242</p>
                        <p className="text-xs text-muted-foreground">Expires 12/25</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Update Card
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Card details are securely stored by Stripe
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    Online payments not enabled for your account
                  </p>
                  <Button variant="outline" size="sm" disabled>
                    Add Payment Method
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Contact the mart to enable online payments
                  </p>
                </div>
              )}
            </div>

            <Button disabled className="w-full">
              Save Changes (Preview Only)
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
