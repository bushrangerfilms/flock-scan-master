import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle, Clock } from "lucide-react";

interface BuyerStatement {
  id: string;
  statement_number: string;
  generated_at: string;
  total_amount: number;
  payment_status: string;
  paid_at: string | null;
  customer_id: string;
  customers: {
    business_name: string;
  };
}

export default function BuyerStatements() {
  const [statements, setStatements] = useState<BuyerStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchStatements();
  }, []);

  const fetchStatements = async () => {
    try {
      const { data, error } = await supabase
        .from('buyer_statements')
        .select('*, customers(business_name)')
        .order('generated_at', { ascending: false });

      if (error) throw error;
      setStatements(data || []);
    } catch (error: any) {
      console.error('Error fetching statements:', error);
      toast({
        title: "Error",
        description: "Failed to load buyer statements",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsPaid = async (statementId: string, lotIds: string[]) => {
    try {
      // Update statement
      await supabase
        .from('buyer_statements')
        .update({
          payment_status: 'paid',
          paid_at: new Date().toISOString()
        })
        .eq('id', statementId);

      // Update all lots
      await supabase
        .from('auction_lots')
        .update({ buyer_payment_status: 'paid' })
        .in('id', lotIds);

      toast({
        title: "Success",
        description: "Statement marked as paid",
      });

      fetchStatements();
    } catch (error: any) {
      console.error('Error marking as paid:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'paid') {
      return <Badge className="bg-primary"><CheckCircle className="mr-1 h-3 w-3" />Paid</Badge>;
    }
    return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Buyer Statements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Statement #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {statements.map((statement) => (
                <TableRow key={statement.id}>
                  <TableCell className="font-mono">{statement.statement_number}</TableCell>
                  <TableCell>{statement.customers?.business_name}</TableCell>
                  <TableCell>
                    {new Date(statement.generated_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    €{Number(statement.total_amount).toFixed(2)}
                  </TableCell>
                  <TableCell>{getStatusBadge(statement.payment_status)}</TableCell>
                  <TableCell>
                    {statement.payment_status === 'pending' && (
                      <Button
                        size="sm"
                        onClick={() => handleMarkAsPaid(statement.id, [])}
                      >
                        Mark as Paid (Cash/Card)
                      </Button>
                    )}
                    {statement.payment_status === 'paid' && statement.paid_at && (
                      <span className="text-sm text-muted-foreground">
                        Paid {new Date(statement.paid_at).toLocaleDateString()}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
