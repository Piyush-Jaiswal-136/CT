# API Infrastructure - Call Tracker Admin Panel

A production-grade API calling setup for the React admin panel with TypeScript support, comprehensive error handling, and easy-to-use hooks.

## 📚 Documentation

- **[Quick Start Guide](QUICK_START.md)** - Get started in 5 minutes
- **[API Implementation Guide](API_IMPLEMENTATION_GUIDE.md)** - Complete documentation

## 🚀 Features

✅ **Axios-based HTTP Client** - Robust and reliable HTTP requests  
✅ **TypeScript Support** - Full type safety throughout the application  
✅ **Automatic Token Management** - Handles authentication tokens automatically  
✅ **Token Refresh Flow** - Automatically refreshes expired tokens  
✅ **Request/Response Interceptors** - Global request and response handling  
✅ **Service Layer Architecture** - Organized API endpoints by feature  
✅ **React Hooks** - Easy integration with React components  
✅ **Error Handling Utilities** - Comprehensive error handling  
✅ **File Upload/Download** - Built-in support for file operations  
✅ **Pagination Support** - Handle large datasets efficiently  

## 📁 Structure

```
src/
├── config/
│   └── api.config.ts          # API configuration and endpoints
├── lib/
│   └── api-client.ts          # Axios client with interceptors
├── services/
│   ├── auth.service.ts        # Authentication
│   ├── user.service.ts        # User management
│   ├── student.service.ts     # Student management
│   ├── call.service.ts        # Call tracking
│   ├── report.service.ts      # Reporting
│   └── settings.service.ts    # Settings
├── hooks/
│   ├── useApi.ts              # Generic API hook
│   ├── useAuth.ts             # Authentication hook
│   ├── useUsers.ts            # Users hook
│   ├── useStudents.ts         # Students hook
│   ├── useCalls.ts            # Calls hook
│   └── useReports.ts          # Reports hook
├── types/
│   └── api.types.ts           # TypeScript types
└── utils/
    └── error-handler.ts       # Error handling utilities
```

## 🔧 Setup

### 1. Install Dependencies

```bash
npm install axios
```

### 2. Configure Environment

Copy `env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000
VITE_TOKEN_KEY=call_tracker_token
VITE_REFRESH_TOKEN_KEY=call_tracker_refresh_token
```

### 3. Start Using

```typescript
import { useAuth } from './hooks';

function Login() {
  const { login, loading, error } = useAuth();
  
  const handleLogin = async () => {
    await login({ email, password });
  };
  
  // ... rest of component
}
```

## 💡 Quick Examples

### Authentication

```typescript
import { useAuth } from './hooks';

const { login, logout, user, isAuthenticated } = useAuth();

// Login
await login({ email: 'user@example.com', password: 'password' });

// Logout
await logout();
```

### CRUD Operations

```typescript
import { useUsers } from './hooks';

const { getUsers, createUser, updateUser, deleteUser } = useUsers();

// Get all users
await getUsers({ page: 1, per_page: 10 });

// Create user
await createUser({ name: 'John', email: 'john@example.com', ... });

// Update user
await updateUser(userId, { name: 'John Doe' });

// Delete user
await deleteUser(userId);
```

### File Upload

```typescript
import { useStudents } from './hooks';

const { importStudents } = useStudents();

await importStudents(file, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});
```

### Error Handling

```typescript
import { getErrorMessage, handleApiError } from './utils/error-handler';

try {
  await userService.createUser(data);
} catch (error) {
  const message = getErrorMessage(error);
  alert(message);
}
```

## 🔐 Authentication Flow

1. User logs in → Token stored in localStorage
2. All requests include `Authorization: Bearer {token}` header
3. Token expires → Automatically refresh using refresh token
4. Refresh fails → Redirect to login

## 📡 API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": {
    "field": ["error message"]
  }
}
```

**Paginated Response:**
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "current_page": 1,
    "total_pages": 10,
    "total_items": 100,
    "per_page": 10
  }
}
```

## 🎯 Available Services

### Auth Service
- `login(credentials)` - User login
- `logout()` - User logout
- `getCurrentUser()` - Get current user
- `refreshToken(token)` - Refresh access token

