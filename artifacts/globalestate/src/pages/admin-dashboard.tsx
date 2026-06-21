import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useGetAdminDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building, IndianRupee, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || user?.role !== "admin") {
    setLocation("/");
    return null;
  }

  const { data: stats, isLoading } = useGetAdminDashboard();

  if (isLoading) return <div className="p-8 text-center">Loading Admin Data...</div>;
  if (!stats) return <div className="p-8 text-center">Failed to load stats</div>;

  return (
    <div className="container mx-auto px-4 py-12 bg-muted/10 min-h-screen">
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold">GlobalEstate Admin</h1>
        <p className="text-muted-foreground mt-2">Platform overview and management.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <p className="text-3xl font-bold font-mono mt-2">{stats.totalUsers}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center"><Users /></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Listings</p>
              <p className="text-3xl font-bold font-mono mt-2">{stats.activeListings}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center"><Building /></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <p className="text-3xl font-bold font-mono mt-2 text-primary">₹{(stats.totalRevenue/1000).toFixed(1)}k</p>
            </div>
            <div className="w-12 h-12 bg-primary/20 text-primary rounded-full flex items-center justify-center"><IndianRupee /></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Boosted</p>
              <p className="text-3xl font-bold font-mono mt-2 text-orange-500">{stats.boostedListings}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center"><TrendingUp /></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity?.map(act => (
                <div key={act.id} className="flex justify-between items-center p-3 hover:bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{act.description}</p>
                    <p className="text-xs text-muted-foreground">{new Date(act.createdAt).toLocaleString()}</p>
                  </div>
                  {act.amount && <div className="font-mono text-sm text-green-600">+₹{act.amount}</div>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.categoryBreakdown?.map(cat => (
                <div key={cat.category} className="flex justify-between items-center border-b pb-2">
                  <span className="capitalize font-medium">{cat.category}</span>
                  <div className="text-right">
                    <div className="font-mono">{cat.count} listings</div>
                    <div className="text-xs text-muted-foreground">₹{cat.revenue} rev</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}