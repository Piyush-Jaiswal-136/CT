import React, { useEffect, useMemo, useState } from 'react';
import { SaveIcon, PlusIcon, PencilIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useLeadStatus } from '../hooks/useLeadStatus';
import Drawer from '../components/ui/Drawer';
import FormField from '../components/ui/FormField';
import FormInput from '../components/ui/FormInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select';

type LeadStatusForm = {
  _id?: string;
  name: string;
  type: 'leadStatus' | 'callStatus';
  color?: string | null;
  order: number;
  isActive: boolean;
  description?: string | null;
};
const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('profile');

  // Lead Status state & logic
  const {
    data: leadStatusData,
    fetch: fetchLeadStatuses,
    create: createLeadStatus,
    update: updateLeadStatus,
    activate: activateLeadStatus,
    deactivate: deactivateLeadStatus,
    loading: leadStatusLoading,
  } = useLeadStatus();

  const [statusTypeFilter, setStatusTypeFilter] = useState<'leadStatus' | 'callStatus' | 'all'>('all');
  const [search, setSearch] = useState<string>('');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editing, setEditing] = useState<boolean>(false);
  const [form, setForm] = useState<LeadStatusForm>({ name: '', type: 'leadStatus', order: 0, isActive: true, color: '', description: '' });

  const COLOR_OPTIONS: { label: string; value: string }[] = useMemo(() => ([
    // Tailwind 600 tone equivalents for consistent darkness with app badges
    { label: 'Blue', value: '#2563EB' },   // blue-600
    { label: 'Green', value: '#16A34A' },  // green-600
    { label: 'Orange', value: '#EA580C' }, // orange-600
    { label: 'Red', value: '#DC2626' },    // red-600
    { label: 'Purple', value: '#7C3AED' }, // purple-600
    { label: 'Teal', value: '#0D9488' },   // teal-600
    { label: 'Gray', value: '#4B5563' },   // gray-600
  ]), []);

  useEffect(() => {
    if (activeTab === 'leadStatus') {
      fetchLeadStatuses({ page: 1, limit: 10, sortBy: 'order:asc' });
    }
  }, [activeTab]);

  const filteredStatuses = useMemo(() => {
    const items = leadStatusData?.results || [];
    return items.filter((s) =>
      (statusTypeFilter === 'all' || s.type === statusTypeFilter) &&
      (search.trim().length === 0 || s.name.toLowerCase().includes(search.toLowerCase()))
    );
  }, [leadStatusData, statusTypeFilter, search]);

  const openCreateForm = () => {
    setEditing(false);
    setForm({ name: '', type: 'leadStatus', order: 0, isActive: true, color: '', description: '' });
    setFormOpen(true);
  };

  const openEditForm = (item: any) => {
    setEditing(true);
    setForm({
      _id: item._id,
      name: item.name,
      type: item.type,
      order: item.order,
      isActive: item.isActive,
      color: item.color || '',
      description: item.description || '',
    });
    setFormOpen(true);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing && form._id) {
      await updateLeadStatus(form._id, {
        name: form.name,
        type: form.type,
        order: form.order,
        isActive: form.isActive,
        color: form.color || null,
        description: form.description || null,
      });
    } else {
      await createLeadStatus({
        name: form.name,
        type: form.type,
        order: form.order,
        isActive: form.isActive,
        color: form.color || null,
        description: form.description || null,
      });
    }
    setFormOpen(false);
  };
  return <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
      <p className="mt-1 text-sm text-gray-500">
        Manage your account and system preferences
      </p>
    </div>
    <div className="flex border-b border-gray-200">
      <button className={`py-3 px-6 font-medium text-sm ${activeTab === 'profile' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('profile')}>
        User Profile
      </button>
      <button className={`py-3 px-6 font-medium text-sm ${activeTab === 'password' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('password')}>
        Change Password
      </button>
      <button className={`py-3 px-6 font-medium text-sm ${activeTab === 'system' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('system')}>
        System Settings
      </button>
      <button className={`py-3 px-6 font-medium text-sm ${activeTab === 'leadStatus' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('leadStatus')}>
        Lead & Call Status
      </button>
    </div>
    {activeTab === 'profile' && <Card>
      <form className="space-y-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-2xl font-medium text-blue-600">AD</span>
          </div>
          <div>
            <Button variant="outline" size="sm">
              Change Photo
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>
            <input type="text" id="firstName" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="Admin" />
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>
            <input type="text" id="lastName" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="User" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input type="email" id="email" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="admin@example.com" />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input type="tel" id="phone" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="(555) 123-4567" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-1">
              Timezone
            </label>
            <select id="timezone" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="America/New_York">
              <option value="America/New_York">
                Eastern Time (US & Canada)
              </option>
              <option value="America/Chicago">
                Central Time (US & Canada)
              </option>
              <option value="America/Denver">
                Mountain Time (US & Canada)
              </option>
              <option value="America/Los_Angeles">
                Pacific Time (US & Canada)
              </option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button variant="primary" icon={<SaveIcon size={16} />}>
            Save Changes
          </Button>
        </div>
      </form>
    </Card>}
    {activeTab === 'password' && <Card>
      <form className="space-y-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Current Password
            </label>
            <input type="password" id="currentPassword" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <input type="password" id="newPassword" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
            <p className="mt-1 text-xs text-gray-500">
              Password must be at least 8 characters long and include a
              number and a special character.
            </p>
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <input type="password" id="confirmPassword" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
          </div>
        </div>
        <div className="flex justify-end">
          <Button variant="primary" icon={<SaveIcon size={16} />}>
            Update Password
          </Button>
        </div>
      </form>
    </Card>}
    {activeTab === 'system' && <Card>
      <form className="space-y-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="systemName" className="block text-sm font-medium text-gray-700 mb-1">
              System Name
            </label>
            <input type="text" id="systemName" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="Call Tracker" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notification Settings
            </label>
            <div className="space-y-2">
              <div className="flex items-center">
                <input id="emailNotifications" type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                <label htmlFor="emailNotifications" className="ml-2 block text-sm text-gray-700">
                  Email notifications for new student assignments
                </label>
              </div>
              <div className="flex items-center">
                <input id="callNotifications" type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                <label htmlFor="callNotifications" className="ml-2 block text-sm text-gray-700">
                  Email notifications for missed calls
                </label>
              </div>
              <div className="flex items-center">
                <input id="reportNotifications" type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <label htmlFor="reportNotifications" className="ml-2 block text-sm text-gray-700">
                  Weekly report summaries
                </label>
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="callDuration" className="block text-sm font-medium text-gray-700 mb-1">
              Default Call Duration (minutes)
            </label>
            <input type="number" id="callDuration" className="w-32 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="10" min="1" />
          </div>
          <div>
            <label htmlFor="dataRetention" className="block text-sm font-medium text-gray-700 mb-1">
              Data Retention Period
            </label>
            <select id="dataRetention" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" defaultValue="365">
              <option value="30">30 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">1 year</option>
              <option value="730">2 years</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button variant="primary" icon={<SaveIcon size={16} />}>
            Save Settings
          </Button>
        </div>
      </form>
    </Card>}
    {activeTab === 'leadStatus' && <Card title="Lead & Call Status Management">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Filter Status Types</h3>
        <p className="text-sm text-gray-600 mb-4">Manage both lead statuses (New, Contacted, Qualified) and call statuses (Not Called, Called, No Answer)</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Filter by Type:</label>
              <select className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" value={statusTypeFilter} onChange={(e) => setStatusTypeFilter(e.target.value as any)}>
                <option value="all">All Types</option>
                <option value="leadStatus">Lead Status Only</option>
                <option value="callStatus">Call Status Only</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Search:</label>
              <input className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Search status names..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <Button variant="primary" size="sm" icon={<PlusIcon size={16} />} onClick={openCreateForm}>Add New Status</Button>
        </div>
      </div>

      <div className="overflow-x-auto border rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Color</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Active</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(leadStatusLoading ? Array.from({ length: 5 }) : filteredStatuses).map((item: any, idx: number) => (
              <tr key={item?._id || idx}>
                <td className="px-4 py-2 text-sm text-gray-700">{leadStatusLoading ? '...' : item.name}</td>
                <td className="px-4 py-2 text-sm text-gray-700">
                  {leadStatusLoading ? '...' : (
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${item.type === 'leadStatus'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-green-100 text-green-700'
                      }`}>
                      {item.type === 'leadStatus' ? 'Lead Status' : 'Call Status'}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 text-sm">
                  {leadStatusLoading ? '...' : (
                    item.color ? <span className="inline-flex items-center space-x-2"><span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span><span className="text-gray-700">{item.color}</span></span> : <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-4 py-2 text-sm text-gray-700">{leadStatusLoading ? '...' : item.order}</td>
                <td className="px-4 py-2 text-sm">
                  {leadStatusLoading ? '...' : (
                    <span className={`px-2 py-1 rounded-full text-xs ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{item.isActive ? 'Active' : 'Inactive'}</span>
                  )}
                </td>
                <td className="px-4 py-2 text-sm text-gray-700 max-w-xs truncate" title={item?.description || ''}>{leadStatusLoading ? '...' : (item?.description || '-')}</td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  {!leadStatusLoading && (
                    <div className="flex space-x-1 justify-end">
                      <button
                        onClick={() => openEditForm(item)}
                        className="p-1.5 rounded-full text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                        title="Edit Status"
                      >
                        <PencilIcon size={16} />
                      </button>
                      <button
                        onClick={async () => { item.isActive ? await deactivateLeadStatus(item._id) : await activateLeadStatus(item._id); }}
                        className={`p-1.5 rounded-full transition-colors ${item.isActive ? 'text-orange-600 hover:text-orange-800 hover:bg-orange-50' : 'text-green-600 hover:text-green-800 hover:bg-green-50'}`}
                        title={item.isActive ? 'Deactivate Status' : 'Activate Status'}
                      >
                        {item.isActive ? <XCircleIcon size={16} /> : <CheckCircleIcon size={16} />}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Status' : 'Add Status'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Name" htmlFor="statusName" required>
              <FormInput
                id="statusName"
                name="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={leadStatusLoading}
              />
            </FormField>
            <FormField label="Status Type" htmlFor="statusType" required>
              <Select value={form.type} onValueChange={(value: string) => setForm({ ...form, type: value as any })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="leadStatus">
                    <span className="inline-flex items-center">
                      <span className="inline-block w-3 h-3 rounded-full mr-2 bg-blue-500"></span>
                      Lead Status
                    </span>
                  </SelectItem>
                  <SelectItem value="callStatus">
                    <span className="inline-flex items-center">
                      <span className="inline-block w-3 h-3 rounded-full mr-2 bg-green-500"></span>
                      Call Status
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Color" htmlFor="color">
              <Select value={form.color || ''} onValueChange={(value: string) => setForm({ ...form, color: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pick a color" />
                </SelectTrigger>
                <SelectContent>
                  {COLOR_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="inline-flex items-center"><span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: opt.value }}></span>{opt.label} ({opt.value})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Order" htmlFor="order">
              <FormInput
                type="number"
                id="order"
                name="order"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                disabled={leadStatusLoading}
              />
            </FormField>
          </div>
          <FormField label="Description" htmlFor="description">
            <textarea
              id="description"
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>
          <div className="flex items-center space-x-2">
            <input id="isActive" type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
          </div>
          <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
            <Button variant="outline" type="button" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" icon={<SaveIcon size={16} />} disabled={leadStatusLoading}>{editing ? 'Save Changes' : 'Create'}</Button>
          </div>
        </form>
      </Drawer>
    </Card>}
  </div>;
};
export default Settings;