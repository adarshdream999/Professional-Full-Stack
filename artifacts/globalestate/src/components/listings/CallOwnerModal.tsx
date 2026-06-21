import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Phone, PhoneCall } from "lucide-react";

interface CallOwnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string | null | undefined;
  ownerName: string;
}

export function CallOwnerModal({ isOpen, onClose, phone, ownerName }: CallOwnerModalProps) {
  const [isRinging, setIsRinging] = useState(false);

  const handleCall = () => {
    setIsRinging(true);
    
    // Play tone using Web Audio API
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // 440 Hz
      oscillator.frequency.setValueAtTime(480, audioCtx.currentTime + 0.5); // 480 Hz
      
      gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 2);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 2);
    } catch (e) {
      console.error("Audio API not supported");
    }

    setTimeout(() => {
      setIsRinging(false);
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl flex items-center gap-2">
            <Phone className="w-6 h-6 text-primary" /> Contact Owner
          </DialogTitle>
          <DialogDescription>
            You are about to call {ownerName}.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          <div className={`w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center ${isRinging ? 'animate-pulse bg-primary/20' : ''}`}>
            <PhoneCall className={`w-12 h-12 text-primary ${isRinging ? 'animate-bounce' : ''}`} />
          </div>
          <div className="text-3xl font-mono tracking-wider font-bold">
            {phone || "+91 98765 43210"}
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Standard calling rates apply as per your carrier.
          </p>
        </div>

        <DialogFooter className="sm:justify-center flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} disabled={isRinging}>
            Cancel
          </Button>
          <Button onClick={handleCall} disabled={isRinging} className="min-w-[120px]">
            {isRinging ? "Calling..." : "Call Now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}