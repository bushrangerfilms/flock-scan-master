import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Mail, Check } from "lucide-react";

interface CustomerSettings {
  id: string;
  business_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  notification_method: string;
  preferred_payment_method: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  bank_sort_code: string | null;
  stripe_enabled: boolean;
  ifa_eu_fund_contributor: boolean;
  vat_registered: boolean;
}

export default function CustomerPortal() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [settings, setSettings] = useState<CustomerSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  useEffect(() => {
    if (user?.email) {
      fetchSettings();
    } else {
      setIsLoadingSettings(false);
    }
  }, [user]);

  const fetchSettings = async () => {
    if (!user?.email) return;

    try {
      const { data, error } = await supabase
        .from("customers")
        .select("id, business_name, contact_name, email, phone, address, notification_method, preferred_payment_method, bank_account_name, bank_account_number, bank_sort_code, stripe_enabled, ifa_eu_fund_contributor, vat_registered")
        .eq("email", user.email)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setSettings(data);
      }
    } catch (error: any) {
      console.error("Error fetching settings:", error);
      toast.error("Failed to load settings");
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.functions.invoke("send-otp", {
        body: { email },
      });

      if (error) throw error;

      toast.success("Code sent!", {
        description: "Check your email for the verification code.",
      });
      setOtpSent(true);
    } catch (error: any) {
      toast.error("Failed to send code", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter the verification code");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-otp", {
        body: { email, code: otp },
      });

      if (error) throw error;

      const { access_token, refresh_token } = data;
      const { error: sessionError } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });

      if (sessionError) throw sessionError;

      toast.success("Login successful!");
    } catch (error: any) {
      toast.error("Verification failed", {
        description: error.message || "Invalid or expired code.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("customers")
        .update({
          contact_name: settings.contact_name,
          phone: settings.phone,
          address: settings.address,
          notification_method: settings.notification_method,
          preferred_payment_method: settings.preferred_payment_method,
          bank_account_name: settings.bank_account_name,
          bank_account_number: settings.bank_account_number,
          bank_sort_code: settings.bank_sort_code,
          ifa_eu_fund_contributor: settings.ifa_eu_fund_contributor,
          vat_registered: settings.vat_registered,
        })
        .eq("id", settings.id);

      if (error) throw error;
      toast.success("Settings saved successfully");
    } catch (error: any) {
      toast.error("Failed to save settings", {
        description: error.message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // If user is logged in, show account settings
  if (user) {
    if (isLoadingSettings) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your account...</p>
          </div>
        </div>
      );
    }

    if (!settings) {
      return (
        <div className="flex items-center justify-center min-h-screen p-6">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle>No Customer Account</CardTitle>
              <CardDescription>
                Your email is not linked to a customer account. Please contact the mart.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="container mx-auto px-6 py-6">
            <div>
              <h1 className="text-3xl font-bold">My Account</h1>
              <p className="text-muted-foreground mt-1">{settings.business_name}</p>
            </div>
          </div>
        </div>

        <div className="container mx-auto p-6 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Update your contact details and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input
                    id="businessName"
                    value={settings.business_name}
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
                    value={settings.email || ""}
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
                    value={settings.contact_name || ""}
                    onChange={(e) => setSettings({ ...settings, contact_name: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={settings.phone || ""}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={settings.address || ""}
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
                    value={settings.preferred_payment_method || "bank_transfer"}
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
                    value={settings.bank_account_name || ""}
                    onChange={(e) => setSettings({ ...settings, bank_account_name: e.target.value })}
                    placeholder="Account holder name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="bankAccountNumber">Account Number</Label>
                    <Input
                      id="bankAccountNumber"
                      value={settings.bank_account_number || ""}
                      onChange={(e) => setSettings({ ...settings, bank_account_number: e.target.value })}
                      placeholder="12345678"
                    />
                  </div>

                  <div>
                    <Label htmlFor="bankSortCode">Sort Code</Label>
                    <Input
                      id="bankSortCode"
                      value={settings.bank_sort_code || ""}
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

              <Button onClick={handleSave} disabled={isSaving} className="w-full">
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Not logged in - show login form
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Customer Login</CardTitle>
          <CardDescription className="text-center">
            {otpSent ? "Enter the code sent to your email" : "Enter your email to receive a login code"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!otpSent ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                />
              </div>
              <Button onClick={handleSendOtp} disabled={isLoading} className="w-full">
                <Mail className="mr-2 h-4 w-4" />
                {isLoading ? "Sending..." : "Send Login Code"}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
                <InputOTP value={otp} onChange={setOtp} maxLength={6}>
                  <InputOTPGroup className="w-full justify-center">
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <Button onClick={handleVerifyOtp} disabled={isLoading || otp.length !== 6} className="w-full">
                <Check className="mr-2 h-4 w-4" />
                {isLoading ? "Verifying..." : "Verify Code"}
              </Button>
              <Button variant="ghost" onClick={() => setOtpSent(false)} className="w-full">
                Use Different Email
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
