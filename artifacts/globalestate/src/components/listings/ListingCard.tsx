import { Link } from "wouter";
import { Listing } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, BedDouble, Bath, Square, Flame, Star } from "lucide-react";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const isTrending = listing.isTrending;
  const imageUrl = listing.images?.[0] || "/images/room-1.png";

  return (
    <Link href={`/listings/${listing.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group flex flex-col h-full bg-card">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img 
            src={imageUrl} 
            alt={listing.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            <Badge className="bg-background/90 text-foreground backdrop-blur-sm hover:bg-background/90 capitalize">
              {listing.category}
            </Badge>
            {isTrending && (
              <Badge variant="default" className="bg-primary hover:bg-primary flex items-center gap-1 shadow-md">
                <Flame className="w-3 h-3" /> Trending
              </Badge>
            )}
          </div>
          <div className="absolute bottom-3 right-3 bg-background/90 backdrop-blur-sm px-2 py-1 rounded text-sm font-medium flex items-center gap-1">
            <Star className="w-4 h-4 fill-primary text-primary" />
            {listing.avgRating ? listing.avgRating.toFixed(1) : "New"}
          </div>
        </div>
        
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start gap-4">
            <h3 className="font-serif font-bold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
          </div>
          <div className="flex items-center text-muted-foreground text-sm mt-1">
            <MapPin className="w-3 h-3 mr-1" />
            <span className="truncate">{listing.city}{listing.state ? `, ${listing.state}` : ""}</span>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 pt-2 flex-1">
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            {listing.bedrooms != null && (
              <div className="flex items-center gap-1">
                <BedDouble className="w-4 h-4" />
                <span>{listing.bedrooms}</span>
              </div>
            )}
            {listing.bathrooms != null && (
              <div className="flex items-center gap-1">
                <Bath className="w-4 h-4" />
                <span>{listing.bathrooms}</span>
              </div>
            )}
            {listing.area != null && (
              <div className="flex items-center gap-1">
                <Square className="w-4 h-4" />
                <span>{listing.area} {listing.areaUnit || "sq.ft"}</span>
              </div>
            )}
          </div>
        </CardContent>
        
        <CardFooter className="p-4 pt-0 border-t mt-auto">
          <div className="mt-4 flex flex-col">
            <span className="text-2xl font-bold font-mono tracking-tight">₹{listing.price.toLocaleString("en-IN")}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">{listing.priceType}</span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}