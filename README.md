# MtaalamuX Mobile

Production-ready Expo + React Native mobile app for MtaalamuX platform.

## Features
- JWT Authentication with automatic token refresh
- Expert discovery with verification badges
- Consultation-based messaging with time bounds
- Tier-based access (Basic/Plus/Premium)
- Real-time message polling

## Tech Stack
- Expo (Managed) + TypeScript
- Expo Router (file-based navigation)
- TanStack Query (server state)
- Axios + interceptors
- Expo SecureStore (tokens)
- Zustand (global state)
- NativeWind (Tailwind)
- React Hook Form + Zod

## Setup
```bash
cd mtx-mobile
npm install
cp .env.example .env
# Edit .env with your backend URL (use http://127.0.0.1:8000/api/v1 for local dev)
npm run dev
```

### Important: Use 127.0.0.1 Instead of localhost
For better compatibility with Android emulators and iOS simulators:
- Use `http://127.0.0.1:8000/api/v1` in your `.env` file
- Android emulators cannot access `localhost` directly - they need `10.0.2.2` or `127.0.0.1`
- The app is configured to use `127.0.0.1` by default

## Web Development
For web development with proper API proxying and CORS handling:

```bash
# Start the backend server first (port 8000)
# Then start the frontend with custom server
npm run dev:web

# This will start the dev server at http://localhost:8081
# All /api/* requests are proxied to the backend
# CORS is handled automatically
```

### Custom Server Features
The custom development server (`server.js`) provides:
- API request proxying to avoid CORS issues
- SPA routing support for all routes
- Static file serving
- CORS headers for all responses

## Testing
```bash
npm test
npm run test:coverage
```

## Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Building
```bash
npm run build:ios
npm run build:android
```

## Project Structure
```
mtx-mobile/
├── app/              # Expo Router screens
│   ├── (auth)/       # Auth screens (login, register)
│   ├── (tabs)/       # Main app tabs (consultations, profile)
│   └── messages/     # Messaging screens
├── src/
│   ├── api/          # Axios client with interceptors
│   ├── components/   # Reusable UI components
│   ├── hooks/        # React Query hooks (useAuth, useMessages, etc.)
│   ├── store/        # Zustand stores (auth state)
│   ├── types/        # TypeScript types
│   └── utils/        # Helpers and constants (api-constants, helpers)
├── web/              # Web-specific files
├── server.js         # Custom dev server with API proxy
└── tests/            # Jest tests (unit, integration)
```

## Backend Requirements
- Django REST Framework API at `/api/v1/`
- dj_rest_auth with JWT tokens
- Same endpoints as MTX backend

## API Endpoints Used
The app expects these endpoints on your backend (all prefixed with `/api/v1/`):

### Authentication
- `POST /api/v1/auth/login/` - Login (returns access + refresh tokens)
- `POST /api/v1/auth/register/` - Registration
- `POST /api/v1/auth/token/refresh/` - Token refresh
- `GET /api/v1/auth/user/me/` - Current user

### Users
- `GET /api/v1/users/tier-info/` - User tier information
- `PUT /api/v1/users/profile/update/` - Update profile

### Professionals
- `GET /api/v1/professionals/` - List professionals
- `GET /api/v1/professionals/{id}/` - Get professional details
- `POST /api/v1/professionals/{id}/follow/` - Follow professional
- `GET /api/v1/professionals/{id}/articles/` - Get professional articles
- `GET /api/v1/professionals/{id}/research/` - Get professional research
- `GET /api/v1/professionals/{id}/availability/` - Get availability slots

### Conversations & Messages
- `GET /api/v1/conversations/` - List conversations
- `GET /api/v1/conversations/{id}/messages/` - Get messages
- `POST /api/v1/conversations/{id}/messages/` - Send message
- `POST /api/v1/messages/initiate/` - Start conversation

### Articles
- `GET /api/v1/articles/` - List articles
- `GET /api/v1/articles/{id}/` - Get article details
- `POST /api/v1/articles/{id}/like/` - Like article

### Research
- `GET /api/v1/research/` - List research
- `GET /api/v1/research/{id}/` - Get research details
- `POST /api/v1/research/{id}/like/` - Like research

## Error Handling
The app includes comprehensive error handling:

1. **Network Errors**: Detects when the backend is not running and shows a helpful message
2. **Authentication Errors**: Automatically redirects to login on 401 errors
3. **Token Refresh**: Automatically refreshes expired tokens
4. **Form Validation**: Uses Zod schemas for client-side validation
5. **Error Display**: Shows user-friendly error messages in forms

## Troubleshooting

### Backend Not Running
If you see "Unable to connect to the server":
1. Make sure your Django backend is running on port 8000
2. Check that you're using `http://127.0.0.1:8000` not `localhost`
3. Verify the API URL in `.env` file

### Styling Not Loading
If styles don't load on web:
1. Ensure you're using `npm run dev:web` for web development
2. Check that Tailwind is generating styles: `npm run dev` and check the output
3. Clear cache: `rm -rf node_modules/.cache` and restart

### 404 Errors on Routes
If you get 404 errors when navigating:
1. Use the custom server: `npm run dev:web`
2. The server handles SPA routing by serving `index.html` for all non-static routes

### CORS Errors
If you see CORS errors:
1. Use the custom server which proxies API requests
2. Or configure your backend to allow CORS from `http://localhost:8081`
3. The app is configured with `withCredentials: true` for cross-origin requests

### Uncontrolled Input Warnings
If React warns about uncontrolled inputs:
1. Ensure form fields have `defaultValue` or `value` props
2. The `Input` component handles this internally with `Controller` from react-hook-form
3. All forms now include proper `defaultValues` in useForm

### Android Emulator Issues
If the app can't connect to the backend on Android emulator:
1. Use `10.0.2.2` instead of `localhost` or `127.0.0.1` for Android
2. Or configure port forwarding: `adb reverse tcp:8000 tcp:8000`
3. The app is configured to use `127.0.0.1` which should work with most emulators

## Fixes Applied

### API Configuration
- Updated base URL to use `http://127.0.0.1:8000/api/v1` for better compatibility
- Added support for `EXPO_PUBLIC_API_BASE_URL` environment variable
- Configured `withCredentials: true` for CORS support
- Added proper error handling for network errors

### Authentication
- Fixed controlled inputs in login/register forms
- Added proper `defaultValues` to useForm hooks
- Added submission guards to prevent double-submission
- Updated navigation to use `router.replace()` for proper redirect

### Error Handling
- Added comprehensive error handling in API client
- Network errors now show helpful messages
- Form validation errors are displayed properly

### Testing
- Added Jest configuration
- Created unit tests for API constants
- Created unit tests for auth store
- Created component tests for Input
- Created integration tests for auth screens

### TypeScript
- Exported `AuthState` interface from store
- Added proper type annotations to hooks
- Fixed import paths for type safety
