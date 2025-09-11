import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Calendar, Users } from "lucide-react";
import heroImage from "@/assets/hero-villa.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center text-white">
        <div className="max-w-4xl mx-auto animate-fade-up">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Find Your Perfect
            <span className="block bg-gradient-primary bg-clip-text text-transparent">
              Vacation Rental
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-12 text-white/90 max-w-2xl mx-auto">
            Discover unique places to stay around the world. From beachfront villas to mountain cabins.
          </p>

          {/* Search CTA */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-large max-w-2xl mx-auto animate-float">
            <Button variant="hero" size="lg" className="w-full md:w-auto px-12" asChild>
              <a href="/search">
                <Search className="h-5 w-5 mr-2" />
                Search Properties
              </a>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 text-center">
            <div className="animate-fade-up" style={{animationDelay: '0.1s'}}>
              <div className="text-3xl md:text-4xl font-bold mb-2">10K+</div>
              <div className="text-white/80">Properties</div>
            </div>
            <div className="animate-fade-up" style={{animationDelay: '0.2s'}}>
              <div className="text-3xl md:text-4xl font-bold mb-2">50K+</div>
              <div className="text-white/80">Happy Guests</div>
            </div>
            <div className="animate-fade-up" style={{animationDelay: '0.3s'}}>
              <div className="text-3xl md:text-4xl font-bold mb-2">100+</div>
              <div className="text-white/80">Countries</div>
            </div>
            <div className="animate-fade-up" style={{animationDelay: '0.4s'}}>
              <div className="text-3xl md:text-4xl font-bold mb-2">4.9★</div>
              <div className="text-white/80">Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;