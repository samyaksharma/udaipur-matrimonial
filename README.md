# Metamaterial Site - Udaipur

## Overview

Metamaterial Site - Udaipur is a web platform designed to showcase curated metamaterial profiles specific to Udaipur. The platform has two roles:

- **Admin**: Can upload and manage profiles using a secure admin panel.
- **User (Viewer)**: Can browse and view profiles but cannot create or edit them.

## Features

### Admin Panel

- Secure login for admins.
- Form-based interface to upload metamaterial profiles.

### Profile Listing Page

- Displays all screened profiles on the homepage.
- Read-only access for general users.

### Restrictions

- Profile creation and editing are restricted to admins only.
- General users can only view profiles.

## Tech Stack

- **Frontend Framework**: Next.js 15.3.0 with React 19
- **UI Components**:

  - Radix UI primitives for accessible components
  - Tailwind CSS for styling
  - Recharts for data visualization
  - Embla Carousel for carousels
  - Sonner for toast notifications

- **Form Handling**:

  - React Hook Form with Zod validation
  - Input OTP for one-time password inputs

- **Database**:

  - Neon Database (Serverless Postgres)
  - Drizzle ORM for database operations

- **Developer Tools**:
  - TypeScript for type safety
  - Prettier for code formatting
  - TurboPack for fast builds

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deployment

The application can be deployed using standard Node.js deployment practices. Configure your environment variables and database connections appropriately for your production environment.
