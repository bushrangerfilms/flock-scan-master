import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [statementNumber, setStatementNumber] = useState<string>("");

  const statementId = searchParams.get('statement_id');

  useEffect(() => {
    if (statementId) {
      fetchStatement();
    }
  }, [statementId]);

  const fetchStatement = async () => {
    try {
      const { data } = await supabase
        .from('buyer_statements')
        .select('statement_number')
        .eq('id', statementId!)
        .single();

      if (data) {
        setStatementNumber(data.statement_number);
      }
    } catch (error) {
      console.error('Error fetching statement:', error);
    }
  };

  return (
    <div className="container mx-auto p-6 flex items-center justify-center min-h-screen">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-2xl">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            Your payment has been processed successfully.
          </p>
          {statementNumber && (
            <p className="text-sm">
              Statement Number: <span className="font-mono font-semibold">{statementNumber}</span>
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Your lots are now ready for collection. A confirmation email has been sent to you.
          </p>
          <div className="pt-4 space-y-2">
            <Button onClick={() => navigate('/notifications')} className="w-full">
              View Notifications
            </Button>
            <Button onClick={() => navigate('/')} variant="outline" className="w-full">
              Return to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
