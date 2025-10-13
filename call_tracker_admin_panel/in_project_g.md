# Complete Project Guide - Call Tracker Admin Panel

**Master Documentation for AI Coding Agents**

This comprehensive guide covers the complete implementation of the Call Tracker Admin Panel, including API infrastructure, real-time notifications, file operations, and all advanced features. Use this as the primary reference for understanding project architecture and making implementation decisions.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Project Structure](#project-structure)
4. [Environment Configuration](#environment-configuration)
5. [API Infrastructure](#api-infrastructure)
6. [Authentication System](#authentication-system)
7. [Service Layer](#service-layer)
8. [Custom React Hooks](#custom-react-hooks)
9. [Error Handling](#error-handling)
10. [Toast Notifications](#toast-notifications)
11. [Real-Time WebSocket](#real-time-websocket)
12. [Offline Detection](#offline-detection)
13. [Loading Skeletons](#loading-skeletons)
14. [File Operations](#file-operations)
15. [Performance Utilities](#performance-utilities)
16. [State Management](#state-management)
17. [TypeScript Types](#typescript-types)
18. [Component Patterns](#component-patterns)
19. [Best Practices](#best-practices)
20. [Code Examples](#code-examples)

---

## Project Overview

### Purpose
A production-grade React admin panel for managing calls, students, and users with real-time notifications, offline support, and comprehensive API integration.

### Key Features
- Complete API infrastructure with Axios
- Real-time WebSocket notifications (Socket.IO)
- Toast notifications for user feedback
- Offline detection and auto-retry
- Loading skeleton components
- File upload/download with progress
- Desktop and sound notifications
- Performance optimization utilities
- Full TypeScript support

---

## Architecture & Tech Stack

### Core Technologies
```json
{
  "framework": "React 18",
  "language": "TypeScript",
  "build": "Vite",
  "styling": "Tailwind CSS",
  "routing": "React Router DOM v6",
  "http": "Axios",
  "websocket": "Socket.IO Client",
  "state": "Zustand",
  "notifications": "React Hot Toast",
  "charts": "Recharts",
  "icons": "Lucide React"
}
```

### Architecture Pattern
- **Service Layer Pattern** - API calls abstracted into services
- **Custom Hooks Pattern** - React hooks for state and API management
- **Provider Pattern** - Global providers for toast, offline detection
- **Store Pattern** - Zustand for notification state management

---

## Project Structure

```
call_tracker_admin_panel/
├── public/
│   └── notification.mp3          # Sound notification file
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   │   └── ActivityFeed.tsx
│   │   ├── layout/
│   │   │   ├── Layout.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── ui/
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── Drawer.tsx
│   │   │   ├── FormField.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── NotificationCenter.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Skeleton.tsx           # ✨ Loading skeletons
│   │   │   └── OfflineIndicator.tsx   # ✨ Offline status
│   │   └── AppProviders.tsx           # ✨ Global providers
│   ├── config/
│   │   └── api.config.ts              # API configuration
│   ├── hooks/
│   │   ├── useApi.ts                  # Generic API hook
│   │   ├── useAuth.ts                 # Authentication
│   │   ├── useUsers.ts                # Users management
│   │   ├── useStudents.ts             # Students management
│   │   ├── useCalls.ts                # Calls tracking
│   │   ├── useReports.ts              # Reports
│   │   ├── useNotifications.ts        # ✨ Notifications
│   │   ├── useOnlineStatus.ts         # ✨ Offline detection
│   │   └── index.ts
│   ├── lib/
│   │   ├── api-client.ts              # Axios HTTP client
│   │   ├── toast.ts                   # ✨ Toast utilities
│   │   └── websocket.ts               # ✨ WebSocket client
│   ├── pages/
│   │   ├── AssignStudents.tsx
│   │   ├── CallTracking.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── Reports.tsx
│   │   ├── Settings.tsx
│   │   ├── StudentManagement.tsx
│   │   └── UserManagement.tsx
│   ├── services/
│   │   ├── auth.service.ts            # Auth API
│   │   ├── user.service.ts            # Users API
│   │   ├── student.service.ts         # Students API
│   │   ├── call.service.ts            # Calls API
│   │   ├── report.service.ts          # Reports API
│   │   ├── settings.service.ts        # Settings API
│   │   ├── notification.service.ts    # ✨ Real-time notifications
│   │   └── index.ts
│   ├── stores/
│   │   └── notification.store.ts      # ✨ Notification state
│   ├── types/
│   │   └── api.types.ts               # TypeScript types
│   ├── utils/
│   │   ├── error-handler.ts           # Error utilities
│   │   ├── mockData.tsx               # Mock data
│   │   └── performance.ts             # ✨ Performance utilities
│   ├── App.tsx
│   ├── index.css
│   ├── index.tsx
│   └── vite-env.d.ts
├── .env                               # Environment variables
├── env.example                        # Environment template
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Environment Configuration

### Environment Variables (.env)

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

### TypeScript Environment Types (src/vite-env.d.ts)

```typescript
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_APP_ENV: string
  readonly VITE_TOKEN_KEY: string
  readonly VITE_REFRESH_TOKEN_KEY: string
  readonly VITE_WS_URL: string
  readonly VITE_WS_PATH: string
  readonly VITE_ENABLE_SOUND_NOTIFICATIONS: string
  readonly VITE_ENABLE_DESKTOP_NOTIFICATIONS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

---

## API Infrastructure

### API Configuration (src/config/api.config.ts)

```typescript
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  TIMEOUT: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
  TOKEN_KEY: import.meta.env.VITE_TOKEN_KEY || 'call_tracker_token',
  REFRESH_TOKEN_KEY: import.meta.env.VITE_REFRESH_TOKEN_KEY || 'call_tracker_refresh_token',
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
    GET: (id: number) => `/users/${id}`,
    UPDATE: (id: number) => `/users/${id}`,
    DELETE: (id: number) => `/users/${id}`,
  },
  STUDENTS: {
    LIST: '/students',
    CREATE: '/students',
    GET: (id: number) => `/students/${id}`,
    UPDATE: (id: number) => `/students/${id}`,
    DELETE: (id: number) => `/students/${id}`,
    ASSIGN: '/students/assign',
    IMPORT: '/students/import',
    EXPORT: '/students/export',
  },
  CALLS: {
    LIST: '/calls',
    CREATE: '/calls',
    GET: (id: number) => `/calls/${id}`,
    UPDATE: (id: number) => `/calls/${id}`,
    DELETE: (id: number) => `/calls/${id}`,
    STATS: '/calls/stats',
  },
  REPORTS: {
    OVERVIEW: '/reports/overview',
    BY_USER: '/reports/by-user',
    BY_TIME: '/reports/by-time',
    EXPORT_PDF: '/reports/export/pdf',
    EXPORT_EXCEL: '/reports/export/excel',
  },
  SETTINGS: {
    PROFILE: '/settings/profile',
    PASSWORD: '/settings/password',
    SYSTEM: '/settings/system',
  },
};
```

### API Client (src/lib/api-client.ts)

**Key Features:**
- Axios instance with interceptors
- Automatic token management
- Token refresh on 401 errors
- Request/response transformation
- Error normalization
- File upload with progress
- File download

**Implementation:**

```typescript
import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_CONFIG } from '../config/api.config';

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: { 'Content-Type': 'application/json' },
    });
    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request Interceptor - Add token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response Interceptor - Handle 401 and refresh token
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Queue requests while refreshing
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.client(originalRequest);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = this.getRefreshToken();
            const response = await this.client.post('/auth/refresh', {
              refresh_token: refreshToken,
            });

            const { token } = response.data.data;
            this.setToken(token);

            // Process queued requests
            this.failedQueue.forEach((prom) => prom.resolve(token));
            this.failedQueue = [];

            originalRequest.headers.Authorization = `Bearer ${token}`;
            return this.client(originalRequest);
          } catch (err) {
            this.failedQueue.forEach((prom) => prom.reject(err));
            this.failedQueue = [];
            this.handleAuthError();
            return Promise.reject(err);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(this.normalizeError(error));
      }
    );
  }

  // HTTP Methods
  public async get<T>(url: string, config = {}) {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  public async post<T>(url: string, data?: any, config = {}) {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async put<T>(url: string, data?: any, config = {}) {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async delete<T>(url: string, config = {}) {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  // File Upload with Progress
  public async upload<T>(url: string, file: File, onProgress?: (progress: number) => void) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<ApiResponse<T>>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent: any) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
    return response.data;
  }

  // File Download
  public async download(url: string, filename: string) {
    const response = await this.client.get(url, { responseType: 'blob' });
    const blob = new Blob([response.data]);
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(link.href);
  }

  // Token Management
  public getToken(): string | null {
    return localStorage.getItem(API_CONFIG.TOKEN_KEY);
  }

  public setToken(token: string): void {
    localStorage.setItem(API_CONFIG.TOKEN_KEY, token);
  }

  public clearTokens(): void {
    localStorage.removeItem(API_CONFIG.TOKEN_KEY);
    localStorage.removeItem(API_CONFIG.REFRESH_TOKEN_KEY);
  }
}

export const apiClient = new ApiClient();
export default apiClient;
```

---

## Authentication System

### Auth Service (src/services/auth.service.ts)

```typescript
import apiClient from '../lib/api-client';
import { API_ENDPOINTS } from '../config/api.config';
import { LoginRequest, LoginResponse, User } from '../types/api.types';

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials
    );

    if (response.data.token) {
      apiClient.setToken(response.data.token);
      if (response.data.refresh_token) {
        apiClient.setRefreshToken(response.data.refresh_token);
      }
    }

    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    } finally {
      apiClient.clearTokens();
    }
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },

  isAuthenticated(): boolean {
    return !!apiClient.getToken();
  },
};
```

### Auth Hook (src/hooks/useAuth.ts)

```typescript
import { useState } from 'react';
import { authService } from '../services';
import { useApi } from './useApi';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());

  const loginApi = useApi(authService.login, {
    onSuccess: (response) => {
      setUser(response.user);
      setIsAuthenticated(true);
    },
  });

  const logoutApi = useApi(authService.logout, {
    onSuccess: () => {
      setUser(null);
      setIsAuthenticated(false);
    },
  });

  return {
    user,
    isAuthenticated,
    login: loginApi.execute,
    logout: logoutApi.execute,
    loading: loginApi.loading || logoutApi.loading,
  };
}
```

---

## Service Layer

### Pattern for All Services

Each service follows this pattern:

```typescript
import apiClient from '../lib/api-client';
import { API_ENDPOINTS } from '../config/api.config';

export const [entity]Service = {
  // Get all with pagination
  async getAll(params?: FilterParams): Promise<PaginatedResponse<Entity>> {
    return await apiClient.get(API_ENDPOINTS.ENTITY.LIST, { params });
  },

  // Get single
  async get(id: number): Promise<Entity> {
    const response = await apiClient.get(API_ENDPOINTS.ENTITY.GET(id));
    return response.data;
  },

  // Create
  async create(data: CreateRequest): Promise<Entity> {
    const response = await apiClient.post(API_ENDPOINTS.ENTITY.CREATE, data);
    return response.data;
  },

  // Update
  async update(id: number, data: UpdateRequest): Promise<Entity> {
    const response = await apiClient.put(API_ENDPOINTS.ENTITY.UPDATE(id), data);
    return response.data;
  },

  // Delete
  async delete(id: number): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.ENTITY.DELETE(id));
  },
};
```

### Student Service Example (with file operations)

```typescript
export const studentService = {
  // ... CRUD methods ...

  // Import with progress
  async importStudents(file: File, onProgress?: (progress: number) => void) {
    const response = await apiClient.upload(
      API_ENDPOINTS.STUDENTS.IMPORT,
      file,
      onProgress
    );
    return response.data;
  },

  // Export to file
  async exportStudents(format: 'csv' | 'excel' = 'csv'): Promise<void> {
    await apiClient.download(
      `${API_ENDPOINTS.STUDENTS.EXPORT}?format=${format}`,
      `students.${format === 'csv' ? 'csv' : 'xlsx'}`
    );
  },
};
```

---

## Custom React Hooks

### Generic API Hook (src/hooks/useApi.ts)

```typescript
import { useState, useCallback } from 'react';
import { getErrorMessage } from '../utils/error-handler';

export function useApi<T, P extends any[]>(
  apiFunction: (...args: P) => Promise<T>,
  options: {
    onSuccess?: (data: T) => void;
    onError?: (error: ApiError) => void;
    showErrorAlert?: boolean;
  } = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(false);

  const execute = useCallback(
    async (...args: P): Promise<T | undefined> => {
      setLoading(true);
      setError(null);

      try {
        const result = await apiFunction(...args);
        setData(result);
        options.onSuccess?.(result);
        return result;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError);
        options.onError?.(apiError);

        if (options.showErrorAlert !== false) {
          // Show toast notification
          import('../lib/toast').then(({ default: showToast }) => {
            showToast.error(getErrorMessage(apiError));
          });
        }
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction, options]
  );

  return { data, error, loading, execute };
}
```

### Entity-Specific Hook Pattern

```typescript
export function useEntity() {
  const getEntityApi = useApi(entityService.getAll);
  const createEntityApi = useApi(entityService.create);
  const updateEntityApi = useApi(entityService.update);
  const deleteEntityApi = useApi(entityService.delete);

  return {
    // Getters
    getEntity: getEntityApi.execute,
    entity: getEntityApi.data,
    entityLoading: getEntityApi.loading,

    // Mutations
    createEntity: createEntityApi.execute,
    createLoading: createEntityApi.loading,
    
    updateEntity: updateEntityApi.execute,
    updateLoading: updateEntityApi.loading,
    
    deleteEntity: deleteEntityApi.execute,
    deleteLoading: deleteEntityApi.loading,
  };
}
```

---

## Error Handling

### Error Handler Utilities (src/utils/error-handler.ts)

```typescript
import { ApiError } from '../types/api.types';

export const formatApiError = (error: ApiError): string => {
  if (error.errors) {
    return Object.entries(error.errors)
      .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
      .join('\n');
  }
  return error.message || 'An unexpected error occurred';
};

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    return formatApiError(error as ApiError);
  }
  return 'An unexpected error occurred';
};

export const isNetworkError = (error: ApiError): boolean => {
  return error.status === 0 || error.message.includes('Network');
};

export const isAuthError = (error: ApiError): boolean => {
  return error.status === 401 || error.status === 403;
};

export const isValidationError = (error: ApiError): boolean => {
  return error.status === 422 || !!error.errors;
};

export const handleApiError = (
  error: unknown,
  customHandlers?: {
    onNetworkError?: () => void;
    onAuthError?: () => void;
    onValidationError?: (errors: Record<string, string[]>) => void;
    onGenericError?: (message: string) => void;
  }
): void => {
  const apiError = error as ApiError;

  if (isNetworkError(apiError)) {
    customHandlers?.onNetworkError?.();
    return;
  }

  if (isAuthError(apiError)) {
    customHandlers?.onAuthError?.();
    return;
  }

  if (isValidationError(apiError) && apiError.errors) {
    customHandlers?.onValidationError?.(apiError.errors);
    return;
  }

  customHandlers?.onGenericError?.(getErrorMessage(error));
};
```

---

## Toast Notifications

### Toast Library (src/lib/toast.ts)

```typescript
import toast, { Toaster } from 'react-hot-toast';

export const toastConfig = {
  duration: 4000,
  position: 'top-right' as const,
  style: {
    borderRadius: '8px',
    background: '#333',
    color: '#fff',
  },
};

export const showToast = {
  success: (message: string, options?: any) => {
    toast.success(message, {
      ...toastConfig,
      style: { ...toastConfig.style, background: '#10B981' },
      ...options,
    });
  },

  error: (message: string, options?: any) => {
    toast.error(message, {
      ...toastConfig,
      duration: 5000,
      style: { ...toastConfig.style, background: '#EF4444' },
      ...options,
    });
  },

  warning: (message: string, options?: any) => {
    toast(message, {
      ...toastConfig,
      icon: '⚠️',
      style: { ...toastConfig.style, background: '#F59E0B' },
      ...options,
    });
  },

  info: (message: string, options?: any) => {
    toast(message, {
      ...toastConfig,
      icon: 'ℹ️',
      style: { ...toastConfig.style, background: '#3B82F6' },
      ...options,
    });
  },

  loading: (message: string) => {
    return toast.loading(message, toastConfig);
  },

  promise: <T,>(promise: Promise<T>, messages: {
    loading: string;
    success: string;
    error: string;
  }) => {
    return toast.promise(promise, messages, toastConfig);
  },

  dismiss: (toastId?: string) => {
    toast.dismiss(toastId);
  },
};

export { Toaster };
export default showToast;
```

### Usage Examples

```typescript
// Simple messages
showToast.success('User created successfully!');
showToast.error('Failed to save data');
showToast.warning('Please review the form');
showToast.info('New features available');

// Promise-based (auto loading/success/error)
await showToast.promise(
  userService.createUser(data),
  {
    loading: 'Creating user...',
    success: 'User created successfully!',
    error: 'Failed to create user',
  }
);

// Manual loading control
const toastId = showToast.loading('Processing...');
try {
  await someOperation();
  showToast.dismiss(toastId);
  showToast.success('Done!');
} catch (error) {
  showToast.dismiss(toastId);
  showToast.error('Failed!');
}
```

---

## Real-Time WebSocket

### WebSocket Client (src/lib/websocket.ts)

```typescript
import { io, Socket } from 'socket.io-client';

class WebSocketClient {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private eventHandlers: Map<string, Set<Function>> = new Map();

  connect(token?: string): void {
    if (this.socket?.connected) return;

    const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8000';
    const WS_PATH = import.meta.env.VITE_WS_PATH || '/socket.io';

    this.socket = io(WS_URL, {
      path: WS_PATH,
      transports: ['websocket', 'polling'],
      auth: { token },
      extraHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    });

    this.setupEventListeners();
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  emit(event: string, data?: any): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }

  on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
    
    if (this.socket) {
      this.socket.on(event, handler as any);
    }
  }

  off(event: string, handler?: Function): void {
    if (handler) {
      this.eventHandlers.get(event)?.delete(handler);
      this.socket?.off(event, handler as any);
    } else {
      this.eventHandlers.delete(event);
      this.socket?.off(event);
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected');
      this.reconnectAttempts = 0;
      this.resubscribeToEvents();
    });

    this.socket.on('disconnect', (reason: any) => {
      console.log('❌ WebSocket disconnected:', reason);
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('WebSocket error:', error);
      this.reconnectAttempts++;
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.disconnect();
      }
    });
  }

  private resubscribeToEvents(): void {
    if (!this.socket) return;
    this.eventHandlers.forEach((handlers, event) => {
      handlers.forEach((handler) => {
        this.socket!.on(event, handler as any);
      });
    });
  }
}

export const websocketClient = new WebSocketClient();
export default websocketClient;
```

### Notification Service (src/services/notification.service.ts)

```typescript
import websocketClient from '../lib/websocket';
import { useNotificationStore } from '../stores/notification.store';
import showToast from '../lib/toast';

class NotificationService {
  initialize(token?: string): void {
    websocketClient.connect(token);
    this.setupEventListeners();
  }

  disconnect(): void {
    websocketClient.disconnect();
  }

  private setupEventListeners(): void {
    // New call notification
    websocketClient.on('new_call', (data: any) => {
      this.handleNotification({
        title: 'New Call Logged',
        message: `${data.userName} called ${data.studentName}`,
        type: 'info',
        showToast: true,
      });
    });

    // Students assigned
    websocketClient.on('students_assigned', (data: any) => {
      this.handleNotification({
        title: 'Students Assigned',
        message: `${data.count} students assigned to ${data.userName}`,
        type: 'success',
        showToast: true,
      });
    });

    // Generic notification
    websocketClient.on('notification', (data: any) => {
      this.handleNotification(data);
    });
  }

  private handleNotification(notification: any): void {
    const { addNotification } = useNotificationStore.getState();
    
    addNotification(notification);
    
    if (notification.showToast !== false) {
      showToast[notification.type || 'info'](notification.message);
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;
```

### Real-Time Hook (src/hooks/useNotifications.ts)

```typescript
import { useEffect } from 'react';
import notificationService from '../services/notification.service';
import { useNotificationStore } from '../stores/notification.store';

export function useRealTimeNotifications(token?: string) {
  useEffect(() => {
    if (token) {
      notificationService.initialize(token);
      return () => notificationService.disconnect();
    }
  }, [token]);

  return {
    isConnected: () => notificationService.isConnected(),
  };
}

export function useNotifications() {
  const {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  } = useNotificationStore();

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  };
}
```

---

## Offline Detection

### Offline Hook (src/hooks/useOnlineStatus.ts)

```typescript
import { useState, useEffect } from 'react';
import showToast from '../lib/toast';

export function useOnlineStatus(options = {}) {
  const { showToast: showToastNotification = true } = options;
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline && showToastNotification) {
        showToast.success('Back online! Connection restored.');
      }
      setWasOffline(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      if (showToastNotification) {
        showToast.error('You are offline. Some features may not work.', {
          duration: 10000,
        });
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline, showToastNotification]);

  return { isOnline, wasOffline };
}
```

### Offline Indicator Component

```typescript
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { WifiOffIcon } from 'lucide-react';

export const OfflineIndicator = () => {
  const { isOnline } = useOnlineStatus({ showToast: false });

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center">
      <WifiOffIcon size={20} className="animate-pulse mr-3" />
      <div>
        <p className="font-medium text-sm">You are offline</p>
        <p className="text-xs opacity-90">Some features may not work</p>
      </div>
    </div>
  );
};
```

---

## Loading Skeletons

### Skeleton Components (src/components/ui/Skeleton.tsx)

```typescript
// Basic Skeleton
export const Skeleton = ({ width, height, className = '' }) => (
  <div
    className={`bg-gray-200 rounded animate-pulse ${className}`}
    style={{ width: width || '100%', height: height || '100%' }}
  />
);

// Table Skeleton
export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="space-y-3">
    {/* Header */}
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} height="20px" />
      ))}
    </div>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton key={colIndex} height="16px" />
        ))}
      </div>
    ))}
  </div>
);

// Stats Skeleton
export const StatsSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <Skeleton variant="circular" width="48px" height="48px" className="mr-4" />
          <div className="flex-1">
            <Skeleton height="14px" width="60%" className="mb-2" />
            <Skeleton height="24px" width="40%" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Form Skeleton
export const FormSkeleton = ({ fields = 4 }) => (
  <div className="space-y-6">
    {Array.from({ length: fields }).map((_, index) => (
      <div key={index}>
        <Skeleton height="14px" width="30%" className="mb-2" />
        <Skeleton height="40px" width="100%" />
      </div>
    ))}
  </div>
);
```

### Usage in Components

```typescript
function UserList() {
  const { getUsers, users, usersLoading } = useUsers();

  useEffect(() => {
    getUsers();
  }, []);

  if (usersLoading) {
    return <TableSkeleton rows={5} columns={4} />;
  }

  return <Table data={users?.data || []} />;
}
```

---

## File Operations

### File Upload (with progress)

```typescript
function StudentImport() {
  const { importStudents, importLoading } = useStudents();
  const [progress, setProgress] = useState(0);

  const handleFileUpload = async (file: File) => {
    const result = await importStudents(file, (prog) => {
      setProgress(prog);
    });

    if (result) {
      showToast.success(`Imported ${result.imported} students successfully!`);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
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

### File Download

```typescript
function ReportsPage() {
  const { exportPDF, exportExcel } = useReports();

  const handleExportPDF = async () => {
    await exportPDF({
      start_date: '2023-06-01',
      end_date: '2023-06-30',
    });
    showToast.success('Report downloaded successfully!');
  };

  return (
    <button onClick={handleExportPDF}>Export PDF</button>
  );
}
```

---

## Performance Utilities

### Debounce & Throttle (src/utils/performance.ts)

```typescript
// Debounce - delay execution until after wait time
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle - execute at most once per time period
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Retry with exponential backoff
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
  } = options;

  let lastError: any;
  let delay = initialDelay;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay = Math.min(delay * backoffMultiplier, maxDelay);
      }
    }
  }

  throw lastError;
}

// Memoize expensive calculations
export function memoize<T extends (...args: any[]) => any>(
  func: T,
  options = {}
): T {
  const { maxAge = 60000, maxSize = 100 } = options;
  const cache = new Map();

  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    const now = Date.now();

    if (cache.has(key)) {
      const cached = cache.get(key);
      if (now - cached.timestamp < maxAge) {
        return cached.value;
      }
      cache.delete(key);
    }

    const value = func(...args);
    cache.set(key, { value, timestamp: now });

    if (cache.size > maxSize) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    return value;
  }) as T;
}
```

### Usage Examples

```typescript
// Debounced search
const debouncedSearch = debounce((query: string) => {
  searchAPI(query);
}, 500);

<input onChange={(e) => debouncedSearch(e.target.value)} />

// Throttled scroll
const throttledScroll = throttle(() => {
  handleScroll();
}, 200);

window.addEventListener('scroll', throttledScroll);

// Retry failed API call
const data = await retryWithBackoff(
  () => apiService.fetchData(),
  { maxAttempts: 3, initialDelay: 1000 }
);
```

---

## State Management

### Notification Store (src/stores/notification.store.ts)

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: Date;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date(),
          read: false,
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50),
          unreadCount: state.unreadCount + 1,
        }));

        // Desktop notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(notification.title, {
            body: notification.message,
            icon: '/logo.png',
          });
        }
      },

      markAsRead: (id) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          if (!notification || notification.read) return state;

          return {
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      removeNotification: (id) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          return {
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: notification && !notification.read
              ? Math.max(0, state.unreadCount - 1)
              : state.unreadCount,
          };
        });
      },

      clearAll: () => {
        set({ notifications: [], unreadCount: 0 });
      },
    }),
    {
      name: 'notification-storage',
    }
  )
);
```

---

## TypeScript Types

### API Response Types (src/types/api.types.ts)

```typescript
// Common Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    current_page: number;
    total_pages: number;
    total_items: number;
    per_page: number;
  };
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refresh_token?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

// Entity Types
export interface Student {
  id: number;
  name: string;
  phone: string;
  email?: string;
  assignedUser?: string;
  assigned_user_id?: number;
  status: 'Called' | 'Not Called';
}

export interface Call {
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

// Request Types
export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: string;
  status?: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  status?: string;
}

// ... more types as needed
```

---

## Component Patterns

### Complete CRUD Component Pattern

```typescript
import { useEffect, useState } from 'react';
import { useEntity, useOnlineStatus } from '../hooks';
import { TableSkeleton } from '../components/ui/Skeleton';
import { OfflineIndicator } from '../components/ui/OfflineIndicator';
import showToast from '../lib/toast';
import { debounce } from '../utils/performance';

function EntityManagement() {
  const { isOnline } = useOnlineStatus();
  const {
    getEntity,
    entity,
    entityLoading,
    createEntity,
    updateEntity,
    deleteEntity,
  } = useEntity();

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});

  // Debounced search
  const debouncedSearch = debounce((query: string) => {
    getEntity({ search: query, ...filters });
  }, 500);

  useEffect(() => {
    getEntity(filters);
  }, [filters]);

  const handleCreate = async (data: any) => {
    if (!isOnline) {
      showToast.error('You are offline. Cannot create entity.');
      return;
    }

    const result = await showToast.promise(
      createEntity(data),
      {
        loading: 'Creating...',
        success: 'Created successfully!',
        error: 'Failed to create',
      }
    );

    if (result) {
      getEntity(filters); // Refresh list
    }
  };

  const handleUpdate = async (id: number, data: any) => {
    await showToast.promise(
      updateEntity(id, data),
      {
        loading: 'Updating...',
        success: 'Updated successfully!',
        error: 'Failed to update',
      }
    );
    getEntity(filters);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure?')) {
      await showToast.promise(
        deleteEntity(id),
        {
          loading: 'Deleting...',
          success: 'Deleted successfully!',
          error: 'Failed to delete',
        }
      );
      getEntity(filters);
    }
  };

  if (entityLoading) {
    return <TableSkeleton rows={5} columns={4} />;
  }

  return (
    <div>
      {!isOnline && <OfflineIndicator />}
      
      <input
        type="text"
        placeholder="Search..."
        onChange={(e) => {
          setSearch(e.target.value);
          debouncedSearch(e.target.value);
        }}
      />

      <Table
        data={entity?.data || []}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
      />
    </div>
  );
}
```

### App Setup with All Features

```typescript
// src/index.tsx
import { render } from 'react-dom';
import { App } from './App';
import AppProviders from './components/AppProviders';
import './index.css';

render(
  <AppProviders>
    <App />
  </AppProviders>,
  document.getElementById('root')
);

// src/components/AppProviders.tsx
import { Toaster } from 'react-hot-toast';
import OfflineIndicator from './ui/OfflineIndicator';

export const AppProviders = ({ children }) => (
  <>
    {children}
    <Toaster position="top-right" />
    <OfflineIndicator />
  </>
);

// src/App.tsx
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuth, useRealTimeNotifications } from './hooks';
import apiClient from './lib/api-client';

export function App() {
  const { isAuthenticated, getCurrentUser } = useAuth();
  const token = apiClient.getToken();
  
  // Initialize real-time notifications
  useRealTimeNotifications(token);

  useEffect(() => {
    if (isAuthenticated) {
      getCurrentUser();
    }
  }, [isAuthenticated]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Your routes */}
      </Routes>
    </BrowserRouter>
  );
}
```

---

## Best Practices

### 1. API Calls
✅ **DO:**
- Always use TypeScript types
- Handle errors appropriately
- Show loading states
- Use hooks for component integration
- Refresh data after mutations

❌ **DON'T:**
- Make direct axios calls in components
- Ignore error handling
- Use any types
- Forget to show loading states

### 2. Error Handling
✅ **DO:**
- Use toast notifications for user feedback
- Handle network errors gracefully
- Show validation errors clearly
- Log errors for debugging

❌ **DON'T:**
- Use alert() for errors
- Show technical error messages to users
- Ignore error states

### 3. State Management
✅ **DO:**
- Use hooks for local state
- Use Zustand for global state
- Keep state close to where it's used
- Memoize expensive computations

❌ **DON'T:**
- Put everything in global state
- Forget to clean up subscriptions
- Mutate state directly

### 4. Performance
✅ **DO:**
- Debounce search inputs
- Throttle scroll handlers
- Use loading skeletons
- Lazy load components
- Memoize expensive operations

❌ **DON'T:**
- Make API calls on every keystroke
- Render large lists without virtualization
- Ignore performance warnings

### 5. File Operations
✅ **DO:**
- Show upload progress
- Validate file types and sizes
- Handle upload errors
- Provide download feedback

❌ **DON'T:**
- Upload without validation
- Ignore file size limits
- Forget error handling

---

## Code Examples

### Complete Login Flow

```typescript
import { useState } from 'react';
import { useAuth } from '../hooks';
import { useNavigate } from 'react-router-dom';
import showToast from '../lib/toast';
import Button from '../components/ui/Button';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await showToast.promise(
      login({ email, password }),
      {
        loading: 'Logging in...',
        success: 'Login successful!',
        error: 'Invalid credentials',
      }
    );

    if (result) {
      navigate('/dashboard');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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
      <Button type="submit" disabled={loading}>