import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, LoginInputMethod } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Building2, Smartphone, Loader2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const loginMutation = useLogin();
  
  const [step, setStep] = useState<"method" | "phone" | "otp">("method");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  const handleGoogleLogin = () => {
    loginMutation.mutate(
      { data: { method: LoginInputMethod.google, name: "Demo User", email: "demo@example.com" } },
      {
        onSuccess: (data) => {
          login(data.user, data.token);
          if (!data.user.purposes || data.user.purposes.length === 0) {
            setLocation("/onboarding");
          } else {
            setLocation("/");
          }
        }
      }
    );
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 10) setStep("otp");
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 6) {
      loginMutation.mutate(
        { data: { method: LoginInputMethod.otp, phone, name: "Mobile User" } },
        {
          onSuccess: (data) => {
            login(data.user, data.token);
            if (!data.user.purposes || data.user.purposes.length === 0) {
              setLocation("/onboarding");
            } else {
              setLocation("/");
            }
          }
        }
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md border-border/50 shadow-2xl">
        <CardHeader className="space-y-3 text-center pt-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-2 shadow-lg shadow-primary/20">
            <Building2 className="w-6 h-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-serif">Welcome to GlobalEstate</CardTitle>
          <CardDescription>
            Sign in to access premium real estate services
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-8">
          {step === "method" && (
            <div className="space-y-4">
              <Button 
                variant="outline" 
                className="w-full h-12 text-base font-normal flex items-center justify-center gap-3 bg-background hover:bg-muted/50"
                onClick={handleGoogleLogin}
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <FcGoogle className="w-5 h-5" />}
                Continue with Google
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Button 
                variant="secondary" 
                className="w-full h-12 text-base font-normal flex items-center justify-center gap-3"
                onClick={() => setStep("phone")}
              >
                <Smartphone className="w-5 h-5" />
                Continue with Mobile
              </Button>
            </div>
          )}

          {step === "phone" && (
            <form onSubmit={handlePhoneSubmit} className="space-y-6 animate-in slide-in-from-right-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Enter your mobile number</label>
                <div className="flex gap-2">
                  <div className="flex items-center justify-center px-3 border rounded-md bg-muted text-sm text-muted-foreground font-mono">
                    +91
                  </div>
                  <Input 
                    type="tel" 
                    placeholder="98765 43210" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 font-mono text-lg h-12"
                    autoFocus
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" type="button" onClick={() => setStep("method")} className="h-12 w-full">Back</Button>
                <Button type="submit" className="h-12 w-full" disabled={phone.length < 10}>Send OTP</Button>
              </div>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleOtpSubmit} className="space-y-6 animate-in slide-in-from-right-4">
              <div className="space-y-4 text-center">
                <label className="text-sm font-medium">Enter 6-digit OTP sent to +91 {phone}</label>
                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp} autoFocus>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className="w-12 h-14 text-lg" />
                      <InputOTPSlot index={1} className="w-12 h-14 text-lg" />
                      <InputOTPSlot index={2} className="w-12 h-14 text-lg" />
                      <InputOTPSlot index={3} className="w-12 h-14 text-lg" />
                      <InputOTPSlot index={4} className="w-12 h-14 text-lg" />
                      <InputOTPSlot index={5} className="w-12 h-14 text-lg" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" type="button" onClick={() => setStep("phone")} className="h-12 w-full" disabled={loginMutation.isPending}>Back</Button>
                <Button type="submit" className="h-12 w-full" disabled={otp.length !== 6 || loginMutation.isPending}>
                  {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}