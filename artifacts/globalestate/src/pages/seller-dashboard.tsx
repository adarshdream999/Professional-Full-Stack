import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useGetUserListings, useCreateBoost, useAcceptCommission, useGetCommissionInfo } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Flame, CheckCircle, TrendingUp, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

export default function SellerDashboard() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    setLocation("/auth");
    return null;
  }

  const { data: listings, refetch } = useGetUserListings(user.id);
  const boostMutation = useCreateBoost();
  const acceptCommMutation = useAcceptCommission();
  
  const [boostListingId, setBoostListingId] = useState<number | null>(null);
  const [commListingId, setCommListingId] = useState<number | null>(null);
  const [commAccepted, setCommAccepted] = useState(false);
  
  const { data: commissionInfo } = useGetCommissionInfo(commListingId || 0, { query: { enabled: !!commListingId } });

  const handleBoost = () => {
    if (!boostListingId) return;
    boostMutation.mutate(
      { listingId: boostListingId, data: { paymentSimulated: true } },
      {
        onSuccess: () => {
          toast.success("Listing boosted successfully!");
          setBoostListingId(null);
          refetch();
        }
      }
    );
  };

  const handleAcceptCommission = () => {
    if (!commListingId || !commAccepted) return;
    acceptCommMutation.mutate(
      { id: commListingId },
      {
        onSuccess: () => {
          toast.success("Commission terms accepted. Listing is now pending approval.");
          setCommListingId(null);
          refetch();
        }
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-serif font-bold">Seller Dashboard</h1>
          <p className="text-muted-foreground mt-2">Manage your listings and boost visibility.</p>
        </div>
        <Button onClick={() => setLocation("/sell")}>Create New Listing</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold font-mono text-primary">{listings?.length || 0}</div>
            <p className="text-sm font-medium mt-1">Total Properties</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold font-mono">{listings?.filter(l => l.status === 'active').length || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">Active Listings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold font-mono text-orange-500">{listings?.filter(l => l.isTrending).length || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">Boosted Properties</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="font-semibold text-lg">My Properties</h3>
        </div>
        {listings && listings.length > 0 ? (
          <div className="divide-y">
            {listings.map(listing => (
              <div key={listing.id} className="p-6 flex flex-col md:flex-row items-center gap-6">
                <img src={listing.images?.[0] || "/images/room-1.png"} alt={listing.title} className="w-32 h-24 object-cover rounded-md" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-lg">{listing.title}</h4>
                    {!listing.commissionAccepted && <Badge variant="destructive">Action Required</Badge>}
                    {listing.commissionAccepted && listing.status === 'draft' && <Badge variant="secondary">Pending Review</Badge>}
                    {listing.status === 'active' && <Badge variant="default" className="bg-green-600">Active</Badge>}
                  </div>
                  <div className="text-muted-foreground text-sm flex items-center gap-4">
                    <span>₹{listing.price.toLocaleString("en-IN")} {listing.priceType}</span>
                    <span>{listing.viewCount || 0} Views</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {!listing.commissionAccepted ? (
                    <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/10" onClick={() => setCommListingId(listing.id)}>
                      <AlertTriangle className="w-4 h-4 mr-2" /> Accept Terms
                    </Button>
                  ) : listing.status === 'active' && !listing.isTrending ? (
                    <Button variant="outline" className="border-primary text-primary hover:bg-primary/10" onClick={() => setBoostListingId(listing.id)}>
                      <TrendingUp className="w-4 h-4 mr-2" /> Boost
                    </Button>
                  ) : listing.isTrending ? (
                    <Badge variant="default" className="bg-primary px-3 py-1 text-sm h-10"><Flame className="w-4 h-4 mr-1" /> Trending</Badge>
                  ) : null}
                  <Button variant="ghost" onClick={() => setLocation(`/listings/${listing.id}`)}>View</Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">
            You haven't created any listings yet.
          </div>
        )}
      </div>

      {/* Boost Modal */}
      <Dialog open={!!boostListingId} onOpenChange={(o) => !o && setBoostListingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl"><Flame className="text-primary" /> Boost to Trending</DialogTitle>
            <DialogDescription>Get 10x more visibility for your property.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4">
            <div className="p-4 bg-muted rounded-lg flex justify-between items-center">
              <span className="font-medium">Boost Fee (70 days)</span>
              <span className="text-xl font-bold font-mono">₹1,000</span>
            </div>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Top placement in search results</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Featured on homepage</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Special "Trending" badge</li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBoostListingId(null)}>Cancel</Button>
            <Button onClick={handleBoost} disabled={boostMutation.isPending}>Pay ₹1000 & Boost</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Commission Terms Modal */}
      <Dialog open={!!commListingId} onOpenChange={(o) => { if(!o) setCommListingId(null); setCommAccepted(false); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Commission Agreement</DialogTitle>
            <DialogDescription>Review platform fees for this listing.</DialogDescription>
          </DialogHeader>
          {commissionInfo ? (
            <div className="py-4 space-y-4">
              <div className={`p-4 rounded-lg border ${commissionInfo.isFree ? 'bg-green-50 border-green-200' : 'bg-muted'}`}>
                {commissionInfo.isFree ? (
                  <div className="text-green-700 font-medium text-lg">Zero Brokerage!</div>
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Platform Commission</span>
                      <span className="text-xl font-bold">{commissionInfo.rate}%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{commissionInfo.description}</p>
                    <p className="text-xs text-muted-foreground mt-2 border-t pt-2">{commissionInfo.breakdown}</p>
                  </>
                )}
              </div>
              <div className="flex items-center space-x-2 pt-4">
                <Checkbox id="terms" checked={commAccepted} onCheckedChange={(c) => setCommAccepted(!!c)} />
                <label htmlFor="terms" className="text-sm leading-none font-medium">
                  I accept the commission structure and platform terms of service.
                </label>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">Loading terms...</div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCommListingId(null)}>Cancel</Button>
            <Button onClick={handleAcceptCommission} disabled={!commAccepted || acceptCommMutation.isPending}>Accept & Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}