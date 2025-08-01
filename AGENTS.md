# AGENTS.md - Express.js TypeScript Project Documentation

## Project Overview

This is a complete Express.js project with TypeScript setup specifically designed for implementing Cashu token storage and retrieval functionality. The project is fully configured and ready for development.

## Project Structure

```
typescript-local/
├── src/
│   ├── app.ts              # Main Express application entry point
│   ├── database/           # Database-related files (SQLite3 + better-sqlite3)
│   ├── routes/             # API route handlers
│   ├── types/              # TypeScript type definitions
│   └── utils/              # Utility functions
├── package.json            # Project configuration with scripts
├── tsconfig.json           # TypeScript configuration (strict mode)
├── .gitignore              # Git ignore rules for Node.js/TypeScript
├── README.md               # Project documentation
└── AGENTS.md               # This file - agent documentation
```

## Dependencies Installed

### Core Dependencies
- **express**: ^4.18.2 - Web framework
- **@cashu/cashu-ts**: ^0.9.0 - Cashu token operations library
- **sqlite3**: ^5.1.6 - SQLite database driver
- **better-sqlite3**: ^8.7.0 - Synchronous SQLite3 bindings
- **cors**: ^2.8.5 - Cross-Origin Resource Sharing middleware
- **helmet**: ^7.1.0 - Security middleware

### Development Dependencies
- **typescript**: ^5.3.3 - TypeScript compiler
- **@types/node**: ^20.10.5 - Node.js type definitions
- **@types/express**: ^4.17.21 - Express type definitions
- **@types/cors**: ^2.8.17 - CORS type definitions
- **@types/better-sqlite3**: ^7.6.8 - better-sqlite3 type definitions
- **ts-node**: ^10.9.2 - TypeScript execution environment
- **nodemon**: ^3.0.2 - File watching for development

## Available NPM Scripts

```bash
npm run dev          # Start development server with ts-node
npm run dev:watch    # Development server with file watching (nodemon)
npm run build        # Compile TypeScript to JavaScript (dist/ folder)
npm run start        # Run compiled JavaScript from dist/
npm run clean        # Clean the dist/ build directory
```

## Express Server Configuration

The main application file [`src/app.ts`](src/app.ts) includes:

### Middleware Stack
- **helmet()** - Security headers
- **cors()** - Cross-origin resource sharing
- **express.json()** - JSON body parsing
- **express.urlencoded()** - URL-encoded body parsing
- **Request logging** - Basic request logging to console

### Default Routes
- **GET /health** - Health check endpoint (returns 200 OK)
- **GET /api** - API information endpoint
- **404 handler** - Catches unmatched routes
- **Global error handler** - Centralized error handling

### Server Configuration
- **Port**: 3000 (configurable via PORT environment variable)
- **Host**: localhost
- **Environment**: development (configurable via NODE_ENV)

## TypeScript Configuration

The [`tsconfig.json`](tsconfig.json) is configured with:
- **Strict mode enabled** - Full type checking
- **Target**: ES2020
- **Module**: CommonJS
- **Output directory**: dist/
- **Source maps**: Enabled for debugging
- **Declaration files**: Generated for library usage

## Database Setup

### SQLite3 Configuration
- **Primary driver**: better-sqlite3 (synchronous, faster)
- **Fallback driver**: sqlite3 (asynchronous, if needed)
- **Database location**: Will be configured in src/database/
- **Ready for**: Cashu token storage, user data, transaction logs

## Development Workflow

### Starting Development
```bash
cd typescript-local
npm run dev:watch    # Starts server with file watching
```

### Building for Production
```bash
npm run build        # Compiles to dist/
npm run start        # Runs compiled version
```

### Project Status
✅ **COMPLETED**: Basic Express.js + TypeScript setup
✅ **COMPLETED**: All dependencies installed and configured
✅ **COMPLETED**: Project structure created
✅ **COMPLETED**: Basic middleware and security setup
🔄 **NEXT**: Implement Cashu token functionality

## Next Steps for Agents

### Immediate Tasks
1. **Database Schema Design**: Create tables for Cashu tokens, users, transactions
2. **Cashu Integration**: Implement token storage/retrieval using @cashu/cashu-ts
3. **API Routes**: Create endpoints for token operations
4. **Type Definitions**: Define TypeScript interfaces for Cashu data structures

### Key Files to Create/Modify
- `src/database/schema.sql` - Database schema
- `src/database/connection.ts` - Database connection setup
- `src/routes/cashu.ts` - Cashu-specific API routes
- `src/types/cashu.ts` - Cashu-related TypeScript types
- `src/utils/cashuHelpers.ts` - Cashu utility functions

### Reference Files in Project
For Cashu implementation patterns, refer to:
- [`routstr-chat/hooks/useWalletOperations.ts`](../routstr-chat/hooks/useWalletOperations.ts) - Wallet operations
- [`routstr-chat/utils/cashuUtils.ts`](../routstr-chat/utils/cashuUtils.ts) - Cashu utilities
- [`frontend/utils/cashuUtils.ts`](../frontend/utils/cashuUtils.ts) - Frontend Cashu utils

## Important Notes for Agents

### Security Considerations
- Helmet middleware is configured for basic security headers
- CORS is enabled for cross-origin requests
- Input validation should be added for all API endpoints
- Environment variables should be used for sensitive configuration

### Database Considerations
- better-sqlite3 is synchronous and thread-safe
- Database file location should be configurable
- Consider implementing connection pooling for high load
- Add proper error handling for database operations

### Cashu Integration Notes
- @cashu/cashu-ts library is already installed
- Focus on token storage, retrieval, and validation
- Implement proper error handling for Cashu operations
- Consider implementing token backup/restore functionality

### Development Tips
- Use `npm run dev:watch` for active development
- TypeScript strict mode is enabled - all types must be properly defined
- Console logging is set up for request monitoring
- Error handling middleware will catch and log errors

## Environment Variables

Consider adding these environment variables:
```bash
PORT=3000                    # Server port
NODE_ENV=development         # Environment
DATABASE_PATH=./data.db      # SQLite database file path
CASHU_MINT_URL=              # Default Cashu mint URL
LOG_LEVEL=info               # Logging level
```

## Testing Strategy

Future agents should implement:
- Unit tests for utility functions
- Integration tests for API endpoints
- Database migration tests
- Cashu token operation tests

## Troubleshooting

### Common Issues
- **Port conflicts**: Change PORT environment variable
- **TypeScript errors**: Check tsconfig.json and type definitions
- **Database issues**: Verify better-sqlite3 installation
- **Cashu errors**: Check @cashu/cashu-ts documentation

### Debugging
- Source maps are enabled for debugging
- Console logging is configured
- Use `npm run dev` for development with full error output

---

**Last Updated**: 2025-08-01
**Project Status**: Ready for Cashu implementation
**Next Agent**: Should focus on database schema and Cashu integration