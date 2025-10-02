import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, TrendingUp, Download, Printer } from "lucide-react";

export default function Reports() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            View financial summaries, customer insights, and auction performance metrics
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generate Custom Report */}
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="h-5 w-5" />
              <h2 className="text-xl font-semibold">Generate Custom Report</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Report Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select report type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sales">Sales Report</SelectItem>
                    <SelectItem value="commission">Commission Report</SelectItem>
                    <SelectItem value="customer">Customer Activity</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Period</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" placeholder="dd / mm / yyyy" />
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" placeholder="dd / mm / yyyy" />
              </div>
            </div>

            <Button className="w-full mt-6">
              <TrendingUp className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </Card>

          {/* Quick Stats */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Quick Stats</h2>
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">€45,230</p>
                <p className="text-sm text-muted-foreground mt-1">This Month's Commission</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">1,234</p>
                <p className="text-sm text-muted-foreground mt-1">Total Customers</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">€8,450</p>
                <p className="text-sm text-muted-foreground mt-1">Outstanding Payments</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Available Reports */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Available Reports</h2>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold">Monthly Sales Report</h3>
                  <span className="text-sm text-muted-foreground">January 2024</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Detailed breakdown of sales, commissions, and customer activity
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Printer className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-4 gap-6 mt-6">
              <div>
                <p className="text-2xl font-bold text-primary">€234,500</p>
                <p className="text-xs text-muted-foreground">Total Sales</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">€11,725</p>
                <p className="text-xs text-muted-foreground">Commission</p>
              </div>
              <div>
                <p className="text-2xl font-bold">45</p>
                <p className="text-xs text-muted-foreground">Customers</p>
              </div>
              <div>
                <p className="text-2xl font-bold">4</p>
                <p className="text-xs text-muted-foreground">Auctions</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold">Customer Activity Report</h3>
                  <span className="text-sm text-muted-foreground">Q4 2023</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Customer transaction history and engagement metrics
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Printer className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6 mt-6">
              <div>
                <p className="text-2xl font-bold">127</p>
                <p className="text-xs text-muted-foreground">Active Customers</p>
              </div>
              <div>
                <p className="text-2xl font-bold">23</p>
                <p className="text-xs text-muted-foreground">New Customers</p>
              </div>
              <div>
                <p className="text-2xl font-bold">€1,850</p>
                <p className="text-xs text-muted-foreground">Avg Transaction</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">Mary Murphy</p>
                <p className="text-xs text-muted-foreground">Top Customer</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold">Outstanding Payments</h3>
                  <span className="text-sm text-muted-foreground">Current</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Pending payments and overdue accounts
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Printer className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
