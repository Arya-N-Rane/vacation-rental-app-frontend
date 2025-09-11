import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { userAPI, Booking, Review } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Star, MessageSquare, Trash2, Home, ArrowLeft } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { format, differenceInDays } from 'date-fns';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewDraft, setReviewDraft] = useState<{ [bookingId: number]: { rating: number; comment: string } }>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, reviewsRes] = await Promise.all([
        userAPI.getBookings(),
        userAPI.getReviews(),
      ]);
      setBookings(bookingsRes.data.content || []);
      setReviews(reviewsRes.data.content || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get property name safely
  const getPropertyName = (booking: Booking) => {
    if (booking.property?.title) return booking.property.title;
    return 'Property';
  };

  // Helper function to get property location safely
  const getPropertyLocation = (booking: Booking) => {
    if (booking.property?.location) return booking.property.location;
    return '—';
  };

  // Helper function to get max guests safely
  const getMaxGuests = (booking: Booking) => {
    if (booking.property?.maxGuests) return booking.property.maxGuests;
    return 0;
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
      }
      
      return nights * propertyPrice;
    } catch (error) {
      console.error('Error calculating booking total:', error);
      return 0;
    }
  };

  const submitReview = async (booking: Booking) => {
    const draft = reviewDraft[booking.id];
    if (!draft?.rating || !draft.comment) return;
    try {
      await userAPI.createReview({ propertyId: booking.property?.id || (booking as any).propertyId || 0, rating: draft.rating, comment: draft.comment });
      const refreshed = await userAPI.getReviews();
      setReviews(refreshed.data.content || []);
      setReviewDraft((prev) => ({ ...prev, [booking.id]: { rating: 0, comment: '' } }));
    } catch (e) {
      console.error('Error submitting review:', e);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    try {
      await userAPI.cancelBooking(bookingId);
      setBookings(bookings.filter(booking => booking.id !== bookingId));
    } catch (error) {
      console.error('Error canceling booking:', error);
    }
  };

  const handleConfirmBooking = async (bookingId: number) => {
    try {
      await userAPI.confirmBooking(bookingId);
      setBookings(bookings.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'CONFIRMED' as const }
          : booking
      ));
    } catch (error) {
      console.error('Error confirming booking:', error);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await userAPI.deleteReview(reviewId);
      setReviews(reviews.filter(review => review.id !== reviewId));
    } catch (error) {
      console.error('Error deleting review:', error);
    }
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
            <p className="text-gray-600">Manage your bookings and reviews</p>
          </div>
          <Link to="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="bookings">My Bookings</TabsTrigger>
            <TabsTrigger value="reviews">My Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="space-y-6">
            <div className="grid gap-6">
              {bookings.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Start exploring properties to make your first booking!</p>
                    <div className="mt-4">
                      <Button asChild>
                        <Link to="/search">Browse Properties</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                bookings.map((booking) => {
                  const calculatedTotal = calculateBookingTotal(booking);
                  const propertyName = getPropertyName(booking);
                  const propertyLocation = getPropertyLocation(booking);
                  const maxGuests = getMaxGuests(booking);
                  
                  return (
                    <Card key={booking.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-xl">{propertyName}</CardTitle>
                            <CardDescription className="flex items-center mt-1">
                              <MapPin className="h-4 w-4 mr-1" />
                              {propertyLocation}
                            </CardDescription>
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
                            <Users className="h-4 w-4 mr-2" />
                            <span>Max {maxGuests} guests</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="text-lg font-semibold">
                            ₹{calculatedTotal.toFixed(2)}
                          </div>
                          <div className="space-x-2">
                            {booking.status === 'PENDING' && (
                              <Button
                                size="sm"
                                onClick={() => handleConfirmBooking(booking.id)}
                              >
                                Confirm
                              </Button>
                            )}
                            {booking.status === 'PENDING' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCancelBooking(booking.id)}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                      {booking.status === 'CONFIRMED' && (
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              {[1,2,3,4,5].map((n) => (
                                <button
                                  key={n}
                                  className={`h-5 w-5 ${ (reviewDraft[booking.id]?.rating || 0) >= n ? 'text-yellow-400' : 'text-gray-300'}`}
                                  onClick={(e) => { e.preventDefault(); setReviewDraft((prev) => ({ ...prev, [booking.id]: { rating: n, comment: prev[booking.id]?.comment || '' } })); }}
                                  aria-label={`Rate ${n}`}
                                >
                                  <Star className="h-5 w-5" />
                                </button>
                              ))}
                            </div>
                            <Textarea
                              placeholder="Share your experience"
                              value={reviewDraft[booking.id]?.comment || ''}
                              onChange={(e) => setReviewDraft((prev) => ({ ...prev, [booking.id]: { rating: prev[booking.id]?.rating || 0, comment: e.target.value } }))}
                            />
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => submitReview(booking)}>Submit Review</Button>
                              <Button size="sm" variant="outline" onClick={() => setReviewDraft((prev) => ({ ...prev, [booking.id]: { rating: 0, comment: '' } }))}>Clear</Button>
                            </div>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <div className="grid gap-6">
              {reviews.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Star className="mx-auto h-12 w-12 text-gray-40" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Share your experience by writing reviews for properties you've stayed at!</p>
                    <div className="mt-4">
                      <Button asChild>
                        <Link to="/search">Find a property to review</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                reviews.map((review) => (
                  <Card key={review.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{review.property?.title || 'Property'}</CardTitle>
                          <CardDescription className="flex items-center mt-1">
                            <MapPin className="h-4 w-4 mr-1" />
                            {review.property?.location || '—'}
                          </CardDescription>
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
                      {review.hostReply && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center mb-2">
                            <MessageSquare className="h-4 w-4 mr-2 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">Host Reply:</span>
                          </div>
                          <p className="text-sm text-gray-600">{review.hostReply}</p>
                        </div>
                      )}
                      <div className="mt-4">
                        <Button asChild variant="outline">
                          <Link to={`/properties/${review.property?.id ?? ''}`}>Review another stay</Link>
                        </Button>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <span className="text-sm text-gray-500">
                          {format(new Date(review.createdAt), 'MMM dd, yyyy')}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteReview(review.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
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

export default UserDashboard;