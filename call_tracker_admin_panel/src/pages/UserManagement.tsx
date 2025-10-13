import React, { useState, useEffect } from 'react';
import { PlusIcon, EditIcon, TrashIcon, UserIcon, MailIcon, ShieldIcon, CheckCircleIcon, XCircleIcon, SearchIcon, FilterIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Drawer from '../components/ui/Drawer';
import FormField from '../components/ui/FormField';
import FormInput from '../components/ui/FormInput';
import Pagination from '../components/ui/Pagination';
import { TableSkeleton } from '../components/ui/Skeleton';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select';
import { useUsers } from '../hooks/useUsers';
import { User, CreateUserRequest, UpdateUserRequest, UserFilters } from '../types/api.types';
import { Role, ROLE_OPTIONS, ROLE_FILTER_OPTIONS } from '../types/roles';
import { getRoleDisplayName } from '../utils/roleUtils';
import { debounce } from '../utils/performance';
const UserManagement: React.FC = () => {
  // API hooks
  const {
    users,
    pagination,
    usersLoading,
    createLoading,
    updateLoading,
    deleteLoading,
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
    searchUsers,
  } = useUsers();

  // Local state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    role: 'all',
    isActive: 'all',
    sortBy: 'createdAt:desc',
  });
  const [formErrors, setFormErrors] = useState<{
    [key: string]: string;
  }>({});
  const [formData, setFormData] = useState<CreateUserRequest & { confirmPassword?: string }>({
    name: '',
    email: '',
    password: '',
    role: 'user' as Role,
    phoneNumber: '',
    isActive: true,
    confirmPassword: '',
  });
  // Table columns
  const columns = [
    {
      key: 'id',
      header: 'ID',
      width: 'w-1/12',
      render: (value: number) => <span className="text-sm text-gray-600">#{value}</span>
    },
    {
      key: 'name',
      header: 'Name',
      width: 'w-3/12',
      render: (value: string, item: User) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <UserIcon size={16} className="text-blue-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{item.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Role',
      width: 'w-2/12',
      render: (value: string) => {
        const role = value as Role;
        const variant = role === 'admin' ? 'primary' : role === 'superadmin' ? 'danger' : 'gray';
        return (
          <Badge variant={variant}>
            {getRoleDisplayName(role)}
          </Badge>
        );
      }
    },
    {
      key: 'isActive',
      header: 'Status',
      width: 'w-2/12',
      render: (value: boolean) => (
        <Badge variant={value ? 'success' : 'danger'}>
          {value ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
    {
      key: 'createdAt',
      header: 'Created',
      width: 'w-2/12',
      render: (value: string) => (
        <span className="text-sm text-gray-600">
          {new Date(value).toLocaleDateString()}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      width: 'w-2/12',
      render: (_: any, item: User) => (
        <div className="flex space-x-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEditUser(item);
            }}
            className="p-1.5 rounded-full text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
            title="Edit User"
          >
            <EditIcon size={16} />
          </button>
          <button
            onClick={async (e) => {
              e.stopPropagation();
              console.log('Toggle status clicked for user:', item);
              await handleToggleStatus(item);
            }}
            className={`p-1.5 rounded-full transition-colors ${item.isActive
              ? 'text-orange-600 hover:text-orange-800 hover:bg-orange-50'
              : 'text-green-600 hover:text-green-800 hover:bg-green-50'
              }`}
            title={item.isActive ? 'Deactivate User' : 'Activate User'}
          >
            {item.isActive ? <XCircleIcon size={16} /> : <CheckCircleIcon size={16} />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              console.log('Delete confirmation clicked for user:', item);
              handleDeleteConfirmation(item);
            }}
            className="p-1.5 rounded-full text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors"
            title="Delete User"
          >
            <TrashIcon size={16} />
          </button>
        </div>
      )
    }
  ];
  // Initialize data
  useEffect(() => {
    getUsers();
  }, []);

  // Helper function to convert filters to API format
  const convertFiltersToApi = (localFilters: typeof filters): UserFilters => {
    return {
      ...localFilters,
      role: localFilters.role === 'all' ? undefined : (localFilters.role as 'user' | 'admin' | 'superadmin' | undefined),
      isActive: localFilters.isActive === 'all' ? undefined : localFilters.isActive === 'true' ? true : localFilters.isActive === 'false' ? false : undefined,
    };
  };

  // Debounced search
  const debouncedSearch = debounce((query: string) => {
    const apiFilters = convertFiltersToApi(filters);

    if (query.trim()) {
      searchUsers({ query, ...apiFilters });
    } else {
      getUsers(apiFilters);
    }
  }, 500);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    debouncedSearch(query);
  };

  // Handle filter change
  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    const apiFilters = convertFiltersToApi(newFilters);
    getUsers(apiFilters);
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    const apiFilters = convertFiltersToApi(filters);
    getUsers({ ...apiFilters, page });
  };

  const handlePerPageChange = (perPage: number) => {
    const apiFilters = convertFiltersToApi(filters);
    getUsers({ ...apiFilters, per_page: perPage, page: 1 });
  };

  const handleAddUser = () => {
    setCurrentUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      phoneNumber: '',
      isActive: true,
      confirmPassword: '',
    });
    setFormErrors({});
    setIsDrawerOpen(true);
  };

  const handleEditUser = (user: User) => {
    setCurrentUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'user',
      phoneNumber: user.phoneNumber || '',
      isActive: user.isActive,
      password: '',
      confirmPassword: '',
    });
    setFormErrors({});
    setIsDrawerOpen(true);
  };

  const handleToggleStatus = async (user: User) => {
    const userId = user._id || user.id;
    if (userId) {
      try {
        if (user.isActive) {
          await deactivateUser(userId);
        } else {
          await activateUser(userId);
        }
      } catch (error) {
        console.error('Error toggling user status:', error);
      }
    }
  };

  const handleDeleteConfirmation = (user: User) => {
    setUserToDelete(user);
    setIsConfirmDialogOpen(true);
  };

  const handleDeleteUser = async () => {
    if (userToDelete) {
      const userId = userToDelete._id || userToDelete.id;
      if (userId) {
        try {
          await deleteUser(userId);
          setIsConfirmDialogOpen(false);
          setUserToDelete(null);
        } catch (error) {
          console.error('Error deleting user:', error);
        }
      }
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });

    // Clear error when field is edited
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }

    if (!formData.role) {
      errors.role = 'Role is required';
    }

    if (!currentUser) {
      if (!formData.password) {
        errors.password = 'Password is required';
      } else if (formData.password.length < 8) {
        errors.password = 'Password must be at least 8 characters';
      }

      if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== FORM SUBMISSION STARTED ===');
    console.log('Form submitted, currentUser:', currentUser);
    console.log('Form data:', formData);

    const errors = validateForm();
    console.log('Validation errors:', errors);

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      if (currentUser) {
        // Update user
        console.log('=== UPDATING USER ===');
        console.log('User ID:', currentUser.id);
        const updateData: UpdateUserRequest = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          phoneNumber: formData.phoneNumber,
          isActive: formData.isActive,
        };
        console.log('Update data:', updateData);
        const userId = currentUser._id || currentUser.id;
        if (userId) {
          console.log('Calling updateUser with:', { id: userId, data: updateData });
          await updateUser({ id: userId, data: updateData });
          console.log('Update user call completed');
          // Only close drawer after successful update
          setIsDrawerOpen(false);
        } else {
          console.error('No user ID found!', currentUser);
        }
      } else {
        // Create user
        console.log('Creating user...');
        const createData: CreateUserRequest = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          phoneNumber: formData.phoneNumber,
          isActive: formData.isActive,
        };
        console.log('Create data:', createData);
        await createUser(createData);
        console.log('User created successfully');
        // Only close drawer after successful creation
        setIsDrawerOpen(false);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            User Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage system users and their roles
          </p>
        </div>
        <Button
          variant="primary"
          onClick={handleAddUser}
          icon={<PlusIcon size={16} />}
          disabled={createLoading}
        >
          {createLoading ? 'Adding...' : 'Add New User'}
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <div className="p-3">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <FilterIcon size={20} className="mr-2 text-blue-600" />
                  Search & Filters
                </h3>
                <p className="text-sm text-gray-600 mt-1">Find users by name, email, role, or status</p>
              </div>
            </div>

            {/* Search and Filters Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Search - Takes up more space */}
              <div className="lg:col-span-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Users
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400"
                  />
                </div>
              </div>

              {/* Role Filter */}
              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <Select value={filters.role} onValueChange={(value: string) => handleFilterChange('role', value)}>
                  <SelectTrigger className="w-full">
                    <div className="flex items-center">
                      <ShieldIcon size={18} className="text-gray-400 mr-2" />
                      <SelectValue placeholder="All Roles" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_FILTER_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filter */}
              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <Select value={filters.isActive} onValueChange={(value: string) => handleFilterChange('isActive', value)}>
                  <SelectTrigger className="w-full">
                    <div className="flex items-center">
                      <CheckCircleIcon size={18} className="text-gray-400 mr-2" />
                      <SelectValue placeholder="All Status" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filters Display */}
            {(filters.role !== 'all' || filters.isActive !== 'all' || searchQuery) && (
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-700">Active Filters:</span>
                    <div className="flex flex-wrap gap-2">
                      {searchQuery && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <SearchIcon size={12} className="mr-1" />
                          Search: "{searchQuery}"
                        </span>
                      )}
                      {filters.role !== 'all' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          <ShieldIcon size={12} className="mr-1" />
                          Role: {filters.role.charAt(0).toUpperCase() + filters.role.slice(1)}
                        </span>
                      )}
                      {filters.isActive !== 'all' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircleIcon size={12} className="mr-1" />
                          Status: {filters.isActive === 'true' ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilters({ role: 'all', isActive: 'all', sortBy: 'createdAt:desc' });
                      getUsers();
                    }}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:text-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <XCircleIcon size={14} className="mr-1" />
                    Clear all
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        {usersLoading ? (
          <div className="p-6">
            <TableSkeleton rows={5} columns={6} />
          </div>
        ) : (
          <>
            <Table columns={columns} data={users} />
            {pagination.total_pages > 1 && (
              <div className="p-6 border-t border-gray-200">
                <Pagination
                  currentPage={pagination.current_page}
                  totalPages={pagination.total_pages}
                  totalItems={pagination.total_items}
                  perPage={pagination.per_page}
                  onPageChange={handlePageChange}
                  onPerPageChange={handlePerPageChange}
                />
              </div>
            )}
          </>
        )}
      </Card>
      {/* User Form in Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={currentUser ? 'Edit User' : 'Add New User'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <UserIcon className="h-5 w-5 text-blue-500" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  {currentUser ? 'Edit User Information' : 'Create New User'}
                </h3>
                <div className="mt-1 text-sm text-blue-700">
                  {currentUser ? 'Update the information for this user account.' : 'Fill in the information to create a new user account.'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Full Name" htmlFor="name" required error={formErrors.name}>
              <FormInput
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={createLoading || updateLoading}
                icon={UserIcon}
                error={formErrors.name}
              />
            </FormField>

            <FormField label="Email Address" htmlFor="email" required error={formErrors.email}>
              <FormInput
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={createLoading || updateLoading}
                icon={MailIcon}
                error={formErrors.email}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Role" htmlFor="role" required error={formErrors.role}>
              <Select
                value={formData.role}
                onValueChange={(value: string) => handleInputChange({ target: { name: 'role', value } } as any)}
                disabled={createLoading || updateLoading}
              >
                <SelectTrigger className="w-full">
                  <div className="flex items-center">
                    <ShieldIcon size={16} className="text-gray-400 mr-2" />
                    <SelectValue placeholder="Select a role" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Phone Number" htmlFor="phoneNumber" error={formErrors.phoneNumber}>
              <FormInput
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                disabled={createLoading || updateLoading}
                error={formErrors.phoneNumber}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Status" htmlFor="isActive">
              <div className="flex items-center space-x-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    disabled={createLoading || updateLoading}
                    className="form-checkbox h-4 w-4 text-blue-600"
                  />
                  <span className="ml-2 text-sm text-gray-700">Active</span>
                </label>
              </div>
            </FormField>
          </div>

          {!currentUser && (
            <div className="pt-3 border-t border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Security Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Password" htmlFor="password" required error={formErrors.password}>
                  <FormInput
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    disabled={createLoading || updateLoading}
                    error={formErrors.password}
                  />
                </FormField>
                <FormField label="Confirm Password" htmlFor="confirmPassword" required error={formErrors.confirmPassword}>
                  <FormInput
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    disabled={createLoading || updateLoading}
                    error={formErrors.confirmPassword}
                  />
                </FormField>
              </div>
            </div>
          )}

          {/* Form Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDrawerOpen(false)}
              disabled={createLoading || updateLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={createLoading || updateLoading}
            >
              {createLoading || updateLoading
                ? (currentUser ? 'Updating...' : 'Creating...')
                : (currentUser ? 'Save Changes' : 'Create User')
              }
            </Button>
          </div>
        </form>
      </Drawer>
      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isConfirmDialogOpen}
        onClose={() => setIsConfirmDialogOpen(false)}
        onConfirm={handleDeleteUser}
        title="Delete User"
        message={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`}
        confirmText={deleteLoading ? 'Deleting...' : 'Delete'}
        type="danger"
      />
    </div>
  );
};
export default UserManagement;