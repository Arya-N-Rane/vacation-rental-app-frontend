import { Heart, Star, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  isFavorite?: boolean;
  onFavoriteToggle?: (id: string) => void;
}

const PropertyCard = ({
  id,
  title,
  location,
  price,
  rating,
  reviewCount,
  imageUrl,
  maxGuests,
  bedrooms,
  bathrooms,
  amenities,
  isFavorite = false,
  onFavoriteToggle,
}: PropertyCardProps) => {
  return (
    <Link to={`/properties/${id}`} className="group bg-card rounded-2xl overflow-hidden shadow-medium hover:shadow-large transition-smooth block">
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
        />
        
        {/* Favorite Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/80 hover:bg-white text-foreground rounded-full"
          onClick={(e) => {
            e.stopPropagation();
            onFavoriteToggle?.(id);
          }}
        >
          <Heart 
            className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} 
          />
        </Button>

        {/* Property Type Badge */}
        <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
          Villa
        </Badge>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-card-foreground group-hover:text-primary transition-smooth line-clamp-1">
              {title}
            </h3>
            <div className="flex items-center gap-1 text-muted-foreground mt-1">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">{location}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{rating}</span>
            <span className="text-sm text-muted-foreground">({reviewCount})</span>
          </div>
        </div>

        {/* Property Details */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <span>{maxGuests} guests</span>
          <span>•</span>
          <span>{bedrooms} bedrooms</span>
          <span>•</span>
          <span>{bathrooms} bathrooms</span>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-4">
          {amenities.slice(0, 3).map((amenity, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {amenities.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{amenities.length - 3} more
            </Badge>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-card-foreground">₹{price}</span>
            <span className="text-sm text-muted-foreground"> / night</span>
          </div>
          
          <Button variant="outline" className="hover:bg-primary hover:text-primary-foreground">
            View Details
          </Button>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;