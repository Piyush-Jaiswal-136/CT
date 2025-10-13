# API Implementation Guide

This guide provides comprehensive documentation on how to implement and use the API calling infrastructure in the Call Tracker Admin Panel.

## Table of Contents

1. [Overview](#overview)
2. [Setup](#setup)
3. [Architecture](#architecture)
4. [Configuration](#configuration)
5. [Using Services](#using-services)
6. [Using Hooks](#using-hooks)
7. [Error Handling](#error-handling)
8. [Examples](#examples)
9. [Best Practices](#best-practices)

---

## Overview

The API infrastructure is built with the following key features:

- **Axios-based HTTP client** with interceptors
- **TypeScript support** for type-safe API calls
- **Automatic token management** with refresh token support
- **Request/Response interceptors** for authentication and error handling
- **Service layer** for organizing API endpoints
- **Custom React hooks** for easy integration in components
- **Comprehensive error handling** utilities
- **File upload/download support**

---

## Setup

### 1. Install Dependencies

```bash
npm install axios
# or
yarn add axios
```

### 2. Environment Configuration

Create a `.env` file in the root directory (copy from `env.example`):

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000
VITE_APP_ENV=development
VITE_TOKEN_KEY=call_tracker_token
VITE_REFRESH_TOKEN_KEY=call_tracker_refresh_token
```

### 3. Update Your Backend API

Ensure your backend API follows these conventions:

**Response Format:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message",
  "errors": { "field": ["error message"] }
}
```

**Pagination Format:**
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

---

## Architecture

### Directory Structure

```
src/
├── config/
│   └── api.config.ts          # API configuration and endpoints
├── lib/
│   └── api-client.ts          # Axios client with interceptors
├── services/
│   ├── auth.service.ts        # Authentication services
│   ├── user.service.ts        # User management services
│   ├── student.service.ts     # Student management services
│   ├── call.service.ts        # Call tracking services
│   ├── report.service.ts      # Reporting services
│   ├── settings.service.ts    # Settings services
│   └── index.ts               # Export all services
├── hooks/
│   ├── useApi.ts              # Generic API hook
│   ├── useAuth.ts             # Authentication hook
│   ├── useUsers.ts            # Users hook
│   ├── useStudents.ts         # Students hook
│   ├── useCalls.ts            # Calls hook
│   ├── useReports.ts          # Reports hook
│   └── index.ts               # Export all hooks
├── types/
│   └── api.types.ts           # TypeScript types and interfaces
└── utils/
    └── error-handler.ts       # Error handling utilities
```

### Key Components

1. **API Client (`api-client.ts`)**: Singleton Axios instance with interceptors
2. **Services**: Organized API endpoints by feature
3. **Hooks**: React hooks for state management and API calls
4. **Types**: TypeScript interfaces for type safety
5. **Error Handler**: Utilities for error handling and display

---

## Configuration

### API Endpoints

Edit `src/config/api.config.ts` to add or modify endpoints:

```typescript
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    GET: (id: number) => `/users/${id}`,
    UPDATE: (id: number) => `/users/${id}`,
    DELETE: (id: number) => `/users/${id}`,
  },
  // ... more endpoints
};
```

### API Client Configuration

The API client automatically handles:

- **Authorization headers**: Automatically adds Bearer token to requests
- **Token refresh**: Automatically refreshes expired tokens
- **Error handling**: Normalizes errors for consistent handling
- **Request/Response transformation**: Handles data transformation

---

## Using Services

Services provide a clean interface to interact with the API.

### Example: User Service

```typescript
import { userService } from '../services';

// Get all users
const users = await userService.getUsers({
  page: 1,
  per_page: 10,
  search: 'john',
  status: 'Active'
});

// Get single user
const user = await userService.getUser(1);

// Create user
const newUser = await userService.createUser({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123',
  role: 'Manager'
});

// Update user
const updatedUser = await userService.updateUser(1, {
  name: 'John Smith',
  status: 'Inactive'
});

// Delete user
await userService.deleteUser(1);
```

### Example: Student Service

```typescript
import { studentService } from '../services';

// Get students with filters
const students = await studentService.getStudents({
  search: 'alex',
  status: 'Not Called',
  assigned_user_id: 5
});

// Assign students to user
await studentService.assignStudents({
  student_ids: [1, 2, 3],
  user_id: 5,
  note: 'Assigned for follow-up'
});

// Import students from file
const result = await studentService.importStudents(
  file,
  (progress) => console.log(`Upload progress: ${progress}%`)
);

// Export students
await studentService.exportStudents('csv');
```

### Example: Call Service

```typescript
import { callService } from '../services';

// Get calls with filters
const calls = await callService.getCalls({
  user_id: 5,
  status: 'Connected',
  start_date: '2023-06-01',
  end_date: '2023-06-30'
});

// Create call record
const call = await callService.createCall({
  student_id: 10,
  status: 'Connected',
  duration: '5:23',
  notes: 'Student interested in program'
});

// Add note to call
await callService.addCallNote(1, 'Follow-up scheduled');

// Get call statistics
const stats = await callService.getCallStats({
  start_date: '2023-06-01',
  end_date: '2023-06-30'
});
```

---

## Using Hooks

Hooks provide React state management for API calls.

### Example: Authentication Hook

```typescript
import { useAuth } from '../hooks';

function LoginPage() {
  const { login, loading, error, isAuthenticated } = useAuth();

  const handleLogin = async (email: string, password: string) => {
    const result = await login({ email, password });
    if (result) {
      // Login successful, redirect to dashboard
      navigate('/dashboard');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error.message}</div>}
      {/* form fields */}
      <button disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### Example: Users Hook

```typescript
import { useUsers } from '../hooks';
import { useEffect } from 'react';

function UserManagement() {
  const {
    getUsers,
    users,
    usersLoading,
    createUser,
    createLoading,
    updateUser,
    deleteUser
  } = useUsers();

  useEffect(() => {
    // Fetch users on component mount
    getUsers({ page: 1, per_page: 10 });
  }, []);

  const handleCreateUser = async (data) => {
    const newUser = await createUser(data);
    if (newUser) {
      // Refresh users list
      getUsers();
    }
  };

  const handleUpdateUser = async (id, data) => {
    await updateUser(id, data);
    getUsers(); // Refresh list
  };

  const handleDeleteUser = async (id) => {
    await deleteUser(id);
    getUsers(); // Refresh list
  };

  if (usersLoading) return <div>Loading...</div>;

  return (
    <div>
      {users?.data?.map(user => (
        <UserCard
          key={user.id}
          user={user}
          onUpdate={handleUpdateUser}
          onDelete={handleDeleteUser}
        />
      ))}
    </div>
  );
}
```

### Example: Students Hook with Import

```typescript
import { useStudents } from '../hooks';

function StudentImport() {
  const { importStudents, importLoading, importResult } = useStudents();

  const handleFileUpload = async (file: File) => {
    const result = await importStudents(file, (progress) => {
      console.log(`Upload progress: ${progress}%`);
    });

    if (result) {
      alert(`Imported ${result.imported} students successfully!`);
      if (result.failed > 0) {
        console.error('Failed imports:', result.errors);
      }
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
        disabled={importLoading}
      />
      {importLoading && <div>Uploading...</div>}
    </div>
  );
}
```

### Example: Generic useApi Hook

For custom API calls not covered by existing hooks:

```typescript
import { useApi } from '../hooks';
import apiClient from '../lib/api-client';

function CustomComponent() {
  const customApiCall = async (id: number) => {
    return await apiClient.get(`/custom-endpoint/${id}`);
  };

  const { execute, data, loading, error } = useApi(customApiCall);

  const handleClick = () => {
    execute(123);
  };

  return (
    <div>
      <button onClick={handleClick} disabled={loading}>
        {loading ? 'Loading...' : 'Fetch Data'}
      </button>
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
      {error && <div className="error">{error.message}</div>}
    </div>
  );
}
```

---

## Error Handling

### Using Error Handler Utilities

```typescript
import {
  getErrorMessage,
  formatApiError,
  isNetworkError,
  isAuthError,
  isValidationError,
  handleApiError
} from '../utils/error-handler';

// Get user-friendly error message
try {
  await userService.createUser(data);
} catch (error) {
  const message = getErrorMessage(error);
  alert(message);
}

// Handle different error types
try {
  await userService.getUsers();
} catch (error) {
  handleApiError(error, {
    onNetworkError: () => alert('Network error. Please check your connection.'),
    onAuthError: () => navigate('/login'),
    onValidationError: (errors) => setFormErrors(errors),
    onGenericError: (message) => alert(message)
  });
}

// Check error types
try {
  await callService.getCalls();
} catch (error) {
  if (isNetworkError(error)) {
    // Handle network error
  } else if (isAuthError(error)) {
    // Redirect to login
  } else if (isValidationError(error)) {
    // Show validation errors
  }
}
```

### Custom Error Handling in Hooks

```typescript
const { execute, error } = useApi(userService.createUser, {
  onSuccess: (user) => {
    console.log('User created:', user);
    navigate('/users');
  },
  onError: (error) => {
    if (error.errors) {
      // Validation errors
      setFormErrors(error.errors);
    } else {
      // Generic error
      alert(error.message);
    }
  },
  showErrorAlert: false // Disable automatic error alerts
});
```

---

## Examples

### Complete Login Flow

```typescript
import { useState } from 'react';
import { useAuth } from '../hooks';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login({ email, password });
    if (result) {
      navigate('/dashboard');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="error-message">
          {error.message}
        </div>
      )}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### Complete CRUD Operations

```typescript
import { useEffect, useState } from 'react';
import { useStudents } from '../hooks';

function StudentManagement() {
  const {
    getStudents,
    students,
    studentsLoading,
    createStudent,
    updateStudent,
    deleteStudent
  } = useStudents();

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    page: 1
  });

  // Fetch students when filters change
  useEffect(() => {
    getStudents(filters);
  }, [filters]);

  const handleCreate = async (data) => {
    const newStudent = await createStudent(data);
    if (newStudent) {
      // Refresh list
      getStudents(filters);
    }
  };

  const handleUpdate = async (id, data) => {
    await updateStudent(id, data);
    getStudents(filters);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure?')) {
      await deleteStudent(id);
      getStudents(filters);
    }
  };

  const handleSearch = (query: string) => {
    setFilters({ ...filters, search: query, page: 1 });
  };

  if (studentsLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <SearchBar onSearch={handleSearch} />
      <StudentList
        students={students?.data || []}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
      />
      <Pagination
        currentPage={students?.meta?.current_page || 1}
        totalPages={students?.meta?.total_pages || 1}
        onChange={(page) => setFilters({ ...filters, page })}
      />
    </div>
  );
}
```

### File Upload with Progress

```typescript
import { useState } from 'react';
import { useStudents } from '../hooks';

function StudentImport() {
  const [progress, setProgress] = useState(0);
  const { importStudents, importLoading, importResult } = useStudents();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await importStudents(file, (prog) => {
      setProgress(prog);
    });

    if (result) {
      alert(`Successfully imported ${result.imported} students!`);
      if (result.failed > 0) {
        console.error('Failed imports:', result.errors);
      }
    }

    setProgress(0);
  };

  return (
    <div>
      <input
        type="file"
        accept=".csv,.xlsx"
        onChange={handleFileSelect}
        disabled={importLoading}
      />
      {importLoading && (
        <div>
          <progress value={progress} max="100" />
          <span>{progress}%</span>
        </div>
      )}
    </div>
  );
}
```

### Report Export

```typescript
import { useReports } from '../hooks';

function Reports() {
  const { exportPDF, exportExcel, exportPDFLoading, exportExcelLoading } = useReports();

  const handleExportPDF = async () => {
    await exportPDF({
      start_date: '2023-06-01',
      end_date: '2023-06-30',
      user_id: 5
    });
  };

  const handleExportExcel = async () => {
    await exportExcel({
      start_date: '2023-06-01',
      end_date: '2023-06-30'
    });
  };

  return (
    <div>
      <button onClick={handleExportPDF} disabled={exportPDFLoading}>
        {exportPDFLoading ? 'Exporting...' : 'Export PDF'}
      </button>
      <button onClick={handleExportExcel} disabled={exportExcelLoading}>
        {exportExcelLoading ? 'Exporting...' : 'Export Excel'}
      </button>
    </div>
  );
}
```

---

## Best Practices

### 1. Always Use TypeScript Types

```typescript
// ✅ Good
const createUser = async (data: CreateUserRequest): Promise<User> => {
  return await userService.createUser(data);
};

// ❌ Bad
const createUser = async (data: any): Promise<any> => {
  return await userService.createUser(data);
};
```

### 2. Handle Errors Appropriately

```typescript
// ✅ Good
try {
  const users = await userService.getUsers();
  setUsers(users.data);
} catch (error) {
  const message = getErrorMessage(error);
  showNotification(message, 'error');
}

// ❌ Bad
const users = await userService.getUsers();
setUsers(users.data); // Unhandled error
```

### 3. Use Hooks for Component Integration

```typescript
// ✅ Good - Using hooks
function UserList() {
  const { getUsers, users, usersLoading } = useUsers();
  
  useEffect(() => {
    getUsers();
  }, []);

  if (usersLoading) return <Loader />;
  return <List data={users} />;
}

// ❌ Bad - Direct service calls without state management
function UserList() {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    userService.getUsers().then(setUsers); // No loading state, error handling
  }, []);

  return <List data={users} />;
}
```

### 4. Refresh Data After Mutations

```typescript
// ✅ Good
const handleCreate = async (data) => {
  await createUser(data);
  getUsers(); // Refresh list
};

// ❌ Bad
const handleCreate = async (data) => {
  await createUser(data);
  // List not refreshed
};
```

### 5. Use Environment Variables

```typescript
// ✅ Good
const API_URL = import.meta.env.VITE_API_BASE_URL;

// ❌ Bad
const API_URL = 'http://localhost:8000/api';
```

### 6. Implement Proper Loading States

```typescript
// ✅ Good
if (loading) return <Loader />;
if (error) return <Error message={error.message} />;
return <Data />;

// ❌ Bad
return loading ? <Loader /> : <Data />; // No error handling
```

### 7. Use Pagination for Large Datasets

```typescript
// ✅ Good
const { getStudents } = useStudents();
getStudents({ page: 1, per_page: 20 });

// ❌ Bad
const { getStudents } = useStudents();
getStudents(); // Loads all data
```

### 8. Clean Up on Unmount

```typescript
// ✅ Good
useEffect(() => {
  const controller = new AbortController();
  
  getUsers({ signal: controller.signal });
  
  return () => controller.abort();
}, []);

// Note: For simple cases, our hooks handle cleanup automatically
```

### 9. Validate Data Before Sending

```typescript
// ✅ Good
const handleSubmit = async (data) => {
  if (!data.email || !data.password) {
    alert('All fields are required');
    return;
  }
  await createUser(data);
};

// ❌ Bad
const handleSubmit = async (data) => {
  await createUser(data); // No validation
};
```

### 10. Use Consistent Error Messages

```typescript
// ✅ Good
catch (error) {
  const message = getErrorMessage(error);
  showNotification(message);
}

// ❌ Bad
catch (error) {
  alert(error.message || error.response?.data?.message || 'Error');
}
```

---

## Troubleshooting

### Common Issues

**1. CORS Errors**
- Ensure your backend allows CORS from your frontend origin
- Check `Access-Control-Allow-Origin` header in backend

**2. 401 Unauthorized Errors**
- Check if token is being sent in headers
- Verify token is not expired
- Ensure refresh token flow is working

**3. Network Errors**
- Check if API_BASE_URL is correct
- Verify backend is running
- Check network connectivity

**4. TypeScript Errors**
- Ensure all types are properly imported
- Check if API response matches defined types
- Update types when API changes

**5. State Not Updating**
- Ensure you're calling the data fetching function after mutations
- Check if hooks are being used correctly
- Verify component re-renders

---

## Extending the API

### Adding New Endpoints

1. **Add endpoint to config:**
```typescript
// src/config/api.config.ts
export const API_ENDPOINTS = {
  // ... existing endpoints
  CUSTOM: {
    LIST: '/custom-resource',
    GET: (id: number) => `/custom-resource/${id}`,
  }
};
```

2. **Create types:**
```typescript
// src/types/api.types.ts
export interface CustomResource {
  id: number;
  name: string;
  // ... other fields
}
```

3. **Create service:**
```typescript
// src/services/custom.service.ts
import apiClient from '../lib/api-client';
import { API_ENDPOINTS } from '../config/api.config';
import { CustomResource } from '../types/api.types';

export const customService = {
  async getAll(): Promise<CustomResource[]> {
    const response = await apiClient.get<CustomResource[]>(
      API_ENDPOINTS.CUSTOM.LIST
    );
    return response.data;
  },
  // ... other methods
};
```

4. **Create hook (optional):**
```typescript
// src/hooks/useCustomResource.ts
import { useApi } from './useApi';
import { customService } from '../services/custom.service';

export function useCustomResource() {
  const getAllApi = useApi(customService.getAll);
  
  return {
    getAll: getAllApi.execute,
    data: getAllApi.data,
    loading: getAllApi.loading,
    error: getAllApi.error,
  };
}
```

5. **Export service and hook:**
```typescript
// src/services/index.ts
export * from './custom.service';

// src/hooks/index.ts
export * from './useCustomResource';
```

---

## Additional Resources

- [Axios Documentation](https://axios-http.com/docs/intro)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [React Hooks](https://react.dev/reference/react)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)

---

## Support

For issues or questions, please:
1. Check this documentation
2. Review existing code examples
3. Check the browser console for errors
4. Contact the development team

---

**Last Updated:** September 30, 2025  
**Version:** 1.0.0
