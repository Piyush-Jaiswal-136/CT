# Integration Guide - Advanced Features

Quick guide to integrate toast notifications, real-time updates, and other advanced features.

## Quick Start (5 Minutes)

### Step 1: Install Dependencies

```bash
npm install react-hot-toast socket.io-client zustand
```

### Step 2: Update Environment Variables

Add to `.env`:

```env
# WebSocket Configuration
VITE_WS_URL=http://localhost:8000
VITE_WS_PATH=/socket.io

# Notification Configuration
VITE_ENABLE_SOUND_NOTIFICATIONS=true
VITE_ENABLE_DESKTOP_NOTIFICATIONS=true
```

### Step 3: Wrap App with Providers

Update `src/index.tsx` or `src/App.tsx`:

```typescript
import { App } from './App';
import AppProviders from './components/AppProviders';

render(
  <AppProviders>
    <App />
  </AppProviders>,
  document.getElementById('root')
);
```

### Step 4: Initialize Real-Time Notifications

In your main `App.tsx`:

```typescript
import { useEffect } from 'react';
import { useRealTimeNotifications } from './hooks';
import apiClient from './lib/api-client';

function App() {
  const token = apiClient.getToken();
  
  // Initialize WebSocket
  useRealTimeNotifications(token);

  return <YourAppContent />;
}
```

### Step 5: Use Toast Notifications

Replace alerts with toast:

```typescript
import showToast from './lib/toast';

// Before
alert('User created successfully');

// After
showToast.success('User created successfully!');

// For API calls
await showToast.promise(
  createUser(data),
  {
    loading: 'Creating user...',
    success: 'User created!',
    error: 'Failed to create user',
  }
);
```

## Feature Integration Examples

### 1. Add Toast to API Hooks

Update `src/hooks/useApi.ts`:

```typescript
import { useCallback } from 'react';
import showToast from '../lib/toast';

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
      
      // Show toast instead of alert
      if (options.showErrorAlert !== false) {
        showToast.error(getErrorMessage(apiError));
      }
      
      options.onError?.(apiError);
      return undefined;
    } finally {
      setLoading(false);
    }
  },
  [apiFunction, options]
);
```

### 2. Add Loading Skeletons

Update component with skeleton:

```typescript
import { TableSkeleton } from './components/ui/Skeleton';

function UserList() {
  const { getUsers, users, usersLoading } = useUsers();

  useEffect(() => {
    getUsers();
  }, []);

  if (usersLoading) {
    return <TableSkeleton rows={5} columns={4} />;
  }

  return <Table data={users} />;
}
```

### 3. Add Notification Center

Update `src/components/layout/Navbar.tsx`:

```typescript
import { useNotifications } from '../../hooks';
import { BellIcon } from 'lucide-react';

function Navbar() {
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header>
      {/* ... other navbar items ... */}
      
      <div className="relative">
        <button onClick={() => setShowNotifications(!showNotifications)}>
          <BellIcon size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`p-4 border-b ${!notification.read ? 'bg-blue-50' : ''}`}
                onClick={() => markAsRead(notification.id)}
              >
                <h4 className="font-medium">{notification.title}</h4>
                <p className="text-sm text-gray-600">{notification.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(notification.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
```

### 4. Add Debounced Search

Update search component:

```typescript
import { debounce } from '../utils/performance';

function SearchBar() {
  const { getStudents } = useStudents();

  const debouncedSearch = debounce((query: string) => {
    getStudents({ search: query });
  }, 500);

  return (
    <input
      type="text"
      placeholder="Search students..."
      onChange={(e) => debouncedSearch(e.target.value)}
    />
  );
}
```

### 5. Add Offline Detection

Update data fetching component:

```typescript
import { useOnlineStatus } from '../hooks';

function DataComponent() {
  const { isOnline } = useOnlineStatus();
  const { getData, data } = useData();

  const handleSubmit = async () => {
    if (!isOnline) {
      showToast.error('You are offline. Please check your connection.');
      return;
    }

    await getData();
  };

  return (
    <div>
      {!isOnline && (
        <div className="bg-yellow-100 p-4 rounded mb-4">
          ⚠️ You are offline. Some features may not work.
        </div>
      )}
      {/* ... rest of component ... */}
    </div>
  );
}
```

