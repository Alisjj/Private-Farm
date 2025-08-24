# Overview

This is an Egg Production Management System designed for small-scale egg farming operations. The application provides comprehensive tracking and management capabilities including daily production logging, sales management, customer relationship management, and cost analysis. Built as a full-stack web application with a modern React frontend and Express.js backend, it serves two primary user roles: farm owners who need dashboard insights and reporting capabilities, and supervisors who handle day-to-day operational logging.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses React with TypeScript built on Vite for fast development and optimized production builds. The UI is constructed with shadcn/ui components built on Radix UI primitives, providing accessible and customizable components. State management is handled through TanStack Query for server state and React Hook Form for form validation using Zod schemas. The routing system uses Wouter for lightweight client-side navigation. Styling is implemented with Tailwind CSS using a custom design system with farm-themed colors and consistent spacing.

## Backend Architecture
The server runs on Express.js with TypeScript, following a layered architecture pattern. The main components include:
- **Route handlers** in `server/routes.ts` that define API endpoints for houses, daily logs, customers, sales, and analytics
- **Storage layer** in `server/storage.ts` that abstracts database operations through an interface-based approach
- **Database connection** using Drizzle ORM with PostgreSQL via Neon's serverless driver
- **Authentication middleware** using Replit's OpenID Connect integration with session management

## Database Design
The schema defines core entities for the farming operation:
- **Users table** with role-based access (owner/supervisor) and profile information
- **Houses table** for tracking different chicken coops with capacity and current bird counts
- **Daily logs** for recording egg collection by grade, feed consumption, mortality, and notes
- **Customers table** for managing client relationships and contact preferences
- **Sales table** linking customers to transactions with detailed egg grade quantities and pricing
- **Sessions table** for secure user session storage

## Authentication & Authorization
The system implements role-based access control with two user types:
- **Owners** have full access to dashboards, analytics, customer management, and all reporting features
- **Supervisors** focus on daily operational logging including production recording and sales entry
Authentication uses Replit's OIDC provider with secure session management stored in PostgreSQL.

## API Design
RESTful API endpoints follow consistent patterns:
- Authentication endpoints for user management
- CRUD operations for core entities (houses, customers, logs, sales)
- Analytics endpoints for dashboard statistics and reporting
- All endpoints require authentication and implement proper error handling

# External Dependencies

## Database & ORM
- **PostgreSQL** via Neon serverless for reliable cloud database hosting
- **Drizzle ORM** for type-safe database operations and schema management
- **connect-pg-simple** for PostgreSQL session storage

## Authentication
- **Replit OpenID Connect** for secure user authentication
- **Passport.js** with OpenID Connect strategy for session management
- **express-session** for server-side session handling

## Frontend Libraries
- **React** with TypeScript for component-based UI development
- **TanStack Query** for server state management and caching
- **React Hook Form** with Zod for form validation and type safety
- **shadcn/ui** component library built on Radix UI primitives
- **Chart.js** for data visualization and analytics dashboards
- **Tailwind CSS** for utility-first styling

## Development Tools
- **Vite** for fast development server and optimized production builds
- **TypeScript** for type safety across the entire application
- **ESBuild** for efficient server-side bundling in production