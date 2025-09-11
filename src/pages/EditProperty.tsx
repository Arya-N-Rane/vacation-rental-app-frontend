import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { hostAPI, CreatePropertyRequest, Property } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

const editPropertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  location: z.string().min(5, 'Location must be at least 5 characters'),
  price: z.number().min(1, 'Price must be greater than 0'),
  maxGuests: z.number().min(1, 'Max guests must be at least 1'),
  bedrooms: z.number().min(0, 'Bedrooms must be 0 or more'),
  bathrooms: z.number().min(0, 'Bathrooms must be 0 or more'),
  imageUrl: z.string().url('Must be a valid URL'),
  imageUrls: z.array(z.string().url('Must be a valid URL')).optional(),
  amenities: z.array(z.string()).min(1, 'At least one amenity is required'),
});

type EditPropertyFormData = z.infer<typeof editPropertySchema>;

const EditProperty = () => {
  const { id } = useParams<{ id: string }>();
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [property, setProperty] = useState<Property | null>(null);
  const [newAmenity, setNewAmenity] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<EditPropertyFormData>({
    resolver: zodResolver(editPropertySchema),
  });

  const amenities = watch('amenities') || [];
  const imageUrls = watch('imageUrls') || [];

  useEffect(() => {
    if (id) {
      fetchProperty();
    }
  }, [id]);

  const fetchProperty = async () => {
    try {
      setLoading(true);
      const response = await hostAPI.getProperties();
      const propertyData = response.data.content?.find(p => p.id === parseInt(id!));
      
      if (propertyData) {
        setProperty(propertyData);
        reset({
          title: propertyData.title,
          description: propertyData.description,
          location: propertyData.location,
          price: propertyData.price,
          maxGuests: propertyData.maxGuests,
          bedrooms: propertyData.bedrooms,
          bathrooms: propertyData.bathrooms,
          imageUrl: propertyData.imageUrl,
          amenities: propertyData.amenities,
          imageUrls: propertyData.imageUrls || [],
        });
      } else {
        setError('Property not found');
      }
    } catch (err: any) {
      setError('Failed to load property');
    } finally {
      setLoading(false);
    }
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !amenities.includes(newAmenity.trim())) {
      setValue('amenities', [...amenities, newAmenity.trim()]);
      setNewAmenity('');
    }
  };

  const addImageUrl = () => {
    if (newImageUrl.trim()) {
      setValue('imageUrls', [...imageUrls, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const removeImageUrl = (index: number) => {
    setValue('imageUrls', imageUrls.filter((_, i) => i !== index));
  };

  const removeAmenity = (index: number) => {
    setValue('amenities', amenities.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: EditPropertyFormData) => {
    try {
      setLoading(true);
      setError('');
      const payload: CreatePropertyRequest = {
        ...data,
        amenities: Array.isArray(data.amenities) ? data.amenities : [],
        imageUrls: data.imageUrls && data.imageUrls.length ? data.imageUrls : undefined,
      } as CreatePropertyRequest;
      await hostAPI.updateProperty(parseInt(id!), payload);
      navigate('/host/dashboard');
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Failed to update property';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-lg">Loading property...</p>
        </div>
      </div>
    );
  }

  if (error && !property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <h3 className="mt-2 text-sm font-medium text-gray-900">Property not found</h3>
            <p className="mt-1 text-sm text-gray-500">The property you're trying to edit doesn't exist.</p>
            <Button className="mt-4" onClick={() => navigate('/host/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate('/host/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Property</h1>
          <p className="text-gray-600">Update your property listing details</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Property Information</CardTitle>
            <CardDescription>
              Update the details about your property listing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Property Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Beautiful Beachfront Villa"
                    {...register('title')}
                  />
                  {errors.title && (
                    <p className="text-sm text-red-500">{errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    placeholder="e.g., Miami Beach, FL"
                    {...register('location')}
                  />
                  {errors.location && (
                    <p className="text-sm text-red-500">{errors.location.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your property in detail..."
                  rows={4}
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-sm text-red-500">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Night ($) *</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="250"
                    {...register('price', { valueAsNumber: true })}
                  />
                  {errors.price && (
                    <p className="text-sm text-red-500">{errors.price.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxGuests">Maximum Guests *</Label>
                  <Input
                    id="maxGuests"
                    type="number"
                    placeholder="6"
                    {...register('maxGuests', { valueAsNumber: true })}
                  />
                  {errors.maxGuests && (
                    <p className="text-sm text-red-500">{errors.maxGuests.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="bedrooms">Bedrooms</Label>
                  <Input
                    id="bedrooms"
                    type="number"
                    placeholder="3"
                    {...register('bedrooms', { valueAsNumber: true })}
                  />
                  {errors.bedrooms && (
                    <p className="text-sm text-red-500">{errors.bedrooms.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bathrooms">Bathrooms</Label>
                  <Input
                    id="bathrooms"
                    type="number"
                    placeholder="2"
                    {...register('bathrooms', { valueAsNumber: true })}
                  />
                  {errors.bathrooms && (
                    <p className="text-sm text-red-500">{errors.bathrooms.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL *</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  {...register('imageUrl')}
                />
                {errors.imageUrl && (
                  <p className="text-sm text-red-500">{errors.imageUrl.message}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label>Additional Image URLs (Supabase/Public URLs)</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Paste Supabase public URL or any image link"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addImageUrl())}
                  />
                  <Button type="button" onClick={addImageUrl}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {imageUrls.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {imageUrls.map((url: string, index: number) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                        <a href={url} target="_blank" className="text-sm text-blue-600 underline truncate" rel="noreferrer">
                          {url}
                        </a>
                        <button type="button" onClick={() => removeImageUrl(index)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Label>Amenities *</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add an amenity (e.g., WiFi, Pool, Parking)"
                    value={newAmenity}
                    onChange={(e) => setNewAmenity(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                  />
                  <Button type="button" onClick={addAmenity}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                {amenities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {amenities.map((amenity, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
                      >
                        <span>{amenity}</span>
                        <button
                          type="button"
                          onClick={() => removeAmenity(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {errors.amenities && (
                  <p className="text-sm text-red-500">{errors.amenities.message}</p>
                )}
              </div>

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/host/dashboard')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    'Update Property'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditProperty;


