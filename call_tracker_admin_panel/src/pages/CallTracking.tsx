import React, { useState } from 'react';
import { FilterIcon, DownloadIcon, RefreshCwIcon, FilterXIcon, EyeIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import SearchInput from '../components/ui/SearchInput';
import CallDetailsModal from '../components/ui/CallDetailsModal';
import { calls, users } from '../utils/mockData';
const CallTracking: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [dateRange, setDateRange] = useState<{
    start: string;
    end: string;
  }>({
    start: '',
    end: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [selectedCall, setSelectedCall] = useState<any>(null);
  const [isCallDetailsModalOpen, setIsCallDetailsModalOpen] = useState(false);
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'Connected':
        return 'success';
      case 'Not Answered':
        return 'danger';
      case 'Busy':
        return 'warning';
      default:
        return 'gray';
    }
  };
  const columns = [{
    key: 'userName',
    header: 'User Name',
    width: 'w-2/12'
  }, {
    key: 'studentName',
    header: 'Student Name',
    width: 'w-2/12'
  }, {
    key: 'phone',
    header: 'Phone Number',
    width: 'w-2/12'
  }, {
    key: 'status',
    header: 'Call Status',
    width: 'w-2/12',
    render: (value: string) => <Badge variant={getBadgeVariant(value)}>{value}</Badge>
  }, {
    key: 'duration',
    header: 'Duration',
    width: 'w-1/12'
  }, {
    key: 'dateTime',
    header: 'Date & Time',
    width: 'w-2/12'
  }, {
    key: 'actions',
    header: 'Actions',
    width: 'w-1/12',
    render: (_: any, item: any) => <button className="p-1 text-blue-600 hover:text-blue-800 rounded-full hover:bg-blue-50" onClick={() => handleViewCallDetails(item)} title="View Details">
          <EyeIcon size={16} />
        </button>
  }];
  // Apply filters
  const filteredCalls = calls.filter(call => {
    let match = true;
    if (selectedUser && call.userName !== selectedUser) {
      match = false;
    }
    if (selectedStatus && call.status !== selectedStatus) {
      match = false;
    }
    if (dateRange.start) {
      const callDate = new Date(call.dateTime.split(' ')[0]).getTime();
      const startDate = new Date(dateRange.start).getTime();
      if (callDate < startDate) {
        match = false;
      }
    }
    if (dateRange.end) {
      const callDate = new Date(call.dateTime.split(' ')[0]).getTime();
      const endDate = new Date(dateRange.end).getTime();
      if (callDate > endDate) {
        match = false;
      }
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = call.userName.toLowerCase().includes(query) || call.studentName.toLowerCase().includes(query) || call.phone.includes(query) || call.status.toLowerCase().includes(query);
      if (!matchesSearch) {
        match = false;
      }
    }
    return match;
  });
  const handleApplyFilters = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };
  const handleResetFilters = () => {
    setSelectedUser('');
    setSelectedStatus('');
    setDateRange({
      start: '',
      end: ''
    });
    setSearchQuery('');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };
  const handleViewCallDetails = (call: any) => {
    setSelectedCall({
      ...call,
      notes: call.notes || '',
      recordingUrl: call.status === 'Connected' ? 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' : undefined
    });
    setIsCallDetailsModalOpen(true);
  };
  const handleAddCallNote = (id: number, note: string) => {
    // In a real app, this would update the call in the database
    console.log(`Adding note to call ${id}: ${note}`);
    // Close modal after a short delay to simulate saving
    setTimeout(() => {
      setIsCallDetailsModalOpen(false);
    }, 500);
  };
  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Call Tracking
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and analyze call activities
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => setIsFilterExpanded(!isFilterExpanded)} icon={isFilterExpanded ? <FilterXIcon size={16} /> : <FilterIcon size={16} />}>
            {isFilterExpanded ? 'Hide Filters' : 'Show Filters'}
          </Button>
          <Button variant="outline" icon={<DownloadIcon size={16} />}>
            Export Data
          </Button>
        </div>
      </div>
      {/* Search and basic filters */}
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <SearchInput placeholder="Search calls..." onSearch={setSearchQuery} className="flex-1" />
          <Button variant="primary" size="sm" icon={<RefreshCwIcon size={16} className={isLoading ? 'animate-spin' : ''} />} onClick={handleApplyFilters} disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Apply Filters'}
          </Button>
          {(selectedUser || selectedStatus || dateRange.start || dateRange.end || searchQuery) && <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Reset
            </Button>}
        </div>
        {/* Advanced filters */}
        {isFilterExpanded && <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="userFilter" className="block text-sm font-medium text-gray-700 mb-1">
                Filter by User
              </label>
              <select id="userFilter" className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm w-full" value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
                <option value="">All Users</option>
                {users.map(user => <option key={user.id} value={user.name}>
                    {user.name}
                  </option>)}
              </select>
            </div>
            <div>
              <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-1">
                Filter by Status
              </label>
              <select id="statusFilter" className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm w-full" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Connected">Connected</option>
                <option value="Not Answered">Not Answered</option>
                <option value="Busy">Busy</option>
              </select>
            </div>
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input type="date" id="startDate" className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm w-full" value={dateRange.start} onChange={e => setDateRange({
            ...dateRange,
            start: e.target.value
          })} />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input type="date" id="endDate" className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm w-full" value={dateRange.end} onChange={e => setDateRange({
            ...dateRange,
            end: e.target.value
          })} />
            </div>
          </div>}
      </Card>
      {/* Call Data */}
      <Card>
        <div className="mb-4 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-800">Call Records</h3>
          <div className="text-sm text-gray-500">
            Showing {filteredCalls.length} of {calls.length} records
          </div>
        </div>
        <Table columns={columns} data={filteredCalls} loading={isLoading} onRowClick={handleViewCallDetails} />
      </Card>
      {/* Call Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow duration-200">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-500">Total Calls</p>
            <p className="mt-2 text-3xl font-semibold text-gray-900">
              {calls.length}
            </p>
            <div className="mt-2 inline-flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <span>+12% from last week</span>
            </div>
          </div>
        </Card>
        <Card className="hover:shadow-md transition-shadow duration-200">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-500">Connected Calls</p>
            <p className="mt-2 text-3xl font-semibold text-green-600">
              {calls.filter(call => call.status === 'Connected').length}
            </p>
            <div className="mt-2 flex justify-center">
              <div className="bg-gray-200 h-2 w-36 rounded-full overflow-hidden">
                <div className="bg-green-500 h-2" style={{
                width: `${calls.filter(call => call.status === 'Connected').length / calls.length * 100}%`
              }}></div>
              </div>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {Math.round(calls.filter(call => call.status === 'Connected').length / calls.length * 100)}
              % success rate
            </p>
          </div>
        </Card>
        <Card className="hover:shadow-md transition-shadow duration-200">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-500">
              Average Call Duration
            </p>
            <p className="mt-2 text-3xl font-semibold text-blue-600">4:12</p>
            <div className="mt-2 inline-flex items-center text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              <span>+0:18 from last week</span>
            </div>
          </div>
        </Card>
      </div>
      {/* Call Details Modal */}
      <CallDetailsModal isOpen={isCallDetailsModalOpen} onClose={() => setIsCallDetailsModalOpen(false)} call={selectedCall} onAddNote={handleAddCallNote} />
    </div>;
};
export default CallTracking;