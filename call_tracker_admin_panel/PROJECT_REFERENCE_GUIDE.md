# Project Reference Guide - Call Tracker Admin Panel

**Purpose:** Complete technical reference for AI agents and developers. Covers all implementation patterns, APIs, components, and utilities.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [API Infrastructure](#api-infrastructure)
5. [Services Layer](#services-layer)
6. [React Hooks](#react-hooks)
7. [UI Components](#ui-components)
8. [Real-Time Features](#real-time-features)
9. [State Management](#state-management)
10. [Utilities](#utilities)
11. [File Operations](#file-operations)
12. [Error Handling](#error-handling)
13. [Performance Optimization](#performance-optimization)
14. [Implementation Patterns](#implementation-patterns)
15. [Environment Variables](#environment-variables)

---

## Project Overview

**Type:** React Admin Panel for Call Tracking System  
**Framework:** React 18 + TypeScript + Vite  
**Styling:** Tailwind CSS  
**State:** Zustand for notifications, React hooks for data  

**Key Features:**
- Complete API infrastructure with auto token refresh
- Real-time WebSocket notifications
- Toast notifications system
- Offline detection and auto-retry
- Loading skeletons for better UX
- File upload/download with progress
- Performance utilities (debounce, throttle, memoize)

---

## Tech Stack

```json
{
  "core": ["react@18.3.1", "react-dom@18.3.1", "typescript@5.5.4"],
  "build": ["vite@5.2.0"],
  "routing": ["react-router-dom@6.26.2"],
  "api": ["axios@1.6.2"],
  "styling": ["tailwindcss@3.4.17"],
  "realtime": ["socket.io-client@4.7.2"],
  "state": ["zustand@4.4.7"],
  "notifications": ["react-hot-toast@2.4.1"],
  "icons": ["lucide-react@0.522.0"],
  "charts": ["recharts@2.12.7"]
}
```

---

## Project Structure

```
src/
├── config/
│   └── api.config.ts              # API endpoints & configuration
├── lib/
│   ├── api-client.ts              # Axios instance with interceptors
│   ├── toast.ts                   # Toast notification utilities
│   └── websocket.ts               # WebSocket client
├── services/                      # API service layer
│   ├── auth.service.ts           # Auth: login, logout, refresh
│   ├── user.service.ts           # Users: CRUD operations
│   ├── student.service.ts        # Students: CRUD + import/export
│   ├── call.service.ts           # Calls: CRUD + stats
│   ├── report.service.ts         # Reports: overview, export
│   ├── settings.service.ts       # Settings: profile, password, system
│   ├── notification.service.ts   # Real-time notifications
│   └── index.ts                  # Service exports
├── hooks/                         # Custom React hooks
│   ├── useApi.ts                 # Generic API hook
│   ├── useAuth.ts                # Authentication
│   ├── useUsers.ts               # User management
│   ├── useStudents.ts            # Student management
│   ├── useCalls.ts               # Call tracking
│   ├── useReports.ts             # Reporting
│   ├── useNotifications.ts       # Notification management
│   ├── useOnlineStatus.ts        # Offline detection
│   └── index.ts                  # Hook exports
├── stores/
│   └── notification.store.ts     # Notification state (Zustand)
├── types/
│   └── api.types.ts              # TypeScript interfaces
├── utils/
│   ├── error-handler.ts          # Error handling utilities
│   └── performance.ts            # Performance utilities
├── components/
│   ├── ui/                       # Reusable UI components
│   │   ├── Skeleton.tsx          # Loading skeletons
│   │   ├── OfflineIndicator.tsx  # Offline indicator
│   │   ├── Button.tsx            # Button component
│   │   ├── Card.tsx              # Card component
│   │   ├── Modal.tsx             # Modal component
│   │   ├── Table.tsx             # Table component
│   │   └── ...                   # Other UI components
│   ├── layout/                   # Layout components
│   │   ├── Sidebar.tsx           # Sidebar navigation
│   │   ├── Navbar.tsx            # Top navbar
│   │   └── Layout.tsx            # Main layout wrapper
│   ├── dashboard/                # Dashboard components
│   │   └── ActivityFeed.tsx      # Activity feed
│   └── AppProviders.tsx          # Global providers wrapper
├── pages/                         # Page components
│   ├── Login.tsx                 # Login page
│   ├── Dashboard.tsx             # Dashboard
│   ├── UserManagement.tsx        # User management
│   ├── StudentManagement.tsx     # Student management
│   ├── AssignStudents.tsx        # Student assignment
│   ├── CallTracking.tsx          # Call tracking
│   ├── Reports.tsx               # Reports & analytics
│   └── Settings.tsx              # Settings
└── App.tsx                        # Main app component
```

---

## API Infrastructure

### API Client (`src/lib/api-client.ts`)

**Features:**
- Automatic token management
- Token refresh on 401
- Request/Response interceptors
- Error normalization
- File upload/download support

**Methods:**
```typescript
apiClient.get<T>(url, config)           // GET request
apiClient.post<T>(url, data, config)    // POST request
apiClient.put<T>(url, data, config)     // PUT request
apiClient.patch<T>(url, data, config)   // PATCH request
apiClient.delete<T>(url, config)        // DELETE request
apiClient.upload<T>(url, file, onProgress) // File upload
apiClient.download(url, filename)       // File download
apiClient.setToken(token)               // Set auth token
apiClient.clearTokens()                 // Clear tokens
```

**Token Management:**
```typescript
// Automatically added to all requests
headers: { Authorization: `Bearer ${token}` }

// Auto-refresh on 401
if (error.status === 401) {
  const newToken = await refreshToken();
  retry(originalRequest);
}
```

### Configuration (`src/config/api.config.ts`)

```typescript
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL,
  TIMEOUT: import.meta.env.VITE_API_TIMEOUT,
  TOKEN_KEY: 'call_tracker_token',
  REFRESH_TOKEN_KEY: 'call_tracker_refresh_token',
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    GET: (id) => `/users/${id}`,
    UPDATE: (id) => `/users/${id}`,
    DELETE: (id) => `/users/${id}`,
  },
  STUDENTS: {
    LIST: '/students',
    IMPORT: '/students/import',
    EXPORT: '/students/export',
    ASSIGN: '/students/assign',
    // ... other endpoints
  },
  CALLS: {
    LIST: '/calls',
    STATS: '/calls/stats',
    // ... other endpoints
  },
  REPORTS: {
    OVERVIEW: '/reports/overview',
    EXPORT_PDF: '/reports/export/pdf',
    EXPORT_EXCEL: '/reports/export/excel',
  },
};
```

---

## Services Layer

### Pattern

All services follow this pattern:

```typescript
import apiClient from '../lib/api-client';
import { API_ENDPOINTS } from '../config/api.config';
import { User, CreateUserRequest } from '../types/api.types';

export const userService = {
  async getUsers(params?) {
    const response = await apiClient.get(API_ENDPOINTS.USERS.LIST, { params });
    return response.data;
  },
  
  async createUser(data: CreateUserRequest) {
    const response = await apiClient.post(API_ENDPOINTS.USERS.CREATE, data);
    return response.data;
  },
  
  async updateUser(id: number, data) {
    const response = await apiClient.put(API_ENDPOINTS.USERS.UPDATE(id), data);
    return response.data;
  },
  
  async deleteUser(id: number) {
    await apiClient.delete(API_ENDPOINTS.USERS.DELETE(id));
  },
};
```

### Available Services

**Auth Service:**
```typescript
authService.login({ email, password })
authService.logout()
authService.getCurrentUser()
authService.isAuthenticated()
```

**User Service:**
```typescript
userService.getUsers({ page, per_page, search, role, status })
userService.getUser(id)
userService.createUser(data)
userService.updateUser(id, data)
userService.deleteUser(id)
userService.getActiveUsers()
```

**Student Service:**
```typescript
studentService.getStudents({ page, search, status, assigned_user_id })
studentService.createStudent(data)
studentService.updateStudent(id, data)
studentService.deleteStudent(id)
studentService.assignStudents({ student_ids, user_id, note })
studentService.importStudents(file, onProgress)
studentService.exportStudents('csv' | 'excel')
studentService.getUnassignedStudents()
```

**Call Service:**
```typescript
callService.getCalls({ user_id, status, start_date, end_date })
callService.createCall(data)
callService.updateCall(id, data)
callService.getCallStats({ start_date, end_date, user_id })
callService.addCallNote(id, note)
```

**Report Service:**
```typescript
reportService.getOverviewReport(filters)
reportService.getReportByUser(filters)
reportService.getReportByTime(filters)
reportService.exportPDF(filters)
reportService.exportExcel(filters)
```

---

## React Hooks

### Generic API Hook (`useApi`)

```typescript
const { data, error, loading, execute, reset } = useApi(apiFunction, {
  onSuccess: (data) => console.log(data),
  onError: (error) => console.error(error),
  showErrorAlert: true,
});

// Usage
const handleSubmit = async () => {
  await execute(param1, param2);
};
```

### Authentication Hook (`useAuth`)

```typescript
const {
  user,
  isAuthenticated,
  login,
  logout,
  getCurrentUser,
  loading,
  error,
} = useAuth();

// Usage
await login({ email, password });
await logout();
```

### Resource Hooks Pattern

All resource hooks follow this pattern:

```typescript
const {
  // List
  getUsers,
  users,
  usersLoading,
  usersError,
  
  // Single
  getUser,
  user,
  userLoading,
  
  // Create
  createUser,
  createLoading,
  createError,
  
  // Update
  updateUser,
  updateLoading,
  
  // Delete
  deleteUser,
  deleteLoading,
} = useUsers();
```

### Notification Hook (`useNotifications`)

```typescript
const {
  notifications,           // All notifications
  unreadCount,            // Unread count
  soundEnabled,           // Sound setting
  desktopEnabled,         // Desktop notification setting
  markAsRead,             // Mark as read
  markAllAsRead,          // Mark all as read
  removeNotification,     // Remove notification
  clearAll,               // Clear all
  toggleSound,            // Toggle sound
  toggleDesktop,          // Toggle desktop
  addNotification,        // Add notification (for testing)
} = useNotifications();
```

### Real-Time Hook (`useRealTimeNotifications`)

```typescript
// Initialize (call once in App.tsx)
const { isConnected, emit, on, off } = useRealTimeNotifications(token);

// Listen to custom events
useEffect(() => {
  const handler = (data) => console.log(data);
  on('custom_event', handler);
  return () => off('custom_event', handler);
}, []);

// Emit events
emit('custom_event', { data: 'value' });
```

### Offline Status Hook (`useOnlineStatus`)

```typescript
const { isOnline, wasOffline } = useOnlineStatus({
  showToast: true,
  onOnline: () => console.log('Back online'),
  onOffline: () => console.log('Went offline'),
});
```

---

## UI Components

### Loading Skeletons

```typescript
// Table skeleton
<TableSkeleton rows={5} columns={4} />

// Card skeleton
<CardSkeleton count={3} />

// Stats skeleton
<StatsSkeleton count={4} />

// User card skeleton
<UserCardSkeleton count={3} />

// Chart skeleton
<ChartSkeleton height={300} />

// Form skeleton
<FormSkeleton fields={6} />

// Basic skeleton
<Skeleton width="200px" height="20px" variant="rectangular" />
<Skeleton variant="circular" width="50px" height="50px" />
<Skeleton variant="text" />
```

### Toast Notifications

```typescript
import showToast from './lib/toast';

// Basic toasts
showToast.success('Success message');
showToast.error('Error message');
showToast.warning('Warning message');
showToast.info('Info message');

// Loading toast
const id = showToast.loading('Processing...');
// Later dismiss
showToast.dismiss(id);

// Promise-based toast
await showToast.promise(
  apiCall(),
  {
    loading: 'Saving...',
    success: 'Saved successfully!',
    error: 'Failed to save',
  }
);

// Custom toast
showToast.custom(<CustomComponent />, { duration: 5000 });
```

### Offline Indicator

```typescript
import OfflineIndicator from './components/ui/OfflineIndicator';

// Automatically shows when offline
<OfflineIndicator />
```

### Other UI Components

**Button:**
```typescript
<Button
  variant="primary|secondary|success|danger|outline"
  size="sm|md|lg"
  fullWidth={false}
  disabled={false}
  onClick={handleClick}
  icon={<Icon />}
>
  Button Text
</Button>
```

**Card:**
```typescript
<Card title="Card Title" className="custom-class">
  Card content
</Card>
```

**Modal:**
```typescript
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Modal Title"
  size="sm|md|lg|xl"
  footer={<>Footer content</>}
>
  Modal content
</Modal>
```

**Table:**
```typescript
<Table
  columns={[
    { key: 'name', header: 'Name', width: 'w-3/12' },
    { key: 'email', header: 'Email', render: (value) => <a>{value}</a> },
  ]}
  data={data}
  loading={loading}
  onRowClick={(item) => console.log(item)}
/>
```

---

## Real-Time Features

### WebSocket Client (`src/lib/websocket.ts`)

```typescript
import websocketClient from './lib/websocket';

// Connect (automatically done by useRealTimeNotifications)
websocketClient.connect(token);

// Emit event
websocketClient.emit('event_name', { data: 'value' });

// Listen to event
websocketClient.on('event_name', (data) => {
  console.log(data);
});

// Remove listener
websocketClient.off('event_name', handler);

// Disconnect
websocketClient.disconnect();

// Check connection
const connected = websocketClient.isConnected();
```

### Notification Service (`src/services/notification.service.ts`)

**Auto-handled events:**
- `new_call` - New call logged
- `students_assigned` - Students assigned to user
- `user_status_changed` - User status updated
- `call_reminder` - Call reminder
- `system_alert` - System alerts
- `notification` - Generic notifications

**Custom events:**
```typescript
import notificationService from './services/notification.service';

// Initialize (done automatically)
notificationService.initialize(token);

// Listen to custom event
notificationService.on('custom_event', (data) => {
  console.log(data);
});

// Emit event
notificationService.emit('custom_event', { data: 'value' });

// Check connection
notificationService.isConnected();
```

### Backend WebSocket Events

**Server should emit:**
```typescript
// New call
io.emit('new_call', {
  userName: 'John Doe',
  studentName: 'Jane Smith',
  status: 'Connected',
});

// Students assigned
io.to(`user_${userId}`).emit('students_assigned', {
  count: 10,
  userName: 'John Doe',
});

// System alert
io.emit('system_alert', {
  message: 'System maintenance tonight',
  type: 'warning',
});

// Generic notification
io.to(`user_${userId}`).emit('notification', {
  title: 'Title',
  message: 'Message',
  type: 'info|success|warning|error',
  showToast: true,
});
```

---

## State Management

### Notification Store (Zustand)

```typescript
// src/stores/notification.store.ts
import { useNotificationStore } from './stores/notification.store';

// Get state
const notifications = useNotificationStore(state => state.notifications);
const unreadCount = useNotificationStore(state => state.unreadCount);

// Actions
const { addNotification, markAsRead, clearAll } = useNotificationStore();

// Add notification
addNotification({
  title: 'Title',
  message: 'Message',
  type: 'info',
});
```

---

## Utilities

### Error Handling (`src/utils/error-handler.ts`)

```typescript
import {
  getErrorMessage,
  formatApiError,
  isNetworkError,
  isAuthError,
  isValidationError,
  handleApiError,
  showErrorNotification,
} from './utils/error-handler';

// Get error message
const message = getErrorMessage(error);

// Check error types
if (isNetworkError(error)) { /* Network error */ }
if (isAuthError(error)) { /* Auth error */ }
if (isValidationError(error)) { /* Validation error */ }

// Handle with custom logic
handleApiError(error, {
  onNetworkError: () => alert('Network error'),
  onAuthError: () => navigate('/login'),
  onValidationError: (errors) => setFormErrors(errors),
  onGenericError: (message) => showToast.error(message),
});

// Show error notification
showErrorNotification(error, 'Default message');
```

### Performance Utilities (`src/utils/performance.ts`)

```typescript
import {
  debounce,
  throttle,
  debounceAsync,
  retryWithBackoff,
  memoize,
  batch,
  runWhenIdle,
} from './utils/performance';

// Debounce (delay execution)
const debouncedSearch = debounce((query) => search(query), 500);

// Throttle (limit frequency)
const throttledScroll = throttle(() => handleScroll(), 200);

// Debounce async
const debouncedAsync = debounceAsync(async (query) => {
  return await searchAPI(query);
}, 500);

// Retry with backoff
const data = await retryWithBackoff(
  () => fetchData(),
  {
    maxAttempts: 3,
    initialDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
  }
);

// Memoize
const memoizedCalc = memoize(
  (a, b) => expensiveCalculation(a, b),
  { maxAge: 60000, maxSize: 100 }
);

// Batch calls
const batchedUpdate = batch((id) => updateItem(id), 100);

// Run when idle
runWhenIdle(() => {
  analyticsService.track('page_view');
});
```

---

## File Operations

### File Upload

```typescript
import { studentService } from './services';

// With progress tracking
const result = await studentService.importStudents(
  file,
  (progress) => {
    console.log(`Upload progress: ${progress}%`);
    setUploadProgress(progress);
  }
);

// Result structure
{
  imported: 45,
  failed: 5,
  errors: [/* error details */]
}

// Using hook
const { importStudents, importLoading, importResult } = useStudents();

const handleFileSelect = async (file: File) => {
  const result = await importStudents(file, (progress) => {
    setProgress(progress);
  });
  
  if (result) {
    showToast.success(`Imported ${result.imported} students`);
  }
};
```

### File Download

```typescript
import { studentService, reportService } from './services';

// Download students CSV
await studentService.exportStudents('csv');

// Download students Excel
await studentService.exportStudents('excel');

// Download PDF report
await reportService.exportPDF({
  start_date: '2023-06-01',
  end_date: '2023-06-30',
});

// Download Excel report
await reportService.exportExcel(filters);

// Using hooks
const { exportStudents, exportLoading } = useStudents();
const { exportPDF, exportPDFLoading } = useReports();

await exportStudents('csv');
await exportPDF(filters);
```

---

## Error Handling

### API Error Response Structure

```typescript
interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>; // Validation errors
}

// Example validation error
{
  message: 'Validation failed',
  status: 422,
  errors: {
    email: ['Email is required', 'Email must be valid'],
    password: ['Password must be at least 6 characters']
  }
}
```

### Error Handling Patterns

**Pattern 1: Using hooks**
```typescript
const { execute, error } = useApi(apiFunction, {
  onError: (error) => {
    if (error.errors) {
      setFormErrors(error.errors);
    } else {
      showToast.error(error.message);
    }
  },
  showErrorAlert: false,
});
```

**Pattern 2: Try-catch**
```typescript
try {
  await userService.createUser(data);
  showToast.success('User created');
} catch (error) {
  const message = getErrorMessage(error);
  showToast.error(message);
}
```

**Pattern 3: Promise toast**
```typescript
await showToast.promise(
  userService.createUser(data),
  {
    loading: 'Creating user...',
    success: 'User created successfully!',
    error: (err) => getErrorMessage(err),
  }
);
```

---

## Performance Optimization

### Debouncing Search

```typescript
import { debounce } from './utils/performance';

function SearchComponent() {
  const { getStudents } = useStudents();
  
  const debouncedSearch = debounce((query: string) => {
    getStudents({ search: query });
  }, 500);
  
  return (
    <input
      type="text"
      onChange={(e) => debouncedSearch(e.target.value)}
    />
  );
}
```

### Throttling Scroll

```typescript
import { throttle } from './utils/performance';

useEffect(() => {
  const handleScroll = throttle(() => {
    // Handle scroll
  }, 200);
  
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

### Memoizing Calculations

```typescript
import { memoize } from './utils/performance';

const calculateStats = memoize(
  (data: CallData[]) => {
    // Expensive calculation
    return processData(data);
  },
  { maxAge: 60000, maxSize: 50 }
);

const stats = calculateStats(callData);
```

---

## Implementation Patterns

### Page Component Pattern

```typescript
import { useEffect, useState } from 'react';
import { useUsers } from '../hooks';
import { TableSkeleton } from '../components/ui/Skeleton';
import showToast from '../lib/toast';
import { debounce } from '../utils/performance';

function UserManagement() {
  const {
    getUsers,
    users,
    usersLoading,
    createUser,
    updateUser,
    deleteUser,
  } = useUsers();
  
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Debounced search
  const debouncedSearch = debounce((query: string) => {
    getUsers({ search: query });
  }, 500);
  
  // Initial load
  useEffect(() => {
    getUsers();
  }, []);
  
  // Create handler
  const handleCreate = async (data) => {
    const result = await showToast.promise(
      createUser(data),
      {
        loading: 'Creating user...',
        success: 'User created successfully!',
        error: 'Failed to create user',
      }
    );
    
    if (result) {
      getUsers(); // Refresh list
      setIsModalOpen(false);
    }
  };
  
  // Update handler
  const handleUpdate = async (id, data) => {
    await updateUser(id, data);
    getUsers();
  };
  
  // Delete handler
  const handleDelete = async (id) => {
    if (confirm('Are you sure?')) {
      await deleteUser(id);
      getUsers();
    }
  };
  
  // Loading state
  if (usersLoading) {
    return <TableSkeleton rows={5} columns={4} />;
  }
  
  return (
    <div>
      <SearchInput onSearch={debouncedSearch} />
      <Table
        data={users?.data || []}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
      />
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <UserForm onSubmit={handleCreate} />
      </Modal>
    </div>
  );
}
```

### App Initialization Pattern

```typescript
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppProviders from './components/AppProviders';
import { useAuth, useRealTimeNotifications } from './hooks';
import apiClient from './lib/api-client';

export function App() {
  const { isAuthenticated, getCurrentUser } = useAuth();
  const token = apiClient.getToken();
  
  // Initialize real-time notifications
  useRealTimeNotifications(token);
  
  // Get current user on mount
  useEffect(() => {
    if (isAuthenticated) {
      getCurrentUser();
    }
  }, [isAuthenticated]);
  
  return (
    <BrowserRouter>
      <AppProviders>
        <Routes />
      </AppProviders>
    </BrowserRouter>
  );
}
```

### Form with Validation Pattern

```typescript
function UserForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      if (error.errors) {
        setErrors(error.errors);
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <FormField label="Name" error={errors.name}>
        <input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </FormField>
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : 'Save'}
      </Button>
    </form>
  );
}
```

---

## Environment Variables

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000

# WebSocket Configuration
VITE_WS_URL=http://localhost:8000
VITE_WS_PATH=/socket.io

# Environment
VITE_APP_ENV=development

# Auth Configuration
VITE_TOKEN_KEY=call_tracker_token
VITE_REFRESH_TOKEN_KEY=call_tracker_refresh_token

# Notification Configuration
VITE_ENABLE_SOUND_NOTIFICATIONS=true
VITE_ENABLE_DESKTOP_NOTIFICATIONS=true
```

---

## Quick Reference Commands

### Common Service Calls

```typescript
// Auth
await authService.login({ email, password });
await authService.logout();
const user = await authService.getCurrentUser();

// Users
const users = await userService.getUsers({ page: 1, per_page: 10 });
const user = await userService.createUser({ name, email, password, role });
await userService.updateUser(id, { name: 'New Name' });
await userService.deleteUser(id);

// Students
const students = await studentService.getStudents({ search: 'query' });
await studentService.assignStudents({ student_ids: [1,2,3], user_id: 5 });
const result = await studentService.importStudents(file, onProgress);
await studentService.exportStudents('csv');

// Calls
const calls = await callService.getCalls({ status: 'Connected' });
const stats = await callService.getCallStats({ start_date, end_date });
await callService.addCallNote(callId, 'Note text');

// Reports
const report = await reportService.getOverviewReport(filters);
await reportService.exportPDF(filters);
await reportService.exportExcel(filters);
```

### Common Hook Usage

```typescript
// Get data
const { getUsers, users, usersLoading } = useUsers();
useEffect(() => { getUsers(); }, []);

// Create
const { createUser } = useUsers();
await createUser(data);

// Update
const { updateUser } = useUsers();
await updateUser(id, data);

// Delete
const { deleteUser } = useUsers();
await deleteUser(id);

// Notifications
const { notifications, unreadCount, markAsRead } = useNotifications();

// Online status
const { isOnline } = useOnlineStatus();
```

### Common UI Patterns

```typescript
// Loading
if (loading) return <TableSkeleton rows={5} columns={4} />;

// Error
if (error) return <ErrorMessage error={error} />;

// Success toast
showToast.success('Operation successful!');

// Error toast
showToast.error('Operation failed!');

// Promise toast
await showToast.promise(apiCall(), {
  loading: 'Processing...',
  success: 'Success!',
  error: 'Failed!',
});

// Offline check
const { isOnline } = useOnlineStatus();
if (!isOnline) return <OfflineMessage />;
```

---

## TypeScript Types

### Key Interfaces

```typescript
// API Response
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

// Paginated Response
interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    current_page: number;
    total_pages: number;
    total_items: number;
    per_page: number;
  };
}

// API Error
interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

// User
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

// Student
interface Student {
  id: number;
  name: string;
  phone: string;
  assignedUser?: string;
  assigned_user_id?: number;
  status: 'Called' | 'Not Called';
}

// Call
interface Call {
  id: number;
  user_id: number;
  userName: string;
  student_id: number;
  studentName: string;
  phone: string;
  status: 'Connected' | 'Not Answered' | 'Busy';
  duration: string;
  dateTime: string;
  notes?: string;
}

// Notification
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: Date;
  actionUrl?: string;
  metadata?: Record<string, any>;
}
```

---

## Best Practices for AI Agents

### When Creating Components

1. **Always use TypeScript** with proper interfaces
2. **Use existing hooks** - don't call services directly
3. **Add loading states** with skeletons
4. **Handle errors** with toast notifications
5. **Debounce search** inputs with 500ms delay
6. **Check online status** for critical operations
7. **Use promise toasts** for async operations
8. **Follow existing patterns** in codebase

### When Adding API Endpoints

1. **Add to API_ENDPOINTS** in `api.config.ts`
2. **Create service method** in appropriate service file
3. **Add TypeScript types** in `api.types.ts`
4. **Create hook** if needed in hooks directory
5. **Export** from index files

### When Handling Errors

1. **Use toast notifications** instead of alerts
2. **Show validation errors** in form fields
3. **Provide user-friendly messages**
4. **Log to console** for debugging
5. **Handle network errors** gracefully

### When Adding Real-Time Features

1. **Listen to events** in `notification.service.ts`
2. **Emit events** from backend with proper structure
3. **Show toasts** for important events
4. **Update UI** automatically when events received

---

## Troubleshooting Guide

### API not working
- Check `VITE_API_BASE_URL` in `.env`
- Verify backend is running
- Check network tab in DevTools
- Verify token is being sent

### WebSocket not connecting
- Check `VITE_WS_URL` in `.env`
- Verify backend WebSocket server is running
- Check CORS settings
- Verify authentication token

### Toast not showing
- Ensure `<AppProviders>` wraps app
- Check `<Toaster />` is rendered
- Verify import path

### Types not working
- Run `npm install`
- Check `vite-env.d.ts` exists
- Verify TypeScript configuration

---

**End of Reference Guide**

This guide covers all implementation patterns and should be sufficient for AI agents to understand and work with the project effectively.
