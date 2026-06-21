import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { AIChatbot } from "../chat/AIChatbot";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground selection:bg-primary/30">
      <Header />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
      <AIChatbot />
    </div>
  );
}