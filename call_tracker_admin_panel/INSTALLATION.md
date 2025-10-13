# Installation & Setup Instructions

Complete guide to set up the API infrastructure for Call Tracker Admin Panel.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running (or API endpoint configured)

## Installation Steps

### Step 1: Install Dependencies

Run the following command in the `call_tracker_admin_panel` directory:

```bash
npm install
```

This will install all dependencies including the newly added `axios` package.

### Step 2: Create Environment File

Create a `.env` file in the root of the `call_tracker_admin_panel` directory:

```bash
# Copy the example file
cp env.example .env
```

Or create manually with the following content:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000

# Environment
VITE_APP_ENV=development

# Auth Configuration
VITE_TOKEN_KEY=call_tracker_token
VITE_REFRESH_TOKEN_KEY=call_tracker_refresh_token
```

**Important:** Update `VITE_API_BASE_URL` with your actual backend API URL.

### Step 3: Verify File Structure

Ensure the following files were created:

```
call_tracker_admin_panel/
├── .env                                    # Environment variables
├── env.example                             # Example environment file
├── src/
│   ├── config/
│   │   └── api.config.ts                  # ✅ API configuration
│   ├── lib/
│   │   └── api-client.ts                  # ✅ Axios client
│   ├── services/
│   │   ├── auth.service.ts                # ✅ Auth service
│   │   ├── user.service.ts                # ✅ User service
│   │   ├── student.service.ts             # ✅ Student service
│   │   ├── call.service.ts                # ✅ Call service
│   │   ├── report.service.ts              # ✅ Report service
│   │   ├── settings.service.ts            # ✅ Settings service
│   │   └── index.ts                       # ✅ Services export
│   ├── hooks/
│   │   ├── useApi.ts                      # ✅ Generic API hook
│   │   ├── useAuth.ts                     # ✅ Auth hook
│   │   ├── useUsers.ts                    # ✅ Users hook
│   │   ├── useStudents.ts                 # ✅ Students hook
│   │   ├── useCalls.ts                    # ✅ Calls hook
│   │   ├── useReports.ts                  # ✅ Reports hook
│   │   └── index.ts                       # ✅ Hooks export
│   ├── types/
│   │   └── api.types.ts                   # ✅ TypeScript types
│   ├── utils/
│   │   └── error-handler.ts               # ✅ Error utilities
│   └── vite-env.d.ts                      # ✅ Vite environment types
├── API_README.md                           # ✅ API overview
├── API_IMPLEMENTATION_GUIDE.md             # ✅ Full documentation
├── QUICK_START.md                          # ✅ Quick start guide
└── INSTALLATION.md                         # ✅ This file
```

### Step 4: Start Development Server

```bash
npm run dev
```

The application should start at `http://localhost:5173` (or another port if 5173 is occupied).

### Step 5: Verify Installation

Open browser console and check:

1. No errors on page load
2. API configuration is loaded correctly
3. Environment variables are accessible

You can test by temporarily adding to any component:

```typescript
console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL);
```

## Configuration Options

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8000/api` | Yes |
| `VITE_API_TIMEOUT` | Request timeout in ms | `30000` | No |
| `VITE_APP_ENV` | Environment name | `development` | No |
| `VITE_TOKEN_KEY` | LocalStorage key for token | `call_tracker_token` | No |
| `VITE_REFRESH_TOKEN_KEY` | LocalStorage key for refresh token | `call_tracker_refresh_token` | No |

### API Endpoints Configuration

To modify API endpoints, edit `src/config/api.config.ts`:

```typescript
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    // ... modify as needed
  },
  // ... other endpoints
};
```

## Testing the Setup

### 1. Test API Connection

Create a test component to verify API connection:

```typescript
// src/components/ApiTest.tsx
import { useEffect } from 'react';
import { useAuth } from '../hooks';

export function ApiTest() {
  const { getCurrentUser } = useAuth();

  useEffect(() => {
    console.log('Testing API connection...');
    getCurrentUser()
      .then(() => console.log('✅ API connected successfully'))
      .catch((error) => console.log('❌ API connection failed:', error));
  }, []);

  return <div>Check console for API test results</div>;
}
```

### 2. Test Authentication

Try logging in with your backend credentials to verify the auth flow works.

### 3. Test CRUD Operations

Try creating, reading, updating, and deleting a user to verify all operations work.

## Troubleshooting

### Common Issues

#### 1. "Cannot find module 'axios'"

**Solution:** Run `npm install` to install dependencies.

```bash
npm install
```

#### 2. "Property 'env' does not exist on type 'ImportMeta'"

**Solution:** Ensure `src/vite-env.d.ts` exists and contains the environment type definitions.

#### 3. CORS Errors

**Problem:** Browser shows CORS policy errors.

**Solution:** Configure your backend to allow requests from your frontend origin:

```javascript
// Express.js example
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

#### 4. 401 Unauthorized on all requests

**Problem:** All API requests return 401.

**Solution:**
- Check if `VITE_API_BASE_URL` is correct
- Verify backend is running
- Check if token is being sent in headers (check Network tab in DevTools)

#### 5. Environment variables not loading

**Problem:** `import.meta.env.VITE_API_BASE_URL` is undefined.

**Solution:**
- Ensure `.env` file exists in the root directory
- Restart development server after creating/modifying `.env`
- Verify variable names start with `VITE_`

#### 6. TypeScript errors

**Problem:** TypeScript shows type errors.

**Solution:**
- Run `npm run lint` to check for errors
- Ensure all types are imported correctly
- Check if types match your backend API response structure

## Next Steps

After successful installation:

1. **Read Documentation**
   - [Quick Start Guide](QUICK_START.md) - Get started quickly
   - [API Implementation Guide](API_IMPLEMENTATION_GUIDE.md) - Detailed documentation

2. **Start Integration**
   - Update Login page to use `useAuth` hook
   - Replace mock data with API calls
   - Add error handling to components

3. **Customize**
   - Add custom endpoints as needed
   - Customize error messages
   - Add loading skeletons
   - Implement toast notifications

4. **Production Setup**
   - Update `.env` with production API URL
   - Enable error logging
   - Add analytics
   - Optimize bundle size

## Production Deployment

### Build for Production

```bash
npm run build
```

### Production Environment Variables

Create `.env.production`:

```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
VITE_API_TIMEOUT=30000
VITE_APP_ENV=production
VITE_TOKEN_KEY=call_tracker_token
VITE_REFRESH_TOKEN_KEY=call_tracker_refresh_token
```

### Deploy

The build output will be in the `dist/` directory. Deploy this directory to your hosting service (Vercel, Netlify, AWS, etc.).

## Support

For help and support:

1. Check [API Implementation Guide](API_IMPLEMENTATION_GUIDE.md)
2. Review [Quick Start Guide](QUICK_START.md)
3. Check browser console for errors
4. Review Network tab in DevTools
5. Contact development team

## Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with correct API URL
- [ ] Development server starts without errors
- [ ] Can see API configuration in console
- [ ] Backend API is running and accessible
- [ ] CORS configured on backend
- [ ] Test login works
- [ ] Test API calls work
- [ ] No console errors
- [ ] TypeScript compiles without errors

Once all items are checked, you're ready to start integrating the API into your components!

---

**Need Help?** Refer to the comprehensive documentation in [API_IMPLEMENTATION_GUIDE.md](API_IMPLEMENTATION_GUIDE.md)
