import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetTrendingListings, useGetListingStats, useGetFeaturedListings } from "@workspace/api-client-react";
import { useI18n } from "@/context/I18nContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Building, Sparkles, TrendingUp } from "lucide-react";
import { ListingCard } from "@/components/listings/ListingCard";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const [searchCity, setSearchCity] = useState("");
  const [searchCategory, setSearchCategory] = useState("all");

  const { data: trending, isLoading: loadingTrending } = useGetTrendingListings({ query: { queryKey: ["trending"] } });
  const { data: featured, isLoading: loadingFeatured } = useGetFeaturedListings({ query: { queryKey: ["featured"] } });
  const { data: stats } = useGetListingStats({ query: { queryKey: ["stats"] } });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity) params.append("city", searchCity);
    if (searchCategory !== "all") params.append("category", searchCategory);
    setLocation(`/listings?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent z-10" />
          <img 
            src="/images/luxury-1.png" 
            alt="Hero Real Estate" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="container relative z-20 px-4 md:px-6">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-foreground leading-[1.1]">
              {t("hero.title")}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground font-light max-w-lg">
              {t("hero.subtitle")}
            </p>

            <Card className="mt-8 shadow-2xl border-none bg-background/80 backdrop-blur-xl">
              <CardContent className="p-4 md:p-6">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 flex items-center gap-3 bg-background rounded-lg px-4 border border-input h-14">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <Input 
                      type="text"
                      placeholder={t("search.placeholder")}
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                      className="border-0 shadow-none focus-visible:ring-0 px-0 text-base"
                    />
                  </div>
                  
                  <div className="w-full md:w-48">
                    <Select value={searchCategory} onValueChange={setSearchCategory}>
                      <SelectTrigger className="h-14 bg-background border-input text-base">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="affordable">Affordable PG</SelectItem>
                        <SelectItem value="land">Land & Plots</SelectItem>
                        <SelectItem value="luxury">Luxury Estates</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button type="submit" size="lg" className="h-14 px-8 text-base shadow-lg">
                    <Search className="w-5 h-5 mr-2" /> {t("btn.search")}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Market Stats Bar */}
      {stats && (
        <div className="bg-muted py-8 border-y">
          <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-2">
              <p className="text-3xl md:text-4xl font-mono font-bold text-primary">{stats.totalListings}</p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Properties</p>
            </div>
            <div className="space-y-2">
              <p className="text-3xl md:text-4xl font-mono font-bold text-primary">{stats.affordableCount}</p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Rooms & PGs</p>
            </div>
            <div className="space-y-2">
              <p className="text-3xl md:text-4xl font-mono font-bold text-primary">{stats.luxuryCount}</p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Luxury Estates</p>
            </div>
            <div className="space-y-2">
              <p className="text-3xl md:text-4xl font-mono font-bold text-primary">₹{Math.round(stats.avgPrice / 100000)}L+</p>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Avg Value</p>
            </div>
          </div>
        </div>
      )}

      {/* Category Quick Picks */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold mb-4">Explore by Category</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">From student accommodations to royal palaces, we cover the entire spectrum of Indian real estate.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Link href="/listings?category=affordable">
              <Card className="group overflow-hidden cursor-pointer border-none shadow-lg hover:shadow-xl transition-all">
                <div className="aspect-[4/3] relative">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
                  <img src="/images/room-2.png" alt="Affordable" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 text-white">
                    <Building className="w-8 h-8 mb-3 text-primary" />
                    <h3 className="text-2xl font-bold font-serif mb-2">Rooms & PGs</h3>
                    <p className="text-white/80 line-clamp-2">Budget-friendly accommodations perfect for students and young professionals.</p>
                  </div>
                </div>
              </Card>
            </Link>
            
            <Link href="/listings?category=land">
              <Card className="group overflow-hidden cursor-pointer border-none shadow-lg hover:shadow-xl transition-all">
                <div className="aspect-[4/3] relative">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
                  <img src="/images/land-1.png" alt="Land" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 text-white">
                    <MapPin className="w-8 h-8 mb-3 text-primary" />
                    <h3 className="text-2xl font-bold font-serif mb-2">Land & Plots</h3>
                    <p className="text-white/80 line-clamp-2">Agricultural and residential plots ready for development and investment.</p>
                  </div>
                </div>
              </Card>
            </Link>
            
            <Link href="/listings?category=luxury">
              <Card className="group overflow-hidden cursor-pointer border-none shadow-lg hover:shadow-xl transition-all">
                <div className="aspect-[4/3] relative">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
                  <img src="/images/luxury-2.png" alt="Luxury" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 text-white">
                    <Sparkles className="w-8 h-8 mb-3 text-primary" />
                    <h3 className="text-2xl font-bold font-serif mb-2">Luxury Estates</h3>
                    <p className="text-white/80 line-clamp-2">Premium heritage mansions, palaces, and ultra-luxury contemporary homes.</p>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Listings */}
      {trending && trending.length > 0 && (
        <section className="py-20 bg-muted/30 border-t">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2 text-primary">
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-semibold uppercase tracking-wider text-sm">Hot Right Now</span>
                </div>
                <h2 className="text-3xl font-serif font-bold">Trending Properties</h2>
              </div>
              <Button variant="outline" onClick={() => setLocation("/listings")}>View All</Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {trending.slice(0, 4).map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}
      
      {/* Featured Luxury */}
      {featured && featured.length > 0 && (
        <section className="py-24 bg-card border-t">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-serif font-bold mb-4">The GlobalEstate Collection</h2>
              <p className="text-muted-foreground text-lg">Curated heritage properties and ultra-luxury estates.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {featured.slice(0, 2).map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}