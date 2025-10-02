import { Card } from "@/components/ui/card";
import { RefreshCcw } from "lucide-react";

export default function HerdTransfers() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <RefreshCcw className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Herd Transfers</h1>
        </div>

        <Card className="p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Herd Transfer Management</h2>
            <p className="text-sm text-muted-foreground">
              Manage livestock movement documentation and transfer records
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-12 text-center">
            <p className="text-muted-foreground">
              This page will contain the interface for managing herd transfers, movement documentation, 
              and compliance tracking for livestock movements between farms and facilities.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
