import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-card border-t py-12 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <h3 className="font-serif text-xl font-bold text-primary">GlobalEstate</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            The most ambitious real estate platform in India. Precision meets possibility.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Discover</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/listings?category=affordable"><span className="hover:text-primary cursor-pointer">Affordable Rooms & PGs</span></Link></li>
            <li><Link href="/listings?category=land"><span className="hover:text-primary cursor-pointer">Land & Plots</span></Link></li>
            <li><Link href="/listings?category=luxury"><span className="hover:text-primary cursor-pointer">Luxury Estates</span></Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><span className="hover:text-primary cursor-pointer">About Us</span></li>
            <li><span className="hover:text-primary cursor-pointer">Careers</span></li>
            <li><span className="hover:text-primary cursor-pointer">Contact</span></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Legal</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><span className="hover:text-primary cursor-pointer">Terms of Service</span></li>
            <li><span className="hover:text-primary cursor-pointer">Privacy Policy</span></li>
            <li><span className="hover:text-primary cursor-pointer">Cookie Policy</span></li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} GlobalEstate. All rights reserved.</p>
      </div>
    </footer>
  );
}