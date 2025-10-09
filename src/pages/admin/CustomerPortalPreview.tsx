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

  // Admin always sees the customer view (logged-in state)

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

      {/* Customer Portal Content - Admin views what customers see */}
      <CustomerPortal />
    </div>
  );
}
