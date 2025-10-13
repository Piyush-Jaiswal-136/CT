# Advanced Features Documentation

Complete guide to toast notifications, real-time updates, offline detection, and performance utilities.

## Table of Contents

1. [Toast Notifications](#toast-notifications)
2. [Real-Time Notifications (WebSocket)](#real-time-notifications)
3. [Offline Detection](#offline-detection)
4. [Loading Skeletons](#loading-skeletons)
5. [Performance Utilities](#performance-utilities)
6. [Integration Examples](#integration-examples)

---

## Toast Notifications

### Setup

The toast notification system is built with `react-hot-toast`.

**Install dependencies:**
```bash
npm install react-hot-toast
```

### Basic Usage

```typescript
import showToast from '../lib/toast';

// Success message
showToast.success('User created successfully!');

// Error message
showToast.error('Failed to save data');

// Warning message
showToast.warning('Please complete all required fields');

// Info message
showToast.info('New features available!');

// Loading message
const toastId = showToast.loading('Saving...');
// Later dismiss it
showToast.dismiss(toastId);
```

### Promise-based Toasts

```typescript
import showToast from '../lib/toast';

const saveUser = async (data) => {
  return showToast.promise(
    userService.createUser(data),
    {
      loading: 'Creating user...',
      success: 'User created successfully!',
      error: 'Failed to create user',
    }
  );
};
```

### Custom Toast

```typescript
showToast.custom(
  <div className="bg-purple-500 text-white p-4 rounded-lg">
    <h3>Custom Notification</h3>
    <p>This is a custom styled toast!</p>
  </div>,
  { duration: 5000 }
);
```

### Configuration

Edit `src/lib/toast.ts` to customize default settings:

```typescript
export const toastConfig = {
  duration: 4000,
  position: 'top-right', // 'top-left', 'bottom-right', etc.
  style: {
    borderRadius: '8px',
    background: '#333',
    color: '#fff',
  },
};
```

---

## Real-Time Notifications

### Setup

**Install dependencies:**
```bash
npm install socket.io-client zustand
```

**Configure WebSocket URL in `.env`:**
```env
VITE_WS_URL=http://localhost:8000
VITE_WS_PATH=/socket.io
VITE_ENABLE_SOUND_NOTIFICATIONS=true
VITE_ENABLE_DESKTOP_NOTIFICATIONS=true
```

### Initialize in App

```typescript
import { useEffect } from 'react';
import { useRealTimeNotifications } from './hooks';
import apiClient from './lib/api-client';

function App() {
  const token = apiClient.getToken();
  const { isConnected } = useRealTimeNotifications(token);

  useEffect(() => {
    console.log('WebSocket connected:', isConnected);
  }, [isConnected]);

  return <div>...</div>;
}
```

### Using Notifications

```typescript
import { useNotifications } from '../hooks';

function NotificationCenter() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    soundEnabled,
    toggleSound,
  } = useNotifications();

  return (
    <div>
      <h3>Notifications ({unreadCount})</h3>
      
      {notifications.map(notification => (
        <div key={notification.id}>
          <h4>{notification.title}</h4>
          <p>{notification.message}</p>
          <button onClick={() => markAsRead(notification.id)}>
            Mark as read
          </button>
          <button onClick={() => removeNotification(notification.id)}>
            Remove
          </button>
        </div>
      ))}

      <button onClick={markAllAsRead}>Mark all as read</button>
      <button onClick={toggleSound}>
        {soundEnabled ? 'Disable' : 'Enable'} Sound
      </button>
    </div>
  );
}
```

### Custom WebSocket Events

```typescript
import { useRealTimeNotifications } from '../hooks';

function CustomComponent() {
  const { on, emit } = useRealTimeNotifications(token);

  useEffect(() => {
    // Listen for custom event
    const handler = (data) => {
      console.log('Custom event received:', data);
    };

    on('custom_event', handler);

    // Cleanup
    return () => off('custom_event', handler);
  }, [on]);

  const sendCustomEvent = () => {
    emit('custom_event', { message: 'Hello Server!' });
  };

  return <button onClick={sendCustomEvent}>Send Event</button>;
}
```

### Supported Real-Time Events

The notification service automatically handles these events:

- **`new_call`** - New call logged
- **`students_assigned`** - Students assigned to user
- **`user_status_changed`** - User status updated
- **`call_reminder`** - Call reminder notification
- **`system_alert`** - System-wide alerts
- **`notification`** - Generic notifications

### Backend Integration

**Server-side example (Node.js with Socket.IO):**

```javascript
const io = require('socket.io')(server, {
  cors: { origin: 'http://localhost:5173' }
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  // Verify JWT token
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return next(new Error('Authentication error'));
    socket.userId = decoded.userId;
    next();
  });
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);

  // Send notification to specific user
  io.to(socket.id).emit('notification', {
    title: 'Welcome!',
    message: 'You are now connected',
    type: 'info',
  });

  // Broadcast to all users
  io.emit('system_alert', {
    message: 'System maintenance in 1 hour',
    type: 'warning',
  });
});

// Send notification from API
app.post('/api/calls', async (req, res) => {
  const call = await createCall(req.body);
  
  // Notify all connected users
  io.emit('new_call', {
    userName: call.userName,
    studentName: call.studentName,
  });
  
  res.json(call);
});
```

### Desktop Notifications

Desktop notifications are automatically shown when:
1. Browser permission is granted
2. `desktopEnabled` is true in settings
3. New notification is received

To manually trigger permission request:

```typescript
if ('Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission();
}
```

### Sound Notifications

Place a notification sound file in `public/notification.mp3`.

Toggle sound in settings:

```typescript
const { soundEnabled, toggleSound } = useNotifications();
```

---

## Offline Detection

### Basic Usage

```typescript
import { useOnlineStatus } from '../hooks';

function MyComponent() {
  const { isOnline, wasOffline } = useOnlineStatus({
    showToast: true,
    onOnline: () => console.log('Back online!'),
    onOffline: () => console.log('Gone offline!'),
  });

  if (!isOnline) {
    return <div>You are offline. Please check your connection.</div>;
  }

  return <div>Online and ready!</div>;
}
```

### Retry on Reconnect

```typescript
import { useRetryOnOnline } from '../hooks';

function DataComponent() {
  const [data, setData] = useState([]);

  const fetchData = async () => {
    const result = await apiService.getData();
    setData(result);
  };

  // Auto-retry when back online
  useRetryOnOnline(fetchData);

  useEffect(() => {
    fetchData();
  }, []);

  return <div>{/* render data */}</div>;
}
```

### Offline Indicator Component

Already built-in! Import and use:

```typescript
import OfflineIndicator from '../components/ui/OfflineIndicator';

function App() {
  return (
    <>
      <YourApp />
      <OfflineIndicator />
    </>
  );
}
```

---

## Loading Skeletons

### Basic Skeleton

```typescript
import { Skeleton } from '../components/ui/Skeleton';

<Skeleton width="200px" height="20px" />
<Skeleton variant="circular" width="50px" height="50px" />
<Skeleton variant="text" />
```

### Table Skeleton

```typescript
import { TableSkeleton } from '../components/ui/Skeleton';

function UserList() {
  const { users, loading } = useUsers();

  if (loading) {
    return <TableSkeleton rows={5} columns={4} />;
  }

  return <Table data={users} />;
}
```

### Card Skeleton

```typescript
import { CardSkeleton } from '../components/ui/Skeleton';

if (loading) {
  return <CardSkeleton count={3} />;
}
```

### Stats Skeleton

```typescript
import { StatsSkeleton } from '../components/ui/Skeleton';

function Dashboard() {
  const { stats, loading } = useStats();

  if (loading) {
    return <StatsSkeleton count={4} />;
  }

  return <StatsCards data={stats} />;
}
```

### Form Skeleton

```typescript
import { FormSkeleton } from '../components/ui/Skeleton';

if (loading) {
  return <FormSkeleton fields={6} />;
}
```

### Available Skeleton Components

- `Skeleton` - Basic skeleton
- `TableSkeleton` - Table with rows and columns
- `CardSkeleton` - Card layouts
- `UserCardSkeleton` - User/profile cards
- `ChartSkeleton` - Chart placeholders
- `StatsSkeleton` - Dashboard stats
- `FormSkeleton` - Form fields

---

## Performance Utilities

### Debounce

Delay function execution until after wait time:

```typescript
import { debounce } from '../utils/performance';

const handleSearch = debounce((query: string) => {
  searchApi(query);
}, 500);

<input onChange={(e) => handleSearch(e.target.value)} />
```

### Throttle

Limit function execution to once per time period:

```typescript
import { throttle } from '../utils/performance';

const handleScroll = throttle(() => {
  // Handle scroll
  console.log('Scrolling...');
}, 200);

window.addEventListener('scroll', handleScroll);
```

### Debounce Async

Debounce async functions:

```typescript
import { debounceAsync } from '../utils/performance';

const debouncedSearch = debounceAsync(async (query: string) => {
  return await searchApi(query);
}, 500);

const results = await debouncedSearch('test');
```

### Retry with Backoff

Retry failed operations with exponential backoff:

```typescript
import { retryWithBackoff } from '../utils/performance';

const data = await retryWithBackoff(
  () => apiService.fetchData(),
  {
    maxAttempts: 3,
    initialDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
  }
);
```

### Memoize

Cache function results:

```typescript
import { memoize } from '../utils/performance';

const expensiveCalculation = memoize(
  (a: number, b: number) => {
    // Expensive operation
    return a * b * Math.random();
  },
  {
    maxAge: 60000, // Cache for 60 seconds
    maxSize: 100,  // Max 100 cached results
  }
);

const result = expensiveCalculation(5, 10); // Calculated
const cached = expensiveCalculation(5, 10); // From cache
```

### Run When Idle

Execute tasks when browser is idle:

```typescript
import { runWhenIdle } from '../utils/performance';

runWhenIdle(() => {
  // Low priority task
  analyticsService.track('page_view');
});
```

### Batch Calls

Batch multiple function calls:

```typescript
import { batch } from '../utils/performance';

const batchedUpdate = batch((id: number) => {
  updateItem(id);
}, 100);

// These will be batched and executed together after 100ms
batchedUpdate(1);
batchedUpdate(2);
batchedUpdate(3);
```

---

## Integration Examples

### Complete App Setup

```typescript
// src/App.tsx
import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppProviders from './components/AppProviders';
import { useAuth, useRealTimeNotifications } from './hooks';
import Routes from './Routes';

export function App() {
  const { isAuthenticated, getCurrentUser } = useAuth();
  const token = isAuthenticated ? apiClient.getToken() : null;
  
  // Initialize real-time notifications
  const { isConnected } = useRealTimeNotifications(token);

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

### User Management with All Features

```typescript
import { useEffect, useState } from 'react';
import { useUsers, useNotifications, useOnlineStatus } from '../hooks';
import { TableSkeleton } from '../components/ui/Skeleton';
import showToast from '../lib/toast';
import { debounce } from '../utils/performance';

function UserManagement() {
  const { isOnline } = useOnlineStatus();
  const { addNotification } = useNotifications();
  const { getUsers, users, usersLoading, createUser, updateUser, deleteUser } = useUsers();
  const [search, setSearch] = useState('');

  // Debounced search
  const debouncedSearch = debounce((query: string) => {
    getUsers({ search: query });
  }, 500);

  useEffect(() => {
    getUsers();
  }, []);

  const handleCreate = async (data) => {
    if (!isOnline) {
      showToast.error('You are offline. Cannot create user.');
      return;
    }

    const result = await showToast.promise(
      createUser(data),
      {
        loading: 'Creating user...',
        success: 'User created successfully!',
        error: 'Failed to create user',
      }
    );

    if (result) {
      addNotification({
        title: 'User Created',
        message: `${data.name} has been added to the system`,
        type: 'success',
      });
      getUsers();
    }
  };

  if (usersLoading) {
    return <TableSkeleton rows={5} columns={4} />;
  }

  return (
    <div>
      <input
        type="text"
        placeholder="Search users..."
        onChange={(e) => {
          setSearch(e.target.value);
          debouncedSearch(e.target.value);
        }}
      />
      
      {!isOnline && (
        <div className="bg-yellow-100 p-4 rounded">
          You are offline. Data may be stale.
        </div>
      )}

      <UserTable data={users} onUpdate={handleUpdate} onDelete={handleDelete} />
    </div>
  );
}
```

### Dashboard with Real-Time Updates

```typescript
import { useEffect } from 'react';
import { useCalls, useRealTimeNotifications } from '../hooks';
import { StatsSkeleton } from '../components/ui/Skeleton';

function Dashboard() {
  const { getCallStats, stats, statsLoading } = useCalls();
  const { on } = useRealTimeNotifications(token);

  useEffect(() => {
    getCallStats();

    // Listen for real-time updates
    const handler = () => {
      getCallStats(); // Refresh stats
    };

    on('new_call', handler);
    on('students_assigned', handler);

    return () => {
      off('new_call', handler);
      off('students_assigned', handler);
    };
  }, []);

  if (statsLoading) {
    return <StatsSkeleton count={4} />;
  }

  return <DashboardStats data={stats} />;
}
```

---

## Best Practices

### 1. Toast Notifications

✅ **DO:**
- Use appropriate types (success, error, warning, info)
- Keep messages concise and clear
- Use promise toasts for async operations
- Dismiss loading toasts after completion

❌ **DON'T:**
- Show too many toasts at once
- Use generic error messages
- Forget to dismiss loading toasts

### 2. Real-Time Notifications

✅ **DO:**
- Initialize WebSocket after authentication
- Clean up event listeners on unmount
- Handle connection/disconnection gracefully
- Limit notification frequency

❌ **DON'T:**
- Connect without authentication
- Leave event listeners attached
- Spam notifications

### 3. Offline Detection

✅ **DO:**
- Show clear offline indicators
- Queue operations when offline
- Retry automatically when back online
- Inform users about limitations

❌ **DON'T:**
- Hide offline status
- Let operations fail silently
- Assume network is always available

### 4. Performance

✅ **DO:**
- Debounce search inputs
- Throttle scroll handlers
- Memoize expensive calculations
- Use skeletons for better UX

❌ **DON'T:**
- Make API calls on every keystroke
- Run expensive operations on main thread
- Block user interface

---

## Troubleshooting

### Toast not showing

- Ensure `<Toaster />` is in your app
- Check console for errors
- Verify import path

### WebSocket not connecting

- Check `VITE_WS_URL` in `.env`
- Verify backend is running
- Check CORS settings
- Ensure token is valid

### Desktop notifications not working

- Check browser permission
- Verify `desktopEnabled` is true
- Ensure HTTPS in production

### Skeletons not animated

- Check if Tailwind CSS is configured
- Verify animation classes are available
- Check browser console for errors

---

## Additional Resources

- [React Hot Toast Docs](https://react-hot-toast.com/)
- [Socket.IO Client Docs](https://socket.io/docs/v4/client-api/)
- [Zustand Docs](https://docs.pmnd.rs/zustand)
- [Web Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API)

---

**Version:** 1.0.0  
**Last Updated:** September 30, 2025
