import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useGetBookings } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin } from "lucide-react";
import { Button } from "react-day-picker";

export default function BookingsPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    setLocation("/auth");
    return null;
  }

  const { data: bookings, isLoading } = useGetBookings();

  if (isLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-serif font-bold mb-8">My Enquiries & Bookings</h1>
      
      {bookings && bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map(booking => (
            <Card key={booking.id} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/listings/${booking.listingId}`)}>
              <div className="flex flex-col sm:flex-row">
                <div className="w-full sm:w-48 h-32 sm:h-auto bg-muted">
                  <img src={booking.listing?.images?.[0] || "/images/room-1.png"} alt="property" className="w-full h-full object-cover" />
                </div>
                <CardContent className="p-6 flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg line-clamp-1">{booking.listing?.title}</h3>
                    <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize shrink-0">
                      {booking.status}
                    </Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground mb-4">
                    <MapPin className="w-4 h-4 mr-1" /> {booking.listing?.city}
                  </div>
                  <div className="flex justify-between items-center text-sm border-t pt-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                      <span>{booking.moveInDate || "No date specified"}</span>
                    </div>
                    <div className="font-medium text-primary">View Listing &rarr;</div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-muted/20 rounded-2xl border border-dashed">
          <h3 className="text-xl font-medium mb-2">No bookings yet</h3>
          <p className="text-muted-foreground mb-6">You haven't enquired about any properties.</p>
          <Button onClick={() => setLocation("/listings")}>Explore Properties</Button>
        </div>
      )}
    </div>
  );
}