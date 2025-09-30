# Overview

This is a ChatBot Builder application that allows users to create AI-powered customer support chatbots for websites. The system crawls website content and uses OpenAI's GPT models to generate contextually relevant responses. Users can manage multiple websites, customize chatbot appearance and behavior, and embed generated chatbots on their sites via JavaScript widgets.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using React 18 with TypeScript and follows a modern component-based architecture:
- **UI Framework**: React with Vite as the build tool for fast development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing
- **Component Structure**: Organized into pages, components (layout, dashboard, chatbot, modals), and reusable UI components

## Backend Architecture
The backend uses Node.js with Express in a RESTful API pattern:
- **Framework**: Express.js with TypeScript for type safety
- **API Design**: RESTful endpoints with proper HTTP methods and status codes
- **Route Organization**: Centralized route registration with modular controller logic
- **Error Handling**: Global error handling middleware with structured error responses
- **Request Logging**: Custom middleware for API request/response logging

## Database Design
The system uses PostgreSQL with Drizzle ORM for type-safe database operations:
- **ORM**: Drizzle ORM for schema definition and query building
- **Schema Design**: Relational model with users, websites, website_content, chatbots, and conversations tables
- **Migrations**: Drizzle Kit for database schema migrations
- **Connection**: Neon serverless PostgreSQL with WebSocket support

## AI Integration
OpenAI GPT integration for intelligent chatbot responses:
- **Model**: Uses GPT-5 (latest available model) for generating responses
- **Context Management**: Maintains chat history and website content context
- **Response Generation**: Combines user queries with crawled website content for accurate answers
- **Fallback Handling**: Graceful error handling when AI services are unavailable

## Content Crawling System
Python-based web crawler for extracting website content:
- **Crawler**: Python script using BeautifulSoup for HTML parsing and content extraction
- **Depth Control**: Configurable crawling depth (1-3 levels) to manage scope
- **Content Processing**: Extracts meaningful text while filtering out navigation, scripts, and styling
- **Background Processing**: Asynchronous crawling to avoid blocking the main application

## Widget System
Embeddable JavaScript widget for third-party website integration:
- **Vanilla JS Widget**: Self-contained widget script that can be embedded on any website
- **Configuration**: Customizable theme, position, colors, and API key configuration
- **Chat Interface**: Modal-based chat interface with real-time messaging
- **Session Management**: Unique session tracking for conversation continuity

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support for real-time features
- **Connection Pooling**: Built-in connection pooling for efficient database resource management

## AI Services
- **OpenAI API**: GPT-5 model for natural language processing and response generation
- **API Key Management**: Environment-based configuration for secure API key handling

## Development Tools
- **Vite**: Modern build tool with Hot Module Replacement for fast development
- **Replit Integration**: Special plugins for Replit development environment including error overlay and development banner

## UI Libraries
- **Radix UI**: Headless UI primitives for accessibility-compliant components
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind

## Utility Libraries
- **TanStack Query**: Server state management with caching, background updates, and error handling
- **React Hook Form**: Performance-focused form library with minimal re-renders
- **Zod**: Runtime type validation for API inputs and form data
- **date-fns**: Date manipulation and formatting utilities