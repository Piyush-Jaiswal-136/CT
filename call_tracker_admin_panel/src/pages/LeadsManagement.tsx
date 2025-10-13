import React, { useEffect, useMemo, useState } from 'react';
import { PlusIcon, EditIcon, SearchIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Drawer from '../components/ui/Drawer';
import FormField from '../components/ui/FormField';
import FormInput from '../components/ui/FormInput';
import Pagination from '../components/ui/Pagination';
import { TableSkeleton } from '../components/ui/Skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select';
import { debounce } from '../utils/performance';
import { useLeads } from '../hooks/useLeads';
import { CreateLeadRequest, UpdateLeadRequest } from '../services/lead.service';
import { useLeadStatus } from '../hooks/useLeadStatus';

const LeadsManagement: React.FC = () => {
    const {
        data,
        fetch,
        create,
        update,
        loading,
    } = useLeads();

    const leads = data?.results || [];
    const pagination = useMemo(() => ({
        current_page: data?.page || 1,
        total_pages: data?.totalPages || 1,
        total_items: data?.totalResults || 0,
        per_page: data?.limit || 10,
    }), [data]);

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [currentLeadId, setCurrentLeadId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        leadStatus: 'all',
        callStatus: 'all',
        sortBy: 'updatedAt:desc',
    });

    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
    const [formData, setFormData] = useState<CreateLeadRequest & { _id?: string }>({
        name: '',
        phoneNumber: '',
        email: '',
        campus: '',
        status: 'New',
        remark: '',
        callStatus: 'Not Called',
        assignedTo: '',
        source: '',
        priority: 0,
    });

    // Load lead statuses from DB for form selects
    const {
        data: leadStatusData,
        fetch: fetchLeadStatuses,
        loading: leadStatusLoading,
    } = useLeadStatus();

    useEffect(() => {
        // Fetch active lead status options (both types)
        fetchLeadStatuses({ page: 1, limit: 100, sortBy: 'order:asc' });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const leadStatusOptions = useMemo(
        () => (leadStatusData?.results || []).filter((s: any) => s.type === 'leadStatus' && s.isActive),
        [leadStatusData]
    );
    const callStatusOptions = useMemo(
        () => (leadStatusData?.results || []).filter((s: any) => s.type === 'callStatus' && s.isActive),
        [leadStatusData]
    );

    const statusColorMap = useMemo(() => {
        const map: Record<string, string> = {};
        (leadStatusOptions || []).forEach((s: any) => { if (s?.name) map[s.name] = s.color || '#e5e7eb'; });
        return map;
    }, [leadStatusOptions]);
    const callStatusColorMap = useMemo(() => {
        const map: Record<string, string> = {};
        (callStatusOptions || []).forEach((s: any) => { if (s?.name) map[s.name] = s.color || '#e5e7eb'; });
        return map;
    }, [callStatusOptions]);

    const hexToRgba = (hex: string, alpha = 1): string => {
        const sanitized = hex.replace('#', '');
        const bigint = parseInt(sanitized.length === 3 ? sanitized.split('').map((c) => c + c).join('') : sanitized, 16);
        const r = (bigint >> 16) & 255;
        const g = (bigint >> 8) & 255;
        const b = bigint & 255;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const columns = [
        { key: 'name', header: 'Name', width: 'w-3/12' },
        { key: 'phoneNumber', header: 'Phone', width: 'w-2/12' },
        {
            key: 'status', header: 'Status', width: 'w-2/12', render: (value: string) => {
                const base = statusColorMap[value] || '#9ca3af';
                const bg = hexToRgba(base, 0.15);
                return (
                    <span
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: bg, color: base }}
                    >
                        {value}
                    </span>
                );
            }
        },
        {
            key: 'callStatus', header: 'Call Status', width: 'w-2/12', render: (value: string) => {
                const base = callStatusColorMap[value] || '#9ca3af';
                const bg = hexToRgba(base, 0.15);
                return (
                    <span
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: bg, color: base }}
                    >
                        {value}
                    </span>
                );
            }
        },
        {
            key: 'updatedAt', header: 'Updated', width: 'w-2/12', render: (value: string) => (
                <span className="text-sm text-gray-600">{new Date(value).toLocaleDateString()}</span>
            )
        },
        {
            key: 'actions', header: 'Actions', width: 'w-1/12', render: (_: any, item: any) => (
                <div className="flex space-x-1 justify-end">
                    <button
                        onClick={(e) => { e.stopPropagation(); handleEditLead(item); }}
                        className="p-1.5 rounded-full text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                        title="Edit Lead"
                    >
                        <EditIcon size={16} />
                    </button>
                </div>
            )
        }
    ];

    useEffect(() => { fetch({ page: 1, limit: 10, sortBy: filters.sortBy }); }, []);

    const convertFiltersToApi = (local: typeof filters) => ({
        status: local.leadStatus === 'all' ? undefined : local.leadStatus,
        callStatus: local.callStatus === 'all' ? undefined : local.callStatus,
        sortBy: local.sortBy,
    });

    const debouncedSearch = debounce((query: string) => {
        const api = convertFiltersToApi(filters);
        fetch({ ...api, search: query, page: 1 });
    }, 500);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const q = e.target.value;
        setSearchQuery(q);
        debouncedSearch(q);
    };

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        const nf = { ...filters, [key]: value };
        setFilters(nf);
        const api = convertFiltersToApi(nf);
        fetch({ ...api, page: 1 });
    };

    const handlePageChange = (page: number) => {
        const api = convertFiltersToApi(filters);
        fetch({ ...api, page });
    };

    const handlePerPageChange = (perPage: number) => {
        const api = convertFiltersToApi(filters);
        fetch({ ...api, limit: perPage, page: 1 });
    };

    const handleAddLead = () => {
        setCurrentLeadId(null);
        setFormData({
            name: '', phoneNumber: '', email: '', campus: '', status: 'New', remark: '', callStatus: 'Not Called', assignedTo: '', source: '', priority: 0,
        });
        setFormErrors({});
        setIsDrawerOpen(true);
    };

    const handleEditLead = (lead: any) => {
        setCurrentLeadId(lead._id);
        setFormData({
            _id: lead._id,
            name: lead.name || '',
            phoneNumber: lead.phoneNumber || '',
            email: lead.email || '',
            campus: lead.campus || '',
            status: lead.status || 'New',
            remark: lead.remark || '',
            callStatus: lead.callStatus || 'Not Called',
            assignedTo: lead.assignedTo || '',
            source: lead.source || '',
            priority: lead.priority || 0,
        });
        setFormErrors({});
        setIsDrawerOpen(true);
    };

    const validateForm = () => {
        const errors: { [k: string]: string } = {};
        if (!formData.name.trim()) errors.name = 'Name is required';
        if (!formData.phoneNumber.trim()) errors.phoneNumber = 'Phone number is required';
        return errors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errors = validateForm();
        if (Object.keys(errors).length) { setFormErrors(errors); return; }

        try {
            if (currentLeadId) {
                const payload: UpdateLeadRequest = { ...formData };
                delete (payload as any)._id;
                await update(currentLeadId, payload);
                // Close only on success
                setIsDrawerOpen(false);
            } else {
                const payload: CreateLeadRequest = { ...formData };
                await create(payload);
                // Close only on success
                setIsDrawerOpen(false);
            }
        } catch (err) {
            // Do not close on error
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Leads Management</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage leads and call statuses</p>
                </div>
                <Button variant="primary" onClick={handleAddLead} icon={<PlusIcon size={16} />}>
                    Add New Lead
                </Button>
            </div>

            <Card>
                <div className="p-3 space-y-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                <SearchIcon size={20} className="mr-2 text-blue-600" />
                                Search & Filters
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">Find leads by name, phone, status</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                        <div className="lg:col-span-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Search Leads</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <SearchIcon size={18} className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by name, phone, email..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400"
                                />
                            </div>
                        </div>
                        <div className="lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Lead Status</label>
                            <Select value={filters.leadStatus} onValueChange={(v: string) => handleFilterChange('leadStatus', v)}>
                                <SelectTrigger className="w-full"><SelectValue placeholder="All" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    {leadStatusOptions.map((opt: any) => (
                                        <SelectItem key={opt._id} value={opt.name}>{opt.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Call Status</label>
                            <Select value={filters.callStatus} onValueChange={(v: string) => handleFilterChange('callStatus', v)}>
                                <SelectTrigger className="w-full"><SelectValue placeholder="All" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    {callStatusOptions.map((opt: any) => (
                                        <SelectItem key={opt._id} value={opt.name}>{opt.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </Card>

            <Card>
                {loading ? (
                    <div className="p-6"><TableSkeleton rows={5} columns={6} /></div>
                ) : (
                    <>
                        <Table columns={columns} data={leads} />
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

            <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title={currentLeadId ? 'Edit Lead' : 'Add New Lead'} size="lg">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Full Name" htmlFor="name" required error={formErrors.name}>
                            <FormInput id="name" name="name" placeholder="e.g., John Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} error={formErrors.name} />
                        </FormField>
                        <FormField label="Phone Number" htmlFor="phoneNumber" required error={formErrors.phoneNumber}>
                            <FormInput id="phoneNumber" name="phoneNumber" placeholder="e.g., +1 555 123 4567" value={formData.phoneNumber} onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })} error={formErrors.phoneNumber} />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Email" htmlFor="email">
                            <FormInput id="email" name="email" type="email" placeholder="e.g., john@example.com" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                        </FormField>
                        <FormField label="Campus" htmlFor="campus">
                            <FormInput id="campus" name="campus" placeholder="e.g., North Campus" value={formData.campus || ''} onChange={(e) => setFormData({ ...formData, campus: e.target.value })} />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Lead Status" htmlFor="status">
                            <Select
                                value={formData.status}
                                onValueChange={(value: string) => setFormData({ ...formData, status: value })}
                                disabled={leadStatusLoading}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select lead status (e.g., New, Contacted)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {leadStatusOptions.map((opt: any) => (
                                        <SelectItem key={opt._id} value={opt.name}>
                                            <span className="inline-flex items-center"><span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: opt.color || '#e5e7eb' }}></span>{opt.name}</span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>
                        <FormField label="Call Status" htmlFor="callStatus">
                            <Select
                                value={formData.callStatus}
                                onValueChange={(value: string) => setFormData({ ...formData, callStatus: value })}
                                disabled={leadStatusLoading}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select call status (e.g., Not Called)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {callStatusOptions.map((opt: any) => (
                                        <SelectItem key={opt._id} value={opt.name}>
                                            <span className="inline-flex items-center"><span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: opt.color || '#e5e7eb' }}></span>{opt.name}</span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>
                    </div>

                    <FormField label="Remark" htmlFor="remark">
                        <textarea id="remark" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" rows={3} placeholder="Add any notes for this lead (optional)" value={formData.remark || ''} onChange={(e) => setFormData({ ...formData, remark: e.target.value })} />
                    </FormField>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Source" htmlFor="source">
                            <FormInput id="source" name="source" placeholder="e.g., Website, Referral, Campaign" value={formData.source || ''} onChange={(e) => setFormData({ ...formData, source: e.target.value })} />
                        </FormField>
                        <FormField label="Priority" htmlFor="priority">
                            <FormInput id="priority" name="priority" type="number" placeholder="0 (Normal), 1 (Low), 2 (Medium), 3 (High)" value={formData.priority || 0} onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })} />
                        </FormField>
                    </div>

                    <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                        <Button type="button" variant="outline" onClick={() => setIsDrawerOpen(false)}>Cancel</Button>
                        <Button type="submit" variant="primary">{currentLeadId ? 'Save Changes' : 'Create Lead'}</Button>
                    </div>
                </form>
            </Drawer>
        </div>
    );
};

export default LeadsManagement;


