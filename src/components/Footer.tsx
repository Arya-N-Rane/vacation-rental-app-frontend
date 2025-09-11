import { Home, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Home className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">TripNest</span>
            </div>
            <p className="text-background/80 max-w-xs">
              Find your perfect vacation rental and create unforgettable memories around the world.
            </p>
            <div className="flex space-x-4">
              <Button variant="ghost" size="icon" className="text-background hover:text-primary">
                <Facebook className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-background hover:text-primary">
                <Twitter className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-background hover:text-primary">
                <Instagram className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-background hover:text-primary">
                <Youtube className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-background/80 hover:text-primary transition-smooth">Home</Link></li>
              <li><Link to="/search" className="text-background/80 hover:text-primary transition-smooth">Properties</Link></li>
              <li><Link to="/register/host" className="text-background/80 hover:text-primary transition-smooth">Become a Host</Link></li>
              <li><Link to="/" className="text-background/80 hover:text-primary transition-smooth">About Us</Link></li>
              <li><Link to="/" className="text-background/80 hover:text-primary transition-smooth">Contact</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-background/80 hover:text-primary transition-smooth">Help Center</a></li>
              <li><a href="#" className="text-background/80 hover:text-primary transition-smooth">Safety Information</a></li>
              <li><a href="#" className="text-background/80 hover:text-primary transition-smooth">Cancellation Options</a></li>
              <li><a href="#" className="text-background/80 hover:text-primary transition-smooth">Report Issues</a></li>
              <li><a href="#" className="text-background/80 hover:text-primary transition-smooth">Trust & Safety</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="text-background/80 text-sm">Mumbai, Maharashtra, India</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-primary" />
                <span className="text-background/80 text-sm">+91 9876543211</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-background/80 text-sm">support@tripnest.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-background/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-background/60 text-sm mb-4 md:mb-0">
            © 2024 TripNest. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm">
            <a href="#" className="text-background/60 hover:text-primary transition-smooth">Privacy Policy</a>
            <a href="#" className="text-background/60 hover:text-primary transition-smooth">Terms of Service</a>
            <a href="#" className="text-background/60 hover:text-primary transition-smooth">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;