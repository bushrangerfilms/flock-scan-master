import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CustomerPortal from "@/pages/CustomerPortal";
import CustomerRegistration from "@/pages/CustomerRegistration";
import Auth from "@/pages/Auth";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export default function CustomerPortalPreview() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hasCustomerAccount, setHasCustomerAccount] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState("login");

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
      ) : (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Create Account</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <Auth />
            </TabsContent>
            <TabsContent value="register">
              <CustomerRegistration />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
