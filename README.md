# CVForge - AI-Powered Resume Builder

CVForge is a modern, AI-powered resume builder that helps professionals create perfect resumes tailored to their target roles. Built with Next.js 15, TypeScript, Tailwind CSS, and Supabase.

## Features

- 🤖 **AI-Powered Resume Building** - Get intelligent suggestions for content optimization
- 🎯 **Job-Specific Adaptation** - Paste job URLs to automatically tailor your resume
- 📱 **Responsive Design** - Beautiful, modern interface that works on all devices
- 🔒 **Secure & Private** - Your data is encrypted and never shared
- 📄 **Multiple Export Formats** - PDF, Word, and plain text exports
- 🌍 **Regional Formats** - Support for different regional resume standards
- ⚡ **ATS-Optimized** - All templates pass Applicant Tracking Systems

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Animation**: Framer Motion
- **Forms**: React Hook Form + Zod
- **Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Icons**: Lucide React
- **Theme**: next-themes
- **Package Manager**: Yarn

## Getting Started

### Prerequisites

- Node.js 18+ 
- Yarn package manager
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cvforge
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
   
   Required environment variables:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
   
   # Server-only secrets
   SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
   
   # Database
   DATABASE_URL="your-supabase-postgres-connection-string"
   ```

4. **Configure OAuth providers**
   
   In your Supabase dashboard, configure OAuth providers:
   
   1. Go to Authentication > Providers
   2. Enable Google OAuth
   3. Add your OAuth credentials
   4. Set the redirect URL to: `http://localhost:3000/api/auth/callback` (for development)
   5. For production, use: `https://yourdomain.com/api/auth/callback`
   
   **Important**: The OAuth callback route automatically redirects users based on their role:
   - Admin users → `/admin` dashboard
   - Regular users → `/dashboard`

5. **Set up the database**
   
   Generate and run migrations:
   ```bash
   # Generate migration files
   npx drizzle-kit generate
   
   # Apply migrations to database
   npx drizzle-kit migrate
   ```
   
   For rapid development, you can also use:
   ```bash
   npx drizzle-kit push:pg
   ```

6. **Create the first admin user**
   
   Run the admin seeding script to create your first admin account:
   ```bash
   yarn seed:admin
   ```
   
   This creates an admin user with:
   - Email: `admin@cvforge.com` (or `ADMIN_EMAIL` from .env.local)
   - Password: `admin123456` (or `ADMIN_PASSWORD` from .env.local)
   - Role: `admin`
   
   **Important**: Change the default password after first login!

7. **Start the development server**
   ```bash
   yarn dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `yarn dev` - Start development server with Turbopack
- `yarn build` - Build for production
- `yarn start` - Start production server
- `yarn lint` - Run ESLint
- `yarn type-check` - Run TypeScript type checking

## Database Schema

### Waitlist Submissions

The `waitlist_submissions` table stores early access requests:

```sql
CREATE TABLE waitlist_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  rejection_reason TEXT,
  accepted_user_id UUID,
  processed_by UUID,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (marketing)/        # Marketing pages (landing)
│   ├── (auth)/            # Authentication pages
│   ├── (app)/             # Main application pages
│   ├── (admin)/           # Admin dashboard
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── *.tsx             # Custom components
├── lib/                  # Utility libraries
│   └── supabase/         # Supabase clients
db/                       # Database schema and config
├── schema.ts            # Drizzle schema definitions
└── index.ts             # Database connection
drizzle.config.ts        # Drizzle configuration
```

## Design System

### Colors
- **Primary**: Facebook Blue (#1877F2)
- **Theme**: Dark mode default with light mode support
- **Aesthetic**: Neon/glow effects with gradient text and glass panels

### Custom Utilities
- `.bg-primary-gradient` - Linear gradient background
- `.bg-primary-radial` - Radial gradient background
- `.text-gradient-primary` - Gradient text effect
- `.neon` - Neon glow filter effect
- `.shadow-neon-primary` - Neon shadow effect

## API Routes

### Public Routes
- `POST /api/early-access` - Submit waitlist application

### Admin Routes (Protected)
- `POST /api/waitlist/accept` - Accept waitlist submission
- `POST /api/waitlist/reject` - Reject waitlist submission
- `GET /api/admin/users` - List all users with pagination and search
- `POST /api/admin/users/invite` - Generate invite link for new users
- `POST /api/admin/users/update` - Update user role and metadata
- `POST /api/admin/users/create` - Create new user account
- `POST /api/admin/users/delete` - Delete user account
- `POST /api/admin/users/sync` - Sync users between Auth and profiles table
- `POST /api/contact` - Submit contact form

## Admin Dashboard

The admin dashboard provides comprehensive user and content management:

### Admin Users Management (`/admin/users`)
- **User Listing**: Paginated view of all registered users
- **Search & Filter**: Search by email, filter by role (admin/user)
- **User Actions**:
  - **Invite**: Generate invite links for new users
  - **Update Role**: Change user role between admin and user
  - **Delete**: Remove user accounts (with confirmation)
- **Sync**: Synchronize users between Supabase Auth and profiles table
- **User Details**: View creation date, last sign-in, metadata

### Admin Waitlist Management (`/admin/waitlist`)
- **Review Submissions**: View all early access requests
- **Accept/Reject**: Process waitlist applications with reasons
- **User Creation**: Automatically create user accounts when accepting

### Admin Contact Management (`/admin/contacts`)
- **View Submissions**: All contact form submissions
- **Status Management**: Mark as reviewed or closed
- **Response Tracking**: Track admin responses

## Authentication & Authorization

- **Authentication**: Supabase Auth with SSR support
- **Authorization**: Role-based access control (RBAC)
- **Admin Protection**: Middleware checks for admin role
- **RLS**: Row Level Security enabled on all tables

## Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production

Ensure all environment variables from `.env.example` are set in your deployment platform.

## Development Guidelines

### Code Style
- Use TypeScript with strict mode
- Follow ESLint and Prettier configurations
- Use semantic HTML and WCAG AA accessibility standards
- Prefer Server Components over Client Components

### Performance
- Use `next/image` for all images
- Implement `next/dynamic` for heavy client components
- Maintain Lighthouse scores ≥ 90 for performance and accessibility

### Security
- Never expose service role keys to the client
- Use RLS policies for data access control
- Validate all inputs with Zod schemas
- Implement proper error handling

## Testing

### Playwright Tests

Run end-to-end tests:
```bash
npx playwright test
```

Test coverage includes:
- Landing page rendering
- Early access form submission
- Admin waitlist management
- Accept/reject workflows

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, email hello@cvforge.com or join our community Discord.
