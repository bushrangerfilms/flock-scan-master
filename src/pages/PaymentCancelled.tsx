import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentCancelled() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const statementId = searchParams.get('statement_id');

  return (
    <div className="container mx-auto p-6 flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <XCircle className="h-10 w-10 text-destructive" />
          </div>
          <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            Your payment was cancelled. No charges were made.
          </p>
          <p className="text-sm text-muted-foreground">
            You can try again anytime from your notifications.
          </p>
          <div className="pt-4 space-y-2">
            <Button 
              onClick={() => navigate(`/pay-statement?statement_id=${statementId}`)} 
              className="w-full"
            >
              Try Again
            </Button>
            <Button onClick={() => navigate('/notifications')} variant="outline" className="w-full">
              View Notifications
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
