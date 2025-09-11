import { useEffect, useState } from "react";
import PropertyCard from "./PropertyCard";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { propertyAPI, Property } from "@/lib/api";
import { Link } from "react-router-dom";

const FeaturedProperties = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await propertyAPI.search({ page: 0, size: 6, sort: "createdAt", direction: "desc" });
        setItems(res?.data?.content || []);
      } catch (e) {
        setItems([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleFavoriteToggle = (propertyId: string) => {
    setFavorites(prev => 
      prev.includes(propertyId)
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  return (
    <section className="py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Featured Properties
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover our handpicked selection of the most amazing vacation rentals around the world
          </p>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 bg-gray-100 rounded-lg animate-pulse" />
            ))
          ) : items.length === 0 ? (
            <div className="col-span-3 text-center text-muted-foreground">No properties yet.</div>
          ) : (
            items.map((p) => (
              <PropertyCard
                key={p.id}
                id={String(p.id)}
                title={p.title}
                location={p.location}
                price={p.price}
                rating={4.5}
                reviewCount={0}
                imageUrl={(p.imageUrls && p.imageUrls[0]) || p.imageUrl}
                maxGuests={p.maxGuests}
                bedrooms={p.bedrooms}
                bathrooms={p.bathrooms}
                amenities={p.amenities}
                isFavorite={favorites.includes(String(p.id))}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))
          )}
        </div>

        {/* View More Button */}
        <div className="text-center">
          <Button variant="outline" size="lg" className="group" asChild>
            <Link to="/search">
              View All Properties
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-smooth" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProperties;