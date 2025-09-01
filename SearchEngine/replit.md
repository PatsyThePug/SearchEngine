# Overview

This is a full-stack document search engine application built with React and Express. The application provides advanced search capabilities for documents with features like filtering, sorting, pagination, and search result highlighting. It's designed as a modern web application with a clean, responsive interface that allows users to search through a collection of documents and view detailed search results with relevance scoring.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Search Engine**: Custom in-memory search implementation with relevance scoring
- **Data Storage**: In-memory storage with seeded sample documents (designed to be replaceable with database)
- **Request Handling**: Express middleware for logging, error handling, and request parsing

## Data Layer
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: PostgreSQL (via Neon Database serverless)
- **Schema**: Centralized schema definitions in shared directory using Drizzle and Zod
- **Migrations**: Drizzle Kit for database migrations

## Key Features
- **Advanced Search**: Support for exact phrases, word exclusion, file type filtering, and date filtering
- **Search Results**: Relevance scoring, content highlighting, and fragment extraction
- **Pagination**: Server-side pagination with configurable page sizes
- **Sorting**: Multiple sort options (relevance, date, alphabetical)
- **Document Tracking**: View and download counting with analytics
- **Responsive Design**: Mobile-first design with adaptive layouts

## Development Environment
- **Build System**: Vite for frontend bundling with React plugin
- **Development Server**: Express with Vite middleware integration in development
- **Hot Reload**: Vite HMR for frontend and tsx watch mode for backend
- **Type Safety**: Strict TypeScript configuration across frontend, backend, and shared code
- **Code Organization**: Monorepo structure with client, server, and shared directories

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Connection**: @neondatabase/serverless for database connectivity

## UI and Styling
- **Radix UI**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Font Awesome**: Additional icon support via CDN

## State Management and Data Fetching
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition

## Development Tools
- **Replit Integration**: Vite plugins for Replit development environment
- **TSX**: TypeScript execution for development server
- **ESBuild**: Fast bundling for production builds

## Build and Deployment
- **Vite**: Frontend build tool and development server
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **TypeScript Compiler**: Type checking and compilation