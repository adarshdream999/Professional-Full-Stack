import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetListing, useGetListingReviews, useGetCommissionInfo, useCreateBooking } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, BedDouble, Bath, Square, Star, ShieldCheck, Flame, Phone, Calendar } from "lucide-react";
import { CallOwnerModal } from "@/components/listings/CallOwnerModal";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

export default function ListingDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const listingId = Number(id);
  
  const { data: listing, isLoading } = useGetListing(listingId);
  const { data: reviews } = useGetListingReviews(listingId);
  const { data: commission } = useGetCommissionInfo(listingId, { query: { enabled: !!listingId }});
  
  const createBooking = useCreateBooking();
  
  const [showCallModal, setShowCallModal] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [moveInDate, setMoveInDate] = useState("");

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center">Loading...</div>;
  if (!listing) return <div className="min-h-[50vh] flex items-center justify-center">Listing not found</div>;

  const handleBook = () => {
    if (!isAuthenticated) {
      setLocation("/auth");
      return;
    }
    createBooking.mutate(
      { data: { listingId, message: bookingMessage, moveInDate } },
      {
        onSuccess: () => {
          toast.success("Booking request sent successfully");
          setLocation("/bookings");
        },
        onError: () => toast.error("Failed to send booking request")
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge className="capitalize">{listing.category}</Badge>
            {listing.isTrending && <Badge variant="secondary" className="bg-primary/20 text-primary"><Flame className="w-3 h-3 mr-1"/> Trending</Badge>}
            {listing.isVerified && <Badge variant="outline" className="text-green-600 border-green-600"><ShieldCheck className="w-3 h-3 mr-1"/> Verified</Badge>}
          </div>
          <h1 className="text-4xl font-serif font-bold leading-tight">{listing.title}</h1>
          <div className="flex items-center text-muted-foreground mt-2">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{listing.address ? `${listing.address}, ` : ''}{listing.city}, {listing.state} {listing.country}</span>
          </div>
        </div>
        <div className="text-left md:text-right">
          <div className="text-4xl font-bold font-mono text-primary">₹{listing.price.toLocaleString("en-IN")}</div>
          <div className="text-sm text-muted-foreground uppercase tracking-wider">{listing.priceType}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Images */}
          <div className="rounded-xl overflow-hidden aspect-video bg-muted relative">
            <img src={listing.images?.[0] || "/images/luxury-1.png"} alt={listing.title} className="w-full h-full object-cover" />
          </div>
          
          {/* Key details */}
          <div className="flex flex-wrap gap-6 py-6 border-y">
            {listing.bedrooms != null && (
              <div className="flex items-center gap-3">
                <div className="p-3 bg-muted rounded-full"><BedDouble className="w-6 h-6 text-primary" /></div>
                <div><p className="text-xl font-bold">{listing.bedrooms}</p><p className="text-sm text-muted-foreground">Bedrooms</p></div>
              </div>
            )}
            {listing.bathrooms != null && (
              <div className="flex items-center gap-3">
                <div className="p-3 bg-muted rounded-full"><Bath className="w-6 h-6 text-primary" /></div>
                <div><p className="text-xl font-bold">{listing.bathrooms}</p><p className="text-sm text-muted-foreground">Bathrooms</p></div>
              </div>
            )}
            {listing.area != null && (
              <div className="flex items-center gap-3">
                <div className="p-3 bg-muted rounded-full"><Square className="w-6 h-6 text-primary" /></div>
                <div><p className="text-xl font-bold">{listing.area}</p><p className="text-sm text-muted-foreground">{listing.areaUnit}</p></div>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-2xl font-serif font-semibold mb-4">Description</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{listing.description}</p>
          </div>
          
          {listing.amenities && listing.amenities.length > 0 && (
            <div>
              <h3 className="text-2xl font-serif font-semibold mb-4">Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {listing.amenities.map(am => (
                  <div key={am} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Reviews */}
          {reviews && reviews.length > 0 && (
            <div>
              <h3 className="text-2xl font-serif font-semibold mb-4">Reviews</h3>
              <div className="space-y-4">
                {reviews.map(rev => (
                  <div key={rev.id} className="p-4 border rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold">{rev.reviewer?.name}</div>
                      <div className="flex text-primary">
                        {Array.from({length: rev.rating}).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-card border rounded-2xl p-6 shadow-lg sticky top-24">
            <h3 className="font-semibold text-lg mb-4">Interested?</h3>
            <div className="space-y-4">
              <Button className="w-full h-14 text-lg" onClick={() => setShowCallModal(true)}>
                <Phone className="w-5 h-5 mr-2" /> Call Owner
              </Button>
              
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or Book Online</span></div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Expected Move-in / Visit Date</label>
                  <div className="flex relative">
                    <Calendar className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input type="date" value={moveInDate} onChange={e => setMoveInDate(e.target.value)} className="pl-9" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Message to owner</label>
                  <Textarea placeholder="Hi, I am interested in this property..." value={bookingMessage} onChange={e => setBookingMessage(e.target.value)} />
                </div>
                <Button variant="secondary" className="w-full h-12" onClick={handleBook} disabled={createBooking.isPending}>
                  Send Enquiry
                </Button>
              </div>
              
              {commission && (
                <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm">
                  <div className="font-semibold mb-1">Commission Terms</div>
                  <div className="text-muted-foreground">
                    {commission.isFree ? (
                      <span className="text-green-600 font-medium">Zero Brokerage!</span>
                    ) : (
                      <span>Platform fee: {commission.rate}% ({commission.description})</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-muted p-6 rounded-2xl flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
               {listing.seller?.avatar ? <img src={listing.seller.avatar} alt="avatar" /> : <div className="text-xl font-bold text-primary">{listing.seller?.name.charAt(0)}</div>}
            </div>
            <div>
              <div className="font-semibold text-lg">{listing.seller?.name}</div>
              <div className="text-sm text-muted-foreground">Property Owner</div>
            </div>
          </div>
        </div>
      </div>

      <CallOwnerModal 
        isOpen={showCallModal} 
        onClose={() => setShowCallModal(false)} 
        phone={listing.contactPhone || listing.seller?.phone} 
        ownerName={listing.seller?.name || "Owner"}
      />
    </div>
  );
}