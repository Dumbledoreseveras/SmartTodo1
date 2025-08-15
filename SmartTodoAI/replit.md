# Smart Todo List with AI

## Overview

This is a full-stack Smart Todo List application with AI integration for intelligent task management. The application provides AI-powered features including task prioritization, deadline suggestions, context analysis, and intelligent task enhancement. Users can manage their tasks while receiving smart recommendations based on their daily context (messages, emails, notes) and task patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent UI components
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with structured endpoints for tasks, categories, context entries, and AI analysis
- **Database Layer**: Drizzle ORM for type-safe database operations
- **AI Integration**: OpenAI API integration for task analysis, priority scoring, and context processing
- **Request Handling**: Express middleware for JSON parsing, CORS, and error handling

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Structure**:
  - Users table for authentication
  - Tasks table with AI-enhanced fields (priority scores, AI suggestions, enhanced descriptions)
  - Categories table for task organization with usage tracking
  - Context entries table for storing daily context data with AI-processed insights
- **Data Types**: Utilizes PostgreSQL JSONB for storing complex AI analysis results

### AI Integration Architecture
- **Provider**: OpenAI GPT-4o for natural language processing
- **Task Analysis**: Automated priority scoring, duration estimation, and deadline suggestions
- **Context Processing**: Sentiment analysis, keyword extraction, and insight generation from daily context
- **Enhancement Features**: Task description improvement and category auto-suggestion

### Authentication & Authorization
- Currently implements basic user schema structure
- Prepared for session-based authentication with express-session and connect-pg-simple

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, TypeScript
- **Build Tools**: Vite with TypeScript support, ESBuild for production builds
- **Routing**: Wouter for client-side routing

### UI and Styling
- **Styling Framework**: Tailwind CSS with PostCSS
- **Component Library**: Radix UI primitives via shadcn/ui
- **Form Libraries**: React Hook Form with Hookform Resolvers
- **Icons**: Lucide React for consistent iconography

### Backend Infrastructure
- **Server Framework**: Express.js with TypeScript execution via tsx
- **Database**: PostgreSQL via Neon Database serverless connection
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Database Connection**: @neondatabase/serverless with WebSocket support

### AI and Data Processing
- **AI Provider**: OpenAI API for natural language processing and task analysis
- **Validation**: Zod for runtime type checking and schema validation
- **Data Utilities**: date-fns for date manipulation

### Development Tools
- **Development Environment**: Replit integration with vite-plugin-runtime-error-modal
- **Database Management**: Drizzle Kit for schema management and migrations
- **Type Safety**: TypeScript with strict configuration across client and server

### State Management
- **Server State**: TanStack React Query for API state management and caching
- **Client State**: React hooks and context for local component state
- **Form State**: React Hook Form for form state management with validation