import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useUpdateProfile, ProfileUpdatePurposesItem } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowRight, Loader2, Home, Landmark, KeySquare } from "lucide-react";

export default function OnboardingPage() {
  const [, setLocation] = useLocation();
  const { user, updateUser } = useAuth();
  const updateMutation = useUpdateProfile();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [purposes, setPurposes] = useState<ProfileUpdatePurposesItem[]>([]);

  const handleNext = () => {
    if (step === 1 && name) setStep(2);
  };

  const togglePurpose = (purpose: ProfileUpdatePurposesItem) => {
    setPurposes(prev => 
      prev.includes(purpose) 
        ? prev.filter(p => p !== purpose)
        : [...prev, purpose]
    );
  };

  const handleComplete = () => {
    if (purposes.length === 0) return;
    
    updateMutation.mutate(
      { data: { name, bio, purposes } },
      {
        onSuccess: (data) => {
          updateUser(data);
          setLocation("/");
        }
      }
    );
  };

  const purposeOptions = [
    {
      id: ProfileUpdatePurposesItem.rent_buy,
      title: "Rent/Buy a Room or Property",
      desc: "Find PG, apartment or home",
      icon: Home
    },
    {
      id: ProfileUpdatePurposesItem.landlord,
      title: "List a Room",
      desc: "Become a Landlord/Seller",
      icon: KeySquare
    },
    {
      id: ProfileUpdatePurposesItem.land_luxury,
      title: "Buy/Sell Land & Luxury",
      desc: "Plots and premium estates",
      icon: Landmark
    }
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-muted/20">
      <div className="w-full max-w-xl mb-8 flex justify-center gap-2">
        <div className={`h-1.5 rounded-full flex-1 transition-colors ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
        <div className={`h-1.5 rounded-full flex-1 transition-colors ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
      </div>

      <Card className="w-full max-w-xl border-border/50 shadow-xl">
        {step === 1 ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardHeader>
              <CardTitle className="text-3xl font-serif">Tell us about yourself</CardTitle>
              <CardDescription className="text-base">Let's set up your premium profile.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                <Input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="John Doe"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Bio (Optional)</label>
                <Textarea 
                  value={bio} 
                  onChange={(e) => setBio(e.target.value)} 
                  placeholder="I am a student looking for a PG / an investor looking for land..."
                  className="resize-none"
                  rows={4}
                />
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={handleNext} disabled={!name} className="h-12 px-8">
                  Continue <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500">
            <CardHeader>
              <CardTitle className="text-3xl font-serif">What brings you here?</CardTitle>
              <CardDescription className="text-base">Select all that apply.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                {purposeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = purposes.includes(opt.id);
                  return (
                    <div 
                      key={opt.id}
                      onClick={() => togglePurpose(opt.id)}
                      className={`relative flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/30 hover:bg-muted/50"
                      }`}
                    >
                      <Checkbox checked={isSelected} className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className={`w-5 h-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                          <h4 className="font-medium text-lg">{opt.title}</h4>
                        </div>
                        <p className="text-muted-foreground text-sm pl-7">{opt.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="ghost" onClick={() => setStep(1)} className="h-12 px-6">Back</Button>
                <Button 
                  onClick={handleComplete} 
                  disabled={purposes.length === 0 || updateMutation.isPending} 
                  className="h-12 px-8"
                >
                  {updateMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Setup"}
                </Button>
              </div>
            </CardContent>
          </div>
        )}
      </Card>
    </div>
  );
}