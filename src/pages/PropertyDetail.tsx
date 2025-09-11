import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { propertyAPI, userAPI, Property, CreateBookingRequest } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MapPin, 
  Users, 
  Bed, 
  Bath, 
  Star, 
  Calendar,
  IndianRupee,
  Wifi,
  Car,
  Coffee,
  Tv,
  Waves,
  Mountain,
  Home,
  ArrowLeft
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [bookingDates, setBookingDates] = useState({
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (id) {
      fetchProperty();
    }
  }, [id]);

  const fetchProperty = async () => {
    try {
      setLoading(true);
      const response = await propertyAPI.getById(parseInt(id!));
      setProperty(response.data);
    } catch (error) {
      console.error('Error fetching property:', error);
      setError('Property not found');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!bookingDates.startDate || !bookingDates.endDate) {
      setError('Please select check-in and check-out dates');
      return;
    }

    if (new Date(bookingDates.startDate) >= new Date(bookingDates.endDate)) {
      setError('Check-out date must be after check-in date');
      return;
    }

    try {
      setBookingLoading(true);
      setError('');
      
      const bookingData: CreateBookingRequest = {
        propertyId: property!.id,
        startDate: bookingDates.startDate,
        endDate: bookingDates.endDate,
      };

      await userAPI.createBooking(bookingData);
      navigate('/user/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const getAmenityIcon = (amenity: string) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('wifi') || amenityLower.includes('internet')) return <Wifi className="h-4 w-4" />;
    if (amenityLower.includes('parking') || amenityLower.includes('garage')) return <Car className="h-4 w-4" />;
    if (amenityLower.includes('coffee') || amenityLower.includes('kitchen')) return <Coffee className="h-4 w-4" />;
    if (amenityLower.includes('tv') || amenityLower.includes('television')) return <Tv className="h-4 w-4" />;
    if (amenityLower.includes('pool') || amenityLower.includes('beach')) return <Waves className="h-4 w-4" />;
    if (amenityLower.includes('mountain') || amenityLower.includes('view')) return <Mountain className="h-4 w-4" />;
    return <Home className="h-4 w-4" />;
  };

  const calculateTotalPrice = () => {
    if (!bookingDates.startDate || !bookingDates.endDate || !property) return 0;
    const days = differenceInDays(new Date(bookingDates.endDate), new Date(bookingDates.startDate));
    return days * property.price;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-lg">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <Home className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Property not found</h3>
            <p className="mt-1 text-sm text-gray-500">The property you're looking for doesn't exist.</p>
            <Button className="mt-4" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="outline"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Property Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <div className="aspect-video bg-gray-200 relative">
                {property.imageUrl ? (
                  <img
                    src={property.imageUrl}
                    alt={property.title}
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center rounded-t-lg">
                    <Home className="h-16 w-16 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="text-lg px-3 py-1">
                    ₹{property.price}/night
                  </Badge>
                </div>
              </div>
              <CardContent className="p-6">
                <CardTitle className="text-2xl mb-2">{property.title}</CardTitle>
                <CardDescription className="flex items-center mb-4">
                  <MapPin className="h-4 w-4 mr-1" />
                  {property.location}
                </CardDescription>
                <p className="text-gray-700 mb-6">{property.description}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="flex items-center text-gray-600">
                    <Users className="h-5 w-5 mr-2" />
                    <span>{property.maxGuests} guests</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Bed className="h-5 w-5 mr-2" />
                    <span>{property.bedrooms} bedrooms</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Bath className="h-5 w-5 mr-2" />
                    <span>{property.bathrooms} bathrooms</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Star className="h-5 w-5 mr-2 text-yellow-400 fill-current" />
                    <span>4.5 rating</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center text-sm text-gray-600">
                        {getAmenityIcon(amenity)}
                        <span className="ml-2">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Book this property</span>
                  <span className="text-2xl font-bold">₹{property.price}</span>
                </CardTitle>
                <CardDescription>per night</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Check-in</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={bookingDates.startDate}
                      onChange={(e) => setBookingDates(prev => ({ ...prev, startDate: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Check-out</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={bookingDates.endDate}
                      onChange={(e) => setBookingDates(prev => ({ ...prev, endDate: e.target.value }))}
                      min={bookingDates.startDate || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                {bookingDates.startDate && bookingDates.endDate && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>₹{property.price} × {differenceInDays(new Date(bookingDates.endDate), new Date(bookingDates.startDate))} nights</span>
                      <span>₹{calculateTotalPrice()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Service fee</span>
                      <span>₹0</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span>₹{calculateTotalPrice()}</span>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={handleBooking}
                  disabled={bookingLoading || !bookingDates.startDate || !bookingDates.endDate}
                >
                  {bookingLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4 mr-2" />
                      {isAuthenticated ? 'Book Now' : 'Login to Book'}
                    </>
                  )}
                </Button>

                {!isAuthenticated && (
                  <p className="text-sm text-gray-500 text-center">
                    You need to be logged in to make a booking
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;


