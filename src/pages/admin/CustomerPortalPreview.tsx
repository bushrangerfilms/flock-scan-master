import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CustomerPortal from "@/pages/CustomerPortal";
import CustomerRegistration from "@/pages/CustomerRegistration";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export default function CustomerPortalPreview() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hasCustomerAccount, setHasCustomerAccount] = useState<boolean | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);

  useEffect(() => {
    const checkCustomerAccount = async () => {
      if (!user?.email) {
        setHasCustomerAccount(false);
        return;
      }

      const { data, error } = await supabase
        .from("customers")
        .select("id")
        .eq("email", user.email)
        .maybeSingle();

      setHasCustomerAccount(!!data);
      if (!data) {
        setShowRegistration(false);
      }
    };

    checkCustomerAccount();
  }, [user]);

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

      {/* Customer Portal Content */}
      {hasCustomerAccount === null ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      ) : hasCustomerAccount ? (
        <CustomerPortal />
      ) : showRegistration ? (
        <div className="container mx-auto px-4 py-8">
          <CustomerRegistration />
        </div>
      ) : (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>No Customer Account Found</CardTitle>
              <CardDescription>
                The current user ({user?.email}) doesn't have a customer account linked.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                As an admin viewing the customer portal, you can:
              </p>
              <div className="space-y-2">
                <Button onClick={() => setShowRegistration(true)} className="w-full">
                  Create New Customer Account
                </Button>
                <Button variant="outline" onClick={() => navigate("/customers")} className="w-full">
                  Manage Existing Customers
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
