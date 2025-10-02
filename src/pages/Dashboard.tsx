import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, TrendingUp, Calendar, FileText, ArrowRight, UserPlus, Eye, FileBarChart } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    commission: 0,
    auctionsThisWeek: 0,
    pendingStatements: 0,
    customerGrowth: "+12%",
    commissionGrowth: "+8%",
    auctionGrowth: "-5%",
    statementGrowth: "-5%",
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [financialSummary, setFinancialSummary] = useState({
    totalSales: 12450,
    commission: 623,
    lotsSold: 24,
    saleRate: 89,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch customer count
      const { count: customerCount } = await supabase
        .from("customers")
        .select("*", { count: "exact", head: true });

      // Fetch auction count for this week
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const { count: auctionCount } = await supabase
        .from("auctions")
        .select("*", { count: "exact", head: true })
        .gte("auction_date", weekAgo.toISOString());

      setStats(prev => ({
        ...prev,
        totalCustomers: customerCount || 0,
        auctionsThisWeek: auctionCount || 0,
      }));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back to your livestock auction mart management system
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Customers</p>
                <p className="text-3xl font-bold">{stats.totalCustomers}</p>
                <p className="text-xs text-muted-foreground mt-1">Active customer profiles</p>
                <p className="text-xs text-primary mt-2">{stats.customerGrowth} from last month</p>
              </div>
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">This Month's Commission</p>
                <p className="text-3xl font-bold">€{stats.commission.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">Commission earned</p>
                <p className="text-xs text-primary mt-2">{stats.commissionGrowth} from last month</p>
              </div>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Auctions This Week</p>
                <p className="text-3xl font-bold">{stats.auctionsThisWeek}</p>
                <p className="text-xs text-muted-foreground mt-1">Scheduled events</p>
                <p className="text-xs text-destructive mt-2">{stats.auctionGrowth} from last week</p>
              </div>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Statements</p>
                <p className="text-3xl font-bold">{stats.pendingStatements}</p>
                <p className="text-xs text-muted-foreground mt-1">Awaiting generation</p>
                <p className="text-xs text-destructive mt-2">{stats.statementGrowth} from last week</p>
              </div>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-5 w-1 bg-primary"></div>
              <h2 className="text-xl font-semibold">Recent Activity</h2>
            </div>

            <div className="space-y-6">
              {[
                {
                  title: "New customer registered",
                  subtitle: "Customer: Tom Byrne",
                  time: "2 hours ago",
                },
                {
                  title: "Statement generated",
                  subtitle: "Customer: Mary Murphy",
                  time: "4 hours ago",
                },
                {
                  title: "Auction lot sold",
                  subtitle: "Lot: L015 - 12 Holstein Cows",
                  time: "1 day ago",
                },
                {
                  title: "Payment received",
                  subtitle: "Customer: Patrick KellyAmount: €2,340",
                  time: "2 days ago",
                },
              ].map((activity, index) => (
                <div key={index} className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">{activity.subtitle}</p>
                  </div>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Quick Actions</h2>
            <div className="space-y-3">
              <Button variant="ghost" className="w-full justify-between">
                <span>Find Customer</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" className="w-full justify-between">
                <span>View Auctions</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" className="w-full justify-between">
                <span>Generate Statement</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" className="w-full justify-between">
                <span>View Reports</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Today's Financial Summary */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Today's Financial Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">€{financialSummary.totalSales.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground mt-1">Total Sales</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">€{financialSummary.commission}</p>
              <p className="text-sm text-muted-foreground mt-1">Commission</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{financialSummary.lotsSold}</p>
              <p className="text-sm text-muted-foreground mt-1">Lots Sold</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{financialSummary.saleRate}%</p>
              <p className="text-sm text-muted-foreground mt-1">Sale Rate</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
