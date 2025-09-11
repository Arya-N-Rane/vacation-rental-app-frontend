import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { adminAPI, Host, User, Property, Booking, Review } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Users, 
  Home, 
  Calendar, 
  Star, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  Trash2,
  AlertCircle,
  UserCheck,
  UserX,
  ArrowLeft,
  MessageSquare,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, differenceInDays } from 'date-fns';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [pendingHosts, setPendingHosts] = useState<Host[]>([]);
  const [allHosts, setAllHosts] = useState<Host[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [
        pendingHostsRes,
        allHostsRes,
        allUsersRes,
        allPropertiesRes,
        allBookingsRes,
        allReviewsRes
      ] = await Promise.all([
        adminAPI.getPendingHosts(),
        adminAPI.getAllHosts(),
        adminAPI.getAllUsers(),
        adminAPI.getAllProperties(),
        adminAPI.getAllBookings(),
        adminAPI.getAllReviews(),
      ]);
      
      setPendingHosts(pendingHostsRes.data.content || []);
      setAllHosts(allHostsRes.data.content || []);
      setAllUsers(allUsersRes.data.content || []);
      setAllProperties(allPropertiesRes.data.content || []);
      setAllBookings(allBookingsRes.data.content || []);
      setAllReviews(allReviewsRes.data.content || []);
      
      // Debug log to check properties count
      console.log('Total properties fetched:', allPropertiesRes.data.content?.length || 0);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateHostStatus = async (hostId: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      await adminAPI.updateHostStatus(hostId, status);
      setPendingHosts(pendingHosts.filter(host => host.id !== hostId));
      setAllHosts(allHosts.map(host => 
        host.id === hostId 
          ? { ...host, status }
          : host
      ));
    } catch (error) {
      console.error('Error updating host status:', error);
    }
  };

  const handleDeleteHost = async (hostId: number) => {
    try {
      await adminAPI.deleteHost(hostId);
      setAllHosts(allHosts.filter(host => host.id !== hostId));
    } catch (error) {
      console.error('Error deleting host:', error);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    try {
      await adminAPI.deleteUser(userId);
      setAllUsers(allUsers.filter(user => user.id !== userId));
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleDeleteProperty = async (propertyId: number) => {
    try {
      await adminAPI.deleteProperty(propertyId);
      setAllProperties(allProperties.filter(property => property.id !== propertyId));
    } catch (error) {
      console.error('Error deleting property:', error);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await adminAPI.deleteReview(reviewId);
      setAllReviews(allReviews.filter(review => review.id !== reviewId));
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Helper function to get user name from review
  const getUserName = (review: Review) => {
    if (review.user?.name) return review.user.name;
    if (review.userId) {
      const user = allUsers.find(u => u.id === review.userId);
      return user?.name || `User #${review.userId}`;
    }
    return 'Unknown User';
  };

  // Helper function to get property title from review
  const getPropertyTitle = (review: Review) => {
    if (review.property?.title) return review.property.title;
    if (review.propertyId) {
      const property = allProperties.find(p => p.id === review.propertyId);
      return property?.title || `Property #${review.propertyId}`;
    }
    return 'Unknown Property';
  };

  // Helper function to get host name from review
  const getHostName = (review: Review) => {
    if (review.property?.hostName) return review.property.hostName;
    if (review.propertyId) {
      const property = allProperties.find(p => p.id === review.propertyId);
      if (property?.hostName) return property.hostName;
      
      // If we have hostId but not hostName, try to find the host
      if (property?.hostId) {
        const host = allHosts.find(h => h.id === property.hostId);
        return host?.fullName || `Host #${property.hostId}`;
      }
    }
    return 'Unknown Host';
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
      const nights = differenceInDays(endDate, startDate);
      
      // Find the property to get its price
      let propertyPrice = 0;
      if (booking.property?.price) {
        propertyPrice = booking.property.price;
      } else if (booking.propertyId) {
        const property = allProperties.find(p => p.id === booking.propertyId);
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
          <p className="mt-4 text-lg">Loading admin dashboard...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Manage users, hosts, properties, and bookings</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={fetchData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Link to="/">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Hosts</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingHosts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Hosts</p>
                  <p className="text-2xl font-bold text-gray-900">{allHosts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{allUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Home className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Properties</p>
                  <p className="text-2xl font-bold text-gray-900">{allProperties.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">{allBookings.length}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{allReviews.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending-hosts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="pending-hosts">Pending Hosts</TabsTrigger>
            <TabsTrigger value="hosts">All Hosts</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="properties">Properties</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="pending-hosts" className="space-y-6">
            <h2 className="text-xl font-semibold">Pending Host Approvals</h2>
            <div className="grid gap-6">
              {pendingHosts.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No pending approvals</h3>
                    <p className="mt-1 text-sm text-gray-500">All host applications have been processed!</p>
                  </CardContent>
                </Card>
              ) : (
                pendingHosts.map((host) => (
                  <Card key={host.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">{host.fullName}</CardTitle>
                          <CardDescription>{host.email}</CardDescription>
                        </div>
                        <Badge className={getStatusColor(host.status)}>
                          {host.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-gray-600">Phone: {host.phoneNumber}</p>
                          <p className="text-sm text-gray-500">
                            Applied: {format(new Date(host.createdAt || new Date()), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleUpdateHostStatus(host.id, 'APPROVED')}
                          >
                            <UserCheck className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateHostStatus(host.id, 'REJECTED')}
                          >
                            <UserX className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="hosts" className="space-y-6">
            <h2 className="text-xl font-semibold">All Hosts</h2>
            <div className="grid gap-6">
              {allHosts.map((host) => (
                <Card key={host.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{host.fullName}</CardTitle>
                        <CardDescription>{host.email}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(host.status)}>
                          {host.status}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteHost(host.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">Phone: {host.phoneNumber}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <h2 className="text-xl font-semibold">All Users</h2>
            <div className="grid gap-6">
              {allUsers.map((user) => (
                <Card key={user.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{user.name}</CardTitle>
                        <CardDescription>{user.email}</CardDescription>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">Phone: {user.phoneNumber}</p>
                    <Badge className="mt-2">{user.role}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="properties" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">All Properties ({allProperties.length})</h2>
              <Button variant="outline" onClick={fetchData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
            <div className="grid gap-6">
              {allProperties.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Home className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No properties found</h3>
                    <p className="mt-1 text-sm text-gray-500">Properties will appear here once hosts add them</p>
                  </CardContent>
                </Card>
              ) : (
                allProperties.map((property) => (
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
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteProperty(property.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 mb-4">{property.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">₹{property.price}/night</span>
                        <span className="text-sm text-gray-600">Host: {property.hostName}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            <h2 className="text-xl font-semibold">All Bookings</h2>
            <div className="grid gap-6">
              {allBookings.map((booking) => {
                const calculatedTotal = calculateBookingTotal(booking);
                
                return (
                  <Card key={booking.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{booking.property?.title || 'Property'}</CardTitle>
                          <CardDescription>Booked by {booking.user?.name || 'User'}</CardDescription>
                        </div>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>Check-in: {format(new Date(booking.startDate), 'MMM dd, yyyy')}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>Check-out: {format(new Date(booking.endDate), 'MMM dd, yyyy')}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <span>Total: ₹{calculatedTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <h2 className="text-xl font-semibold">All Reviews</h2>
            <div className="grid gap-6">
              {allReviews.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Reviews will appear here once users submit them</p>
                  </CardContent>
                </Card>
              ) : (
                allReviews.map((review) => (
                  <Card key={review.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg flex items-center">
                            <Star className="h-5 w-5 text-yellow-500 mr-1" />
                            {review.rating}/5
                          </CardTitle>
                          <CardDescription>
                            By {getUserName(review)} for {getPropertyTitle(review)}
                          </CardDescription>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteReview(review.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 mb-4">{review.comment}</p>
                      
                      {/* Display host reply if it exists */}
                      {review.hostReply && (
                        <div className="bg-gray-50 p-4 rounded-lg mb-4">
                          <div className="flex items-center mb-2">
                            <MessageSquare className="h-4 w-4 mr-2 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">Host Reply:</span>
                          </div>
                          <p className="text-sm text-gray-600">{review.hostReply}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <span>Created: {format(new Date(review.createdAt || new Date()), 'MMM dd, yyyy')}</span>
                        <div className="flex space-x-2">
                          <Badge variant="outline">
                            User: {getUserName(review)}
                          </Badge>
                          <Badge variant="outline">
                            Host: {getHostName(review)}
                          </Badge>
                        </div>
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

export default AdminDashboard;