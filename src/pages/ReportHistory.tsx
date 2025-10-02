import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Eye } from "lucide-react";

export default function ReportHistory() {
  const reports = [
    {
      title: "Livestock Movement Report - 15/01/2024",
      lots: 45,
      date: "15/01/2024",
      sentDate: "17/01/2024",
    },
    {
      title: "Livestock Movement Report - 20/01/2024",
      lots: 32,
      date: "20/01/2024",
      sentDate: "22/01/2024",
    },
    {
      title: "Livestock Movement Report - 25/01/2024",
      lots: 28,
      date: "25/01/2024",
      sentDate: "27/01/2024",
    },
    {
      title: "Livestock Movement Report - 01/02/2024",
      lots: 51,
      date: "01/02/2024",
      sentDate: "03/02/2024",
    },
    {
      title: "Livestock Movement Report - 08/02/2024",
      lots: 39,
      date: "08/02/2024",
      sentDate: "10/02/2024",
    },
    {
      title: "Livestock Movement Report - 15/02/2024",
      lots: 44,
      date: "15/02/2024",
      sentDate: "17/02/2024",
    },
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Report History</h1>
        </div>

        <Card className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Department of Agriculture Report History</h2>
            <p className="text-sm text-muted-foreground">
              View and manage historical agricultural reports and documentation
            </p>
          </div>

          <div className="space-y-4">
            {reports.map((report, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold">{report.title}</h3>
                    <Badge variant="secondary">{report.lots} lots</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Auction Date: {report.date}</span>
                    <span>•</span>
                    <span className="text-primary">SENT TO AIMS ({report.sentDate})</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <Eye className="mr-2 h-4 w-4" />
                  View Report
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
