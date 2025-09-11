import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { hostAPI, Property, Booking, Review } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Home, 
  Calendar, 
  Star, 
  MapPin, 
  Users, 
  IndianRupee, 
  Edit, 
  Trash2, 
  Plus,
  MessageSquare,
  AlertCircle,
  ArrowLeft,
  Send
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, differenceInDays } from 'date-fns';

const HostDashboard = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [propertiesRes, bookingsRes, reviewsRes] = await Promise.all([
        hostAPI.getProperties(),
        hostAPI.getBookings(),
        hostAPI.getReviews(),
      ]);
      setProperties(propertiesRes.data.content || []);
      setBookings(bookingsRes.data.content || []);
      setReviews(reviewsRes.data.content || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProperty = async (propertyId: number) => {
    try {
      await hostAPI.deleteProperty(propertyId);
      setProperties(properties.filter(property => property.id !== propertyId));
    } catch (error) {
      console.error('Error deleting property:', error);
    }
  };

  const handleAddReply = async (reviewId: number) => {
    if (!replyText.trim()) return;
    
    try {
      await hostAPI.addReviewReply(reviewId, replyText);
      setReviews(reviews.map(review => 
        review.id === reviewId 
          ? { ...review, hostReply: replyText }
          : review
      ));
      setReplyingTo(null);
      setReplyText('');
    } catch (error) {
      console.error('Error adding reply:', error);
    }
  };

  const startReply = (reviewId: number) => {
    setReplyingTo(reviewId);
    // Pre-fill with existing reply if editing
    const review = reviews.find(r => r.id === reviewId);
    if (review?.hostReply) {
      setReplyText(review.hostReply);
    } else {
      setReplyText('');
    }
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyText('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Helper function to get property title safely
  const getPropertyTitle = (review: Review) => {
    if (review.property?.title) return review.property.title;
    
    // Try to find property in properties list
    if (review.propertyId) {
      const property = properties.find(p => p.id === review.propertyId);
      if (property?.title) return property.title;
      return `Property #${review.propertyId}`;
    }
    
    return 'Unknown Property';
  };

  // Helper function to get user name safely
  const getUserName = (review: Review) => {
    if (review.user?.name) return review.user.name;
    
    // For host dashboard, we might not have user data, so use a generic name
    return 'Guest User';
  };

  // Helper function to calculate booking total price
  const calculateBookingTotal = (booking: Booking) => {
    // If the booking already has a valid totalPrice, use it
    if (booking.totalPrice && booking.totalPrice > 0) {
      return booking.totalPrice;
    }
    
    // Otherwise calculate based on property price and duration
    try {
      const startDate = new Date(booking.startDate);
      const endDate = new Date(booking.endDate);
      const nights = Math.max(1, differenceInDays(endDate, startDate));
      
      // Find the property to get its price
      let propertyPrice = 0;
      if (booking.property?.price) {
        propertyPrice = booking.property.price;
      } else if (booking.propertyId) {
        const property = properties.find(p => p.id === booking.propertyId);
        propertyPrice = property?.price || 0;
      }
      
      return nights * propertyPrice;
    } catch (error) {
      console.error('Error calculating booking total:', error);
      return 0;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Host Dashboard</h1>
              <p className="text-gray-600">Manage your properties, bookings, and reviews</p>
            </div>
            <Link to="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Home className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Properties</p>
                  <p className="text-2xl font-bold text-gray-900">{properties.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Reviews</p>
                  <p className="text-2xl font-bold text-gray-900">{reviews.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <IndianRupee className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{bookings.reduce((sum, booking) => sum + calculateBookingTotal(booking), 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="properties" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="properties">Properties</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="properties" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">My Properties</h2>
              <Button asChild>
                <Link to="/host/properties/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Property
                </Link>
              </Button>
            </div>
            
            <div className="grid gap-6">
              {properties.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Home className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No properties yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Start by adding your first property!</p>
                    <Button className="mt-4" asChild>
                      <Link to="/host/properties/new">Add Property</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                properties.map((property) => (
                  <Card key={property.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">{property.title}</CardTitle>
                          <CardDescription className="flex items-center mt-1">
                            <MapPin className="h-4 w-4 mr-1" />
                            {property.location}
                          </CardDescription>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" asChild>
                            <Link to={`/host/properties/${property.id}/edit`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Link>
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleDeleteProperty(property.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 mb-4">{property.description}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <IndianRupee className="h-4 w-4 mr-2" />
                          <span>₹{property.price}/night</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Users className="h-4 w-4 mr-2" />
                          <span>{property.maxGuests} guests</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Home className="h-4 w-4 mr-2" />
                          <span>{property.bedrooms} beds, {property.bathrooms} baths</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Star className="h-4 w-4 mr-2" />
                          <span>4.5 rating</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            <h2 className="text-xl font-semibold">Property Bookings</h2>
            <div className="grid gap-6">
              {bookings.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Bookings will appear here when guests book your properties!</p>
                  </CardContent>
                </Card>
              ) : (
                bookings.map((booking) => {
                  const calculatedTotal = calculateBookingTotal(booking);
                  
                  return (
                    <Card key={booking.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{booking.property?.title || 'Property'}</CardTitle>
                            <CardDescription>Booked by {booking.user?.name || 'Guest'}</CardDescription>
                          </div>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>Check-in: {format(new Date(booking.startDate), 'MMM dd, yyyy')}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>Check-out: {format(new Date(booking.endDate), 'MMM dd, yyyy')}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <IndianRupee className="h-4 w-4 mr-2" />
                            <span>Total: ₹{calculatedTotal.toFixed(2)}</span>
                          </div>
                        </div>
                      </CardContent>
                      <CardContent>
                        <div className="flex gap-2">
                          <Button size="sm" disabled title="Endpoint not implemented">
                            Confirm Booking
                          </Button>
                          <Button size="sm" variant="outline" disabled title="Endpoint not implemented">
                            Cancel Booking
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <h2 className="text-xl font-semibold">Property Reviews</h2>
            <div className="grid gap-6">
              {reviews.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Star className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Reviews from guests will appear here!</p>
                  </CardContent>
                </Card>
              ) : (
                reviews.map((review) => (
                  <Card key={review.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{getPropertyTitle(review)}</CardTitle>
                          <CardDescription>Review by {getUserName(review)}</CardDescription>
                        </div>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 mb-4">{review.comment}</p>
                      
                      {review.hostReply && replyingTo !== review.id ? (
                        <div className="bg-gray-50 p-4 rounded-lg mb-4">
                          <div className="flex items-center mb-2">
                            <MessageSquare className="h-4 w-4 mr-2 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">Your Reply:</span>
                          </div>
                          <p className="text-sm text-gray-600">{review.hostReply}</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-2"
                            onClick={() => startReply(review.id)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Edit Reply
                          </Button>
                        </div>
                      ) : replyingTo === review.id ? (
                        <div className="mb-4">
                          <Textarea
                            placeholder="Write your reply to this review..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="mb-2"
                            rows={3}
                          />
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              onClick={() => handleAddReply(review.id)}
                              disabled={!replyText.trim()}
                            >
                              <Send className="h-4 w-4 mr-1" />
                              Submit Reply
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={cancelReply}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-blue-50 p-4 rounded-lg mb-4">
                          <div className="flex items-center mb-2">
                            <AlertCircle className="h-4 w-4 mr-2 text-blue-600" />
                            <span className="text-sm font-medium text-blue-800">No reply yet</span>
                          </div>
                          <p className="text-sm text-blue-700 mb-2">Consider replying to this review to engage with your guests!</p>
                          <Button 
                            size="sm" 
                            onClick={() => startReply(review.id)}
                          >
                            <MessageSquare className="h-4 w-4 mr-1" />
                            Add Reply
                          </Button>
                        </div>
                      )}
                      
                      <div className="text-sm text-gray-500">
                        {format(new Date(review.createdAt), 'MMM dd, yyyy')}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default HostDashboard;