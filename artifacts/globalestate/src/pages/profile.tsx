import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useUpdateProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Loader2, LogOut } from "lucide-react";

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const { user, updateUser, logout } = useAuth();
  const updateMutation = useUpdateProfile();

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [phone, setPhone] = useState(user?.phone || "");

  if (!user) {
    setLocation("/auth");
    return null;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      { data: { name, bio, phone } },
      {
        onSuccess: (data) => {
          updateUser(data);
          toast.success("Profile updated");
        }
      }
    );
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="flex justify-between items-end mb-8">
        <h1 className="text-4xl font-serif font-bold">Profile</h1>
        <Button variant="ghost" onClick={() => { logout(); setLocation("/"); }} className="text-destructive">
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-6 pb-2">
          <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
            <AvatarImage src={user.avatar || undefined} />
            <AvatarFallback className="text-2xl">{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl">{user.name}</CardTitle>
            <p className="text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex gap-2">
              {user.purposes?.map(p => (
                <span key={p} className="text-xs bg-muted px-2 py-1 rounded-md uppercase tracking-wider font-medium">
                  {p.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 border-t mt-4">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone</label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Bio</label>
              <Textarea value={bio} onChange={e => setBio(e.target.value)} rows={4} />
            </div>
            <Button type="submit" disabled={updateMutation.isPending} className="w-full">
              {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}