## Backend Setup (Node.js)

### Install Socket.IO

```bash
npm install socket.io
```

### Setup WebSocket Server

```javascript
// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
  path: '/socket.io',
});

// Authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    return next(new Error('Authentication error'));
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return next(new Error('Authentication error'));
    }
    
    socket.userId = decoded.userId;
    socket.userName = decoded.name;
    next();
  });
});

// Connection handler
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userName} (${socket.userId})`);

  // Join user-specific room
  socket.join(`user_${socket.userId}`);

  // Send welcome notification
  socket.emit('notification', {
    title: 'Connected',
    message: 'You are now connected to real-time updates',
    type: 'info',
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userName}`);
  });
});

// Emit notifications from API routes
app.post('/api/calls', async (req, res) => {
  const call = await createCall(req.body);

  // Notify all connected users
  io.emit('new_call', {
    userName: call.userName,
    studentName: call.studentName,
    status: call.status,
  });

  // Notify specific user
  io.to(`user_${call.userId}`).emit('notification', {
    title: 'Call Logged',
    message: `Your call with ${call.studentName} has been logged`,
    type: 'success',
  });

  res.json(call);
});

server.listen(8000, () => {
  console.log('Server running on port 8000');
});
```

### Notification Events

Emit these events from your backend:

```javascript
// New call logged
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

// Call reminder
io.to(`user_${userId}`).emit('call_reminder', {
  studentName: 'Jane Smith',
  dueDate: '2023-06-20',
});

// System alert (to all users)
io.emit('system_alert', {
  message: 'System maintenance scheduled for tonight',
  type: 'warning',
});

// Custom notification
io.to(`user_${userId}`).emit('notification', {
  title: 'Custom Title',
  message: 'Custom message',
  type: 'info', // 'info' | 'success' | 'warning' | 'error'
  showToast: true,
});
```

## Testing

### Test Toast Notifications

```typescript
import showToast from './lib/toast';

// Test all toast types
showToast.success('Success message');
showToast.error('Error message');
showToast.warning('Warning message');
showToast.info('Info message');

// Test loading toast
const id = showToast.loading('Loading...');
setTimeout(() => showToast.dismiss(id), 2000);
```

### Test Real-Time Notifications

```typescript
import { useNotifications } from './hooks';

function TestComponent() {
  const { sendTestNotification } = useNotifications();

  return (
    <button onClick={sendTestNotification}>
      Send Test Notification
    </button>
  );
}
```

### Test Offline Detection

1. Open DevTools → Network tab
2. Change to "Offline" mode
3. Component should show offline indicator
4. Change back to "Online"
5. Should show "Back online" toast

## Common Issues

### Toasts not appearing
- Check if `<Toaster />` is rendered in App
- Verify import path
- Check z-index conflicts

### WebSocket not connecting
- Verify `VITE_WS_URL` in `.env`
- Check backend is running
- Verify CORS settings
- Check authentication token

### Desktop notifications not working
- Request permission: `Notification.requestPermission()`
- Ensure HTTPS in production
- Check browser settings

### Skeletons not animating
- Verify Tailwind CSS is configured
- Check if animations are enabled in tailwind.config.js

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure environment variables
3. ✅ Add AppProviders to app
4. ✅ Initialize real-time notifications
5. ✅ Replace alerts with toasts
6. ✅ Add loading skeletons
7. ✅ Implement debounced search
8. ✅ Setup backend WebSocket
9. ✅ Test all features

## Documentation

- [Advanced Features Guide](ADVANCED_FEATURES.md) - Complete documentation
- [API Implementation Guide](API_IMPLEMENTATION_GUIDE.md) - API setup
- [Quick Start Guide](QUICK_START.md) - Get started quickly

---

**Need Help?** Check the comprehensive [Advanced Features Guide](ADVANCED_FEATURES.md)
