# Shared Role System Implementation Guide

## Overview

This document describes the implementation of a shared role system that ensures consistency between the backend and frontend applications. The system provides centralized role definitions, permissions, and validation utilities.

## Architecture

### Backend Implementation

#### 1. Shared Role Definitions (`src/config/shared-roles.js`)

```javascript
// Role constants
export const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  SUPERADMIN: 'superadmin',
  EMPLOYEE: 'employee'
};

// Role hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY = {
  [ROLES.USER]: 1,
  [ROLES.EMPLOYEE]: 2,
  [ROLES.ADMIN]: 3,
  [ROLES.SUPERADMIN]: 4
};

// Role permissions mapping
export const ROLE_PERMISSIONS = {
  [ROLES.USER]: [
    'viewOwnProfile',
    'updateOwnProfile',
    'viewOwnCalls',
    'createCall',
    'updateOwnCall'
  ],
  // ... other roles
};
```

#### 2. Updated Role Configuration (`src/config/roles.js`)

The existing `roles.js` file has been updated to use the shared definitions while maintaining backward compatibility:

```javascript
import { 
  ROLES, 
  ROLE_PERMISSIONS, 
  AVAILABLE_ROLES, 
  getRolePermissions as getSharedRolePermissions,
  roleRights as sharedRoleRights
} from './shared-roles.js';

// Legacy role mapping for backward compatibility
const legacyRoleMapping = {
  'user': ROLES.USER,
  'admin': ROLES.ADMIN,
  'superadmin': ROLES.SUPERADMIN,
  'employee': ROLES.EMPLOYEE
};
```

#### 3. Role Authentication Middleware (`src/middlewares/roleAuth.js`)

New middleware functions for role-based access control:

- `requirePermission(permission)` - Check if user has specific permission
- `requireRoleAccess(targetRoleParam)` - Check if user can manage target role
- `requireAdmin()` - Require admin or higher access
- `requireSuperAdmin()` - Require super admin access
- `validateRole()` - Validate role in request body

#### 4. Updated User Model (`src/models/user.model.js`)

The user model now uses shared role constants:

```javascript
role: {
  type: String,
  default: ROLES.USER,
  validate: {
    validator: function (value) {
      return roles.includes(value);
    },
    message: `Role must be one of: ${roles.join(', ')}`
  }
}
```

### Frontend Implementation

#### 1. Shared Role Types (`src/types/roles.ts`)

TypeScript definitions that match the backend:

```typescript
export const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  SUPERADMIN: 'superadmin',
  EMPLOYEE: 'employee'
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

export const ROLE_PERMISSIONS = {
  [ROLES.USER]: [
    'viewOwnProfile',
    'updateOwnProfile',
    // ... other permissions
  ],
  // ... other roles
};
```

#### 2. Role Utility Functions (`src/utils/roleUtils.ts`)

Helper functions for role management:

```typescript
export const checkPermission = (userRole: Role, permission: Permission): boolean => {
  return hasPermission(userRole, permission);
};

export const canManageUser = (userRole: Role, targetRole: Role): boolean => {
  return canAccessRole(userRole, targetRole);
};

export const getRoleDisplayName = (role: Role): string => {
  const roleOption = ROLE_OPTIONS.find(option => option.value === role);
  return roleOption?.label || role;
};
```

#### 3. Updated API Types (`src/types/api.types.ts`)

All user-related interfaces now use the shared `Role` type:

```typescript
export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role; // Uses shared Role type
  // ... other fields
}
```

#### 4. Updated Components

Components like `UserManagement.tsx` now use shared role definitions:

```typescript
import { Role, ROLE_OPTIONS, ROLE_FILTER_OPTIONS } from '../types/roles';
import { getRoleDisplayName, getRoleColor, canManageUser } from '../utils/roleUtils';

// Role select options
{ROLE_OPTIONS.map(option => (
  <SelectItem key={option.value} value={option.value}>
    {option.label}
  </SelectItem>
))}
```

## Role Hierarchy and Permissions

### Role Levels (from lowest to highest)

1. **User** - Basic user with limited permissions
2. **Employee** - Employee with access to assigned students and calls
3. **Admin** - Administrator with user management and reporting capabilities
4. **Super Admin** - Super administrator with full system access

### Permission System

Each role has specific permissions:

- **User**: Can view/update own profile, make calls, view own calls
- **Employee**: User permissions + view/update assigned students
- **Admin**: Employee permissions + user management, reports, system settings
- **Super Admin**: Admin permissions + user deletion, bulk operations, system administration

## Usage Examples

### Backend Usage

```javascript
// In route handlers
app.get('/admin/users', requirePermission('manageUsers'), getUsers);
app.post('/users', requireAdmin(), validateRole(), createUser);

// In controllers
const userRole = req.user.role;
if (hasPermission(userRole, 'manageUsers')) {
  // Allow user management
}
```

### Frontend Usage

```typescript
// In components
const canManage = canManageUser(currentUser.role, targetUser.role);
const hasPermission = checkPermission(user.role, 'viewReports');

// Role display
<Badge className={getRoleColor(user.role)}>
  {getRoleDisplayName(user.role)}
</Badge>
```

## Benefits

1. **Consistency**: Same role definitions across backend and frontend
2. **Type Safety**: TypeScript types prevent role-related errors
3. **Maintainability**: Single source of truth for role definitions
4. **Scalability**: Easy to add new roles and permissions
5. **Security**: Centralized permission checking
6. **User Experience**: Consistent role display and validation

## Migration Guide

### For Existing Code

1. **Backend**: Update imports to use shared role constants
2. **Frontend**: Replace hardcoded role strings with shared types
3. **Components**: Use role utility functions for display and validation

### Backward Compatibility

The system maintains backward compatibility through:
- Legacy role mapping in `roles.js`
- Gradual migration of existing code
- Fallback to default permissions for unknown roles

## Best Practices

1. **Always use shared constants** instead of hardcoded strings
2. **Validate roles** on both client and server side
3. **Use permission-based access control** rather than role-based
4. **Test role changes** across both applications
5. **Document new roles and permissions** when adding them

## Future Enhancements

1. **Dynamic Role Management**: Admin interface for managing roles
2. **Custom Permissions**: User-specific permission overrides
3. **Role Templates**: Predefined role templates for common use cases
4. **Audit Logging**: Track role and permission changes
5. **Role Inheritance**: Hierarchical role relationships
