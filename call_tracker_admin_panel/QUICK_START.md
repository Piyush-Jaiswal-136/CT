# Quick Start Guide - API Integration

This guide will help you quickly integrate the API into your existing components.

## Step 1: Install Dependencies

```bash
npm install axios
# or
yarn add axios
```

## Step 2: Set Up Environment Variables

Create `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000
VITE_APP_ENV=development
VITE_TOKEN_KEY=call_tracker_token
VITE_REFRESH_TOKEN_KEY=call_tracker_refresh_token
```

## Step 3: Update Your Components

### Example 1: Login Page

Replace the existing login logic in `src/pages/Login.tsx`:

```typescript
import { useAuth } from '../hooks';

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login({ email, password });
    if (result) {
      onLogin(); // Call parent callback
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error.message}</div>}
      {/* ... rest of form */}
      <Button type="submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  );
}
```

### Example 2: User Management

Update `src/pages/UserManagement.tsx`:

```typescript
import { useEffect } from 'react';
import { useUsers } from '../hooks';

function UserManagement() {
  const {
    getUsers,
    users,
    usersLoading,
    createUser,
    updateUser,
    deleteUser
  } = useUsers();

  useEffect(() => {
    // Replace mock data with real API call
    getUsers();
  }, []);

  const handleAddUser = async (data) => {
    await createUser(data);
    getUsers(); // Refresh list
    setIsDrawerOpen(false);
  };

  const handleEditUser = async (id, data) => {
    await updateUser(id, data);
    getUsers(); // Refresh list
  };

  const handleDeleteUser = async (id) => {
    await deleteUser(id);
    getUsers(); // Refresh list
  };

  // Replace `users` from mockData with `users?.data || []`
  return (
    <Card>
      {usersLoading ? (
        <div>Loading...</div>
      ) : (
        <Table columns={columns} data={users?.data || []} />
      )}
    </Card>
  );
}
```

### Example 3: Student Management

Update `src/pages/StudentManagement.tsx`:

```typescript
import { useEffect } from 'react';
import { useStudents } from '../hooks';

function StudentManagement() {
  const {
    getStudents,
    students,
    studentsLoading,
    createStudent,
    updateStudent,
    deleteStudent,
    importStudents,
    importLoading
  } = useStudents();

  const [filters, setFilters] = useState({ search: '' });

  useEffect(() => {
    getStudents(filters);
  }, [filters]);

  const handleImport = async (file: File) => {
    const result = await importStudents(file);
    if (result) {
      alert(`Imported ${result.imported} students`);
      getStudents(); // Refresh list
    }
  };

  return (
    <div>
      {/* ... filters and actions */}
      <Table
        columns={columns}
        data={students?.data || []}
        loading={studentsLoading}
      />
    </div>
  );
}
```

### Example 4: Call Tracking

Update `src/pages/CallTracking.tsx`:

```typescript
import { useEffect } from 'react';
import { useCalls } from '../hooks';

function CallTracking() {
  const {
    getCalls,
    calls,
    callsLoading,
    getCallStats,
    stats,
    addCallNote
  } = useCalls();

  const [filters, setFilters] = useState({});

  useEffect(() => {
    getCalls(filters);
    getCallStats();
  }, [filters]);

  const handleAddNote = async (id: number, note: string) => {
    await addCallNote(id, note);
    getCalls(filters); // Refresh
  };

  return (
    <div>
      <Table
        columns={columns}
        data={calls?.data || []}
        loading={callsLoading}
      />
    </div>
  );
}
```

### Example 5: Dashboard

Update `src/pages/Dashboard.tsx`:

```typescript
import { useEffect } from 'react';
import { useCalls } from '../hooks';

function Dashboard() {
  const { getCallStats, stats, statsLoading } = useCalls();

  useEffect(() => {
    getCallStats({
      start_date: getStartDate(),
      end_date: getEndDate()
    });
  }, []);

  if (statsLoading) return <div>Loading...</div>;

  return (
    <div>
      {/* Use stats data instead of mockData */}
      <StatsCard data={stats} />
    </div>
  );
}
```

## Step 4: Remove Mock Data

Once API is integrated, you can remove or keep mock data as fallback:

```typescript
// Option 1: Remove completely
// import { users } from '../utils/mockData'; // Remove this

// Option 2: Use as fallback
const displayUsers = users?.data || mockUsers;
```

## Step 5: Test Your Integration

1. Start your backend API server
2. Start the frontend: `npm run dev`
3. Open browser console to check for errors
4. Test each feature:
   - Login/Logout
   - CRUD operations
   - File uploads
   - Exports

## Common Integration Points

### Replace Mock Data Imports

**Before:**
```typescript
import { users, students, calls } from '../utils/mockData';
```

**After:**
```typescript
import { useUsers, useStudents, useCalls } from '../hooks';

// In component:
const { users } = useUsers();
const { students } = useStudents();
const { calls } = useCalls();
```

### Replace Alert/Console with Proper Error Handling

**Before:**
```typescript
try {
  // some operation
} catch (error) {
  alert('Error occurred');
}
```

**After:**
```typescript
import { getErrorMessage } from '../utils/error-handler';

try {
  // some operation
} catch (error) {
  const message = getErrorMessage(error);
  showNotification(message, 'error');
}
```

## Tips

1. **Start Small**: Integrate one page at a time
2. **Test Thoroughly**: Test each feature before moving to next
3. **Handle Errors**: Always show user-friendly error messages
4. **Loading States**: Show loading indicators for better UX
5. **Keep Mock Data**: Keep mock data temporarily as fallback during development

## Troubleshooting

**API calls not working:**
- Check if `.env` file is created
- Verify `VITE_API_BASE_URL` is correct
- Ensure backend is running
- Check browser console for errors

**CORS errors:**
- Configure CORS on backend to allow your frontend origin

**401 Errors:**
- Check if you're logged in
- Verify token is being stored correctly
- Check backend authentication middleware

## Next Steps

1. Read full documentation: `API_IMPLEMENTATION_GUIDE.md`
2. Customize error handling
3. Add loading skeletons
4. Implement toast notifications
5. Add request caching if needed

For detailed documentation, see `API_IMPLEMENTATION_GUIDE.md`
