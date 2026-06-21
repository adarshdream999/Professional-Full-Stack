import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useGetListings, GetListingsCategory } from "@workspace/api-client-react";
import { ListingCard } from "@/components/listings/ListingCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Loader2, Search, Filter } from "lucide-react";
import { useI18n } from "@/context/I18nContext";

export default function ListingsPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const initialCategory = params.get("category") as GetListingsCategory | "all" || "all";
  const initialCity = params.get("city") || "";

  const [category, setCategory] = useState<GetListingsCategory | "all">(initialCategory);
  const [city, setCity] = useState(initialCity);
  const [priceRange, setPriceRange] = useState([0, 100000000]);

  const { data, isLoading } = useGetListings({
    category: category !== "all" ? category as GetListingsCategory : undefined,
    city: city || undefined,
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 100000000 ? priceRange[1] : undefined,
  }, { query: { queryKey: ["listings", category, city, priceRange] } });

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
      {/* Filters Sidebar */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <div>
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><Filter className="w-4 h-4" /> Filters</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={category} onValueChange={(val: any) => setCategory(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="affordable">Affordable PG</SelectItem>
                  <SelectItem value="land">Land & Plots</SelectItem>
                  <SelectItem value="luxury">Luxury Estates</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">City</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Enter city..." 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <label className="text-sm font-medium">Max Price</label>
                <span className="text-xs text-muted-foreground">₹{(priceRange[1]/100000).toFixed(1)}L</span>
              </div>
              <Slider
                value={[priceRange[1]]}
                max={100000000}
                step={100000}
                onValueChange={(val) => setPriceRange([0, val[0]])}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <div className="mb-6 flex justify-between items-end">
          <h1 className="text-3xl font-serif font-bold">Property Listings</h1>
          <span className="text-muted-foreground">{data?.total || 0} results</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {data?.listings && data.listings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.listings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
                <h3 className="text-lg font-medium mb-2">No properties found</h3>
                <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
                <Button variant="outline" className="mt-4" onClick={() => { setCategory("all"); setCity(""); setPriceRange([0, 100000000]); }}>
                  Clear Filters
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}