### User Service
- `getUsers(params)` - Get all users
- `getUser(id)` - Get single user
- `createUser(data)` - Create user
- `updateUser(id, data)` - Update user
- `deleteUser(id)` - Delete user
- `getActiveUsers()` - Get active users

### Student Service
- `getStudents(params)` - Get all students
- `getStudent(id)` - Get single student
- `createStudent(data)` - Create student
- `updateStudent(id, data)` - Update student
- `deleteStudent(id)` - Delete student
- `assignStudents(data)` - Assign students to user
- `importStudents(file)` - Import from file
- `exportStudents(format)` - Export to file

### Call Service
- `getCalls(params)` - Get all calls
- `getCall(id)` - Get single call
- `createCall(data)` - Create call
- `updateCall(id, data)` - Update call
- `deleteCall(id)` - Delete call
- `getCallStats(params)` - Get statistics
- `addCallNote(id, note)` - Add note to call

### Report Service
- `getOverviewReport(params)` - Get overview report
- `getReportByUser(params)` - Get report by user
- `getReportByTime(params)` - Get report by time
- `exportPDF(params)` - Export as PDF
- `exportExcel(params)` - Export as Excel

### Settings Service
- `updateProfile(data)` - Update user profile
- `changePassword(data)` - Change password
- `updateSystemSettings(data)` - Update system settings
- `getSystemSettings()` - Get system settings

## 🎨 Available Hooks

- `useAuth()` - Authentication operations
- `useUsers()` - User management
- `useStudents()` - Student management
- `useCalls()` - Call tracking
- `useReports()` - Reporting
- `useApi(apiFunction)` - Generic API hook for custom calls

## 🛠️ Customization

### Add New Endpoint

1. Add to `api.config.ts`:
```typescript
export const API_ENDPOINTS = {
  CUSTOM: {
    LIST: '/custom',
    GET: (id) => `/custom/${id}`
  }
};
```

2. Create service in `services/custom.service.ts`:
```typescript
export const customService = {
  async getAll() {
    return await apiClient.get(API_ENDPOINTS.CUSTOM.LIST);
  }
};
```

3. Create hook (optional) in `hooks/useCustom.ts`:
```typescript
export function useCustom() {
  const { execute, data, loading } = useApi(customService.getAll);
  return { getAll: execute, data, loading };
}
```

## 📝 TypeScript Types

All API types are defined in `src/types/api.types.ts`:

- `ApiResponse<T>` - Standard API response
- `PaginatedResponse<T>` - Paginated response
- `ApiError` - Error structure
- `User`, `Student`, `Call` - Entity types
- Request/Response types for all operations

## 🐛 Error Handling

The infrastructure provides multiple ways to handle errors:

```typescript
// Method 1: Using error handler utility
try {
  await userService.getUsers();
} catch (error) {
  handleApiError(error, {
    onNetworkError: () => alert('Network error'),
    onAuthError: () => navigate('/login'),
    onValidationError: (errors) => setFormErrors(errors),
    onGenericError: (message) => alert(message)
  });
}

// Method 2: Using hook options
const { execute } = useApi(userService.getUsers, {
  onError: (error) => console.error(error),
  showErrorAlert: true
});

// Method 3: Manual handling
const { execute, error } = useApi(userService.getUsers);
if (error) {
  // Handle error
}
```

## 🔍 Troubleshooting

**CORS Issues:**
- Configure backend to allow your frontend origin
- Check `Access-Control-Allow-Origin` header

**401 Errors:**
- Verify API_BASE_URL in `.env`
- Check if backend is running
- Verify token is being sent

**TypeScript Errors:**
- Ensure all types match API response
- Update types when API changes
- Check imports are correct

## 📚 Additional Resources

- [Axios Documentation](https://axios-http.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Hooks Guide](https://react.dev/reference/react)

## 📞 Support

For detailed information, see:
- **[Quick Start Guide](QUICK_START.md)**
- **[API Implementation Guide](API_IMPLEMENTATION_GUIDE.md)**

---

**Built with ❤️ for Call Tracker Admin Panel**  
**Version:** 1.0.0  
**Last Updated:** September 30, 2025
