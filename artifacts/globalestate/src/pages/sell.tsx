import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateListing, ListingInputCategory, ListingInputPriceType } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function SellPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const createListing = useCreateListing();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "affordable" as ListingInputCategory,
    price: "",
    priceType: "monthly" as ListingInputPriceType,
    city: "",
    state: "",
    address: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
    areaUnit: "sq.ft",
    amenities: [] as string[]
  });

  const amenitiesList = ["WiFi", "AC", "Power Backup", "Parking", "Security", "Gym", "Pool", "Furnished"];

  if (!isAuthenticated) {
    setLocation("/auth");
    return null;
  }

  const handleToggleAmenity = (am: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(am) ? prev.amenities.filter(a => a !== am) : [...prev.amenities, am]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createListing.mutate({
      data: {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: Number(formData.price),
        priceType: formData.priceType,
        city: formData.city,
        state: formData.state,
        address: formData.address,
        bedrooms: formData.bedrooms ? Number(formData.bedrooms) : undefined,
        bathrooms: formData.bathrooms ? Number(formData.bathrooms) : undefined,
        area: formData.area ? Number(formData.area) : undefined,
        areaUnit: formData.areaUnit,
        amenities: formData.amenities,
        images: ["/images/room-1.png", "/images/room-2.png"] // Mock images
      }
    }, {
      onSuccess: (data) => {
        toast.success("Listing created successfully! Please accept commission terms.");
        setLocation(`/dashboard/seller`);
      },
      onError: () => toast.error("Failed to create listing")
    });
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold mb-2">List Your Property</h1>
        <p className="text-muted-foreground">Reach thousands of buyers and tenants across India.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-card p-6 md:p-8 rounded-2xl border shadow-sm">
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Basic Details</h3>
          <div className="space-y-2">
            <label className="text-sm font-medium">Property Title</label>
            <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Luxury 3BHK in South Mumbai" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={formData.category} onValueChange={(val: ListingInputCategory) => setFormData({...formData, category: val})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="affordable">Affordable PG/Room</SelectItem>
                  <SelectItem value="land">Land & Plot</SelectItem>
                  <SelectItem value="luxury">Luxury Estate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Price (₹)</label>
              <Input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="5000" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Price Type</label>
              <Select value={formData.priceType} onValueChange={(val: ListingInputPriceType) => setFormData({...formData, priceType: val})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Per Month</SelectItem>
                  <SelectItem value="total">Total Price</SelectItem>
                  <SelectItem value="sqft">Per Sq.Ft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe your property..." />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">City</label>
              <Input required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} placeholder="Mumbai" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">State</label>
              <Input value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} placeholder="Maharashtra" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Full Address</label>
            <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Street name, landmark..." />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Features</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Bedrooms</label>
              <Input type="number" value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Bathrooms</label>
              <Input type="number" value={formData.bathrooms} onChange={e => setFormData({...formData, bathrooms: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Area</label>
              <div className="flex gap-2">
                <Input type="number" value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})} />
                <Select value={formData.areaUnit} onValueChange={val => setFormData({...formData, areaUnit: val})}>
                  <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sq.ft">Sq.Ft</SelectItem>
                    <SelectItem value="sq.m">Sq.M</SelectItem>
                    <SelectItem value="acres">Acres</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <div className="pt-4">
            <label className="text-sm font-medium mb-3 block">Amenities</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {amenitiesList.map(am => (
                <div key={am} className="flex items-center space-x-2">
                  <Checkbox id={`am-${am}`} checked={formData.amenities.includes(am)} onCheckedChange={() => handleToggleAmenity(am)} />
                  <label htmlFor={`am-${am}`} className="text-sm cursor-pointer">{am}</label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={createListing.isPending}>
          {createListing.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
          Continue to Commission Terms
        </Button>
      </form>
    </div>
  );
}