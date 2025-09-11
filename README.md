# Vacation Rental Platform

A comprehensive vacation rental platform built with React, TypeScript, and modern web technologies. This application provides a complete solution for property owners (hosts), guests (users), and administrators to manage vacation rentals.

## Features

### 🏠 For Guests (Users)
- **Property Search & Discovery**: Advanced search with filters for location, price, guests, amenities
- **Property Details**: Detailed property information with images, amenities, and reviews
- **Booking Management**: Create, confirm, and cancel bookings
- **Review System**: Rate and review properties after stays
- **User Dashboard**: Manage bookings and reviews in one place

### 🏡 For Hosts
- **Property Management**: Create, edit, and delete property listings
- **Booking Management**: View and manage incoming bookings
- **Review Management**: Respond to guest reviews
- **Host Dashboard**: Comprehensive overview of properties and performance
- **Approval System**: Host accounts require admin approval

### 👨‍💼 For Administrators
- **User Management**: Manage all users and hosts
- **Host Approval**: Approve or reject host applications
- **Property Oversight**: Monitor all properties on the platform
- **Booking Analytics**: View all bookings across the platform
- **Review Moderation**: Manage reviews and content

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI Components**: Radix UI, Tailwind CSS, Shadcn/ui
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Routing**: React Router DOM
- **Form Handling**: React Hook Form with Zod validation
- **Date Handling**: date-fns
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend API running on `http://localhost:8080`

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd locale-haven
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Environment variables

Create a `.env` file in the project root (same folder as `package.json`). Example:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

These are available in code via `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY`. A helper client is provided in `src/lib/supabase.ts`.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (buttons, inputs, etc.)
│   ├── Header.tsx      # Main navigation header
│   └── ProtectedRoute.tsx # Route protection component
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication state management
├── lib/                # Utility libraries
│   ├── api.ts          # API service layer
│   └── utils.ts        # Helper functions
├── pages/              # Page components
│   ├── Index.tsx       # Home page
│   ├── Login.tsx       # Login page
│   ├── RegisterUser.tsx # User registration
│   ├── RegisterHost.tsx # Host registration
│   ├── UserDashboard.tsx # User dashboard
│   ├── HostDashboard.tsx # Host dashboard
│   ├── AdminDashboard.tsx # Admin dashboard
│   ├── PropertySearch.tsx # Property search
│   ├── PropertyDetail.tsx # Property details
│   ├── CreateProperty.tsx # Create property form
│   └── EditProperty.tsx # Edit property form
└── App.tsx             # Main app component with routing
```

## API Integration

The application integrates with a REST API with the following endpoints:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register/user` - User registration
- `POST /api/auth/register/host` - Host registration
- `GET /api/auth/me` - Get current user profile

### Properties
- `GET /api/properties/search` - Search properties
- `GET /api/properties/:id` - Get property details

### User Operations
- `GET /api/user/bookings` - Get user bookings
- `POST /api/user/bookings` - Create booking
- `PUT /api/user/bookings/:id/confirm` - Confirm booking
- `DELETE /api/user/bookings/:id` - Cancel booking
- `GET /api/user/reviews` - Get user reviews
- `POST /api/user/reviews` - Create review
- `DELETE /api/user/reviews/:id` - Delete review

### Host Operations
- `GET /api/host/profile` - Get host profile
- `GET /api/host/properties` - Get host properties
- `POST /api/host/properties` - Create property
- `PUT /api/host/properties/:id` - Update property
- `DELETE /api/host/properties/:id` - Delete property
- `GET /api/host/bookings` - Get host bookings
- `GET /api/host/reviews` - Get host reviews
- `POST /api/host/reviews/:id/reply` - Reply to review

### Admin Operations
- `GET /api/admin/hosts/pending` - Get pending hosts
- `PUT /api/admin/hosts/:id/status` - Update host status
- `GET /api/admin/hosts` - Get all hosts
- `GET /api/admin/users` - Get all users
- `GET /api/admin/properties` - Get all properties
- `GET /api/admin/bookings` - Get all bookings
- `GET /api/admin/reviews` - Get all reviews
- `DELETE /api/admin/hosts/:id` - Delete host
- `DELETE /api/admin/users/:id` - Delete user
- `DELETE /api/admin/properties/:id` - Delete property
- `DELETE /api/admin/reviews/:id` - Delete review

## User Roles

### User
- Browse and search properties
- Make bookings
- Write reviews
- Manage their bookings and reviews

### Host
- Create and manage property listings
- View and manage bookings for their properties
- Respond to reviews
- Requires admin approval to become active

### Admin
- Approve/reject host applications
- Manage all users, hosts, properties, and bookings
- Full platform oversight

## Key Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control
- Protected routes
- Automatic token refresh

### 🎨 Modern UI/UX
- Responsive design
- Dark/light theme support
- Accessible components
- Smooth animations and transitions

### 📱 Mobile-First Design
- Fully responsive layout
- Touch-friendly interactions
- Mobile-optimized forms

### 🚀 Performance
- Code splitting
- Lazy loading
- Optimized bundle size
- Fast page transitions

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Quality

The project uses:
- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Husky for git hooks

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.
