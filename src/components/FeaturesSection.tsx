import { Shield, Clock, Heart, Award, Globe, Headphones } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Secure Booking",
    description: "Book with confidence knowing your payment and personal information are protected with bank-level security.",
  },
  {
    icon: Clock,
    title: "24/7 Support",
    description: "Our dedicated support team is available around the clock to help you with any questions or concerns.",
  },
  {
    icon: Heart,
    title: "Verified Properties",
    description: "Every property is personally verified by our team to ensure quality, safety, and accuracy of listings.",
  },
  {
    icon: Award,
    title: "Best Price Guarantee",
    description: "Find a lower price elsewhere? We'll match it and give you an additional 10% off your booking.",
  },
  {
    icon: Globe,
    title: "Global Coverage",
    description: "Discover amazing properties in over 100 countries worldwide, from city apartments to remote retreats.",
  },
  {
    icon: Headphones,
    title: "Instant Confirmation",
    description: "Get immediate booking confirmation and detailed check-in instructions sent directly to your email.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Why Choose TripNest?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We make finding and booking your perfect vacation rental simple, secure, and stress-free
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className="group bg-card rounded-2xl p-8 shadow-soft hover:shadow-medium transition-smooth animate-fade-up"
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-xl mb-6 group-hover:scale-110 transition-bounce">
                  <Icon className="h-8 w-8 text-white" />
                </div>
                
                <h3 className="text-xl font-semibold mb-4 text-card-foreground group-hover:text-primary transition-smooth">
                  {feature.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-hero rounded-3xl p-12 animate-fade-up">
            <h3 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Ready to Start Your Adventure?
            </h3>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of travelers who have found their perfect vacation rentals with TripNest
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/search" className="bg-gradient-primary text-white px-8 py-4 rounded-xl font-semibold shadow-large hover:shadow-glow hover:scale-105 transition-bounce">
                Browse Properties
              </a>
              <a href="/register/host" className="bg-white/10 text-foreground border border-border px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-smooth">
                Become a Host
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;