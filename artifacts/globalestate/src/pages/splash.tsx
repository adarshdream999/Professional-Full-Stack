import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Home } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SplashPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  
  useEffect(() => {
    if (isLoading) return;
    
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setLocation("/");
      } else {
        setLocation("/auth");
      }
    }, 2500);
    
    return () => clearTimeout(timer);
  }, [isAuthenticated, isLoading, setLocation]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary/90 to-primary text-primary-foreground">
      <div className="animate-in fade-in zoom-in slide-in-from-bottom-4 duration-1000 flex flex-col items-center">
        <div className="bg-white/20 p-6 rounded-2xl backdrop-blur-sm mb-6">
          <Home className="w-20 h-20 text-white" />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight font-serif">GlobalEstate</h1>
        <p className="mt-4 text-xl md:text-2xl font-light opacity-90 tracking-wide">Precision meets possibility</p>
      </div>
    </div>
  );
}