import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { PlusIcon, EditIcon, SearchIcon, UserIcon, XCircleIcon, TrashIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Drawer from '../components/ui/Drawer';
import FormField from '../components/ui/FormField';
import FormInput from '../components/ui/FormInput';
import Pagination from '../components/ui/Pagination';
import { TableSkeleton } from '../components/ui/Skeleton';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select';
import { debounce } from '../utils/performance';
import { useTasks } from '../hooks/useTasks';
import { useUsers } from '../hooks/useUsers';
import { useLeads } from '../hooks/useLeads';
import SearchInput from '../components/ui/SearchInput';
import { CreateTaskRequest, UpdateTaskRequest } from '../services/task.service';

const TasksManagement: React.FC = () => {
    const { data, fetch, create, update, remove, loading } = useTasks();
    const tasks = data?.results || [];
    const pagination = useMemo(() => ({
        current_page: data?.page || 1,
        total_pages: data?.totalPages || 1,
        total_items: data?.totalResults || 0,
        per_page: data?.limit || 10,
    }), [data]);

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState<{ status: 'all' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'; sortBy: string }>({ status: 'all', sortBy: 'createdAt:desc' });
    const [formErrors, setFormErrors] = useState<{ [k: string]: string }>({});
    const [formData, setFormData] = useState<CreateTaskRequest & { _id?: string; leadIds?: string[] }>({ title: '', description: '', assignedTo: '', assignedToName: '', assignedToEmail: '', leadIds: [], targetCount: undefined, dueAt: undefined });
    const [isCallerDrawerOpen, setIsCallerDrawerOpen] = useState(false);
    const [isLeadsDrawerOpen, setIsLeadsDrawerOpen] = useState(false);
    const [showSelectedLeadsModal, setShowSelectedLeadsModal] = useState(false);
    const [selectedLeadsData, setSelectedLeadsData] = useState<any[]>([]);
    const [currentSelectedIds, setCurrentSelectedIds] = useState<string[]>([]);
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<any>(null);

    const columns = [
        { key: 'title', header: 'Title', width: 'w-3/12' },
        { key: 'assignedToName', header: 'Assignee', width: 'w-2/12' },
        { key: 'status', header: 'Status', width: 'w-2/12' },
        {
            key: 'completedCount', header: 'Progress', width: 'w-2/12', render: (_: any, item: any) => (
                <span className="text-sm text-gray-700">{item.completedCount}/{item.totalCount ?? item.targetCount ?? '-'}
                </span>
            )
        },
        { key: 'dueAt', header: 'Due', width: 'w-2/12', render: (v: string) => <span className="text-sm text-gray-600">{v ? new Date(v).toLocaleDateString() : '-'}</span> },
        {
            key: 'actions', header: 'Actions', width: 'w-1/12', render: (_: any, item: any) => (
                <div className="flex space-x-1 justify-end">
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }} className="p-1.5 rounded-full text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors" title="Edit Task">
                        <EditIcon size={16} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(item); }} className="p-1.5 rounded-full text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors" title="Delete Task">
                        <TrashIcon size={16} />
                    </button>
                </div>
            )
        },
    ];

    useEffect(() => { fetch({ page: 1, limit: 10, sortBy: filters.sortBy }); }, []);

    const convertFiltersToApi = (local: typeof filters) => ({ status: local.status === 'all' ? undefined : local.status, sortBy: local.sortBy });

    const debouncedSearch = debounce((query: string) => { const api = convertFiltersToApi(filters); fetch({ ...api, search: query, page: 1 }); }, 500);
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => { const q = e.target.value; setSearchQuery(q); debouncedSearch(q); };
    const handleFilterChange = (key: keyof typeof filters, value: any) => { const nf = { ...filters, [key]: value }; setFilters(nf); const api = convertFiltersToApi(nf); fetch({ ...api, page: 1 }); };
    const handlePageChange = (page: number) => { const api = convertFiltersToApi(filters); fetch({ ...api, page }); };
    const handlePerPageChange = (perPage: number) => { const api = convertFiltersToApi(filters); fetch({ ...api, limit: perPage, page: 1 }); };

    const handleAdd = () => { setCurrentTaskId(null); setFormData({ title: '', description: '', assignedTo: '', assignedToName: '', assignedToEmail: '', leadIds: [], targetCount: undefined, dueAt: undefined }); setFormErrors({}); setIsDrawerOpen(true); };
    const handleEdit = (task: any) => {
        setCurrentTaskId(task._id);
        setFormData({ _id: task._id, title: task.title || '', description: task.description || '', assignedTo: task.assignedTo || '', assignedToName: task.assignedToName || '', assignedToEmail: task.assignedToEmail || '', leadIds: task.leadIds || [], targetCount: task.targetCount, dueAt: task.dueAt });
        setCurrentSelectedIds(task.leadIds || []);
        setFormErrors({});
        setIsDrawerOpen(true);
        // Note: selectedLeadsData will be populated when user opens the leads drawer
    };

    const handleDelete = (task: any) => {
        setTaskToDelete(task);
        setIsConfirmDialogOpen(true);
    };

    const handleDeleteUser = async () => {
        if (taskToDelete) {
            const taskId = taskToDelete._id;
            if (taskId) {
                try {
                    await remove(taskId);
                    setIsConfirmDialogOpen(false);
                    setTaskToDelete(null);
                } catch (error) {
                    console.error('Error deleting task:', error);
                }
            }
        }
    };

    const validateForm = () => { const errors: { [k: string]: string } = {}; if (!formData.title.trim()) errors.title = 'Title is required'; if (!formData.assignedTo) errors.assignedTo = 'Assignee is required'; return errors; };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); const errors = validateForm(); if (Object.keys(errors).length) { setFormErrors(errors); return; }
        try {
            if (currentTaskId) { const payload: UpdateTaskRequest = { ...formData }; delete (payload as any)._id; await update(currentTaskId, payload); setIsDrawerOpen(false); }
            else { const payload: CreateTaskRequest = { ...formData }; await create(payload); setIsDrawerOpen(false); }
        } catch { /* keep open on error */ }
    };

    const formatDateTimeLocal = (iso?: string) => {
        if (!iso) return '';
        const d = new Date(iso);
        const pad = (n: number) => String(n).padStart(2, '0');
        const yyyy = d.getFullYear();
        const MM = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        const hh = pad(d.getHours());
        const mm = pad(d.getMinutes());
        return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
                    <p className="mt-1 text-sm text-gray-500">Assign and track calling tasks</p>
                </div>
                <Button variant="primary" onClick={handleAdd} icon={<PlusIcon size={16} />}>Create Task</Button>
            </div>

            <Card>
                <div className="p-3 space-y-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center"><SearchIcon size={20} className="mr-2 text-blue-600" />Search & Filters</h3>
                            <p className="text-sm text-gray-600 mt-1">Find tasks by title, assignee or status</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                        <div className="lg:col-span-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Search Tasks</label>
                            <div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><SearchIcon size={18} className="text-gray-400" /></div>
                                <input type="text" placeholder="Search by title or assignee..." value={searchQuery} onChange={handleSearchChange} className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400" />
                            </div>
                        </div>
                        <div className="lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <Select value={filters.status} onValueChange={(v: any) => handleFilterChange('status', v)}>
                                <SelectTrigger className="w-full"><SelectValue placeholder="All" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    <SelectItem value="PENDING">Pending</SelectItem>
                                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                    <SelectItem value="COMPLETED">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </Card>

            <Card>
                {loading ? (<div className="p-6"><TableSkeleton rows={5} columns={6} /></div>) : (<>
                    <Table columns={columns} data={tasks} />
                    {pagination.total_pages > 1 && (<div className="p-6 border-t border-gray-200">
                        <Pagination currentPage={pagination.current_page} totalPages={pagination.total_pages} totalItems={pagination.total_items} perPage={pagination.per_page} onPageChange={handlePageChange} onPerPageChange={handlePerPageChange} />
                    </div>)}
                </>)}
            </Card>

            <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title={currentTaskId ? 'Edit Task' : 'Create Task'} size="lg">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <FormField label="Title" htmlFor="title" required error={formErrors.title}><FormInput id="title" name="title" placeholder="e.g., Call 50 new MBA leads" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} error={formErrors.title} /></FormField>
                    <FormField label="Description" htmlFor="description"><textarea id="description" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" rows={3} placeholder="What should be done in this task?" value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></FormField>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-3">
                            <FormField label="Assign To" htmlFor="assignee" required error={formErrors.assignedTo}>
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setIsCallerDrawerOpen(true)}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsCallerDrawerOpen(true); }}
                                    className={`w-full flex items-center justify-between gap-3 rounded-lg border ${formErrors.assignedTo ? 'border-red-300' : (formData.assignedTo ? 'border-gray-200' : 'border-dashed border-gray-300')} bg-white px-3 py-2 shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/40`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`h-10 w-10 rounded-full ${formData.assignedTo ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-500'} flex items-center justify-center text-sm font-semibold`}>
                                            {formData.assignedToName
                                                ? String(formData.assignedToName)
                                                    .split(' ')
                                                    .map((p) => p[0])
                                                    .filter(Boolean)
                                                    .slice(0, 2)
                                                    .join('')
                                                    .toUpperCase()
                                                : '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {formData.assignedToName ? (
                                                <>
                                                    <div className="truncate text-sm font-medium text-gray-900" title={formData.assignedToName}>{formData.assignedToName}</div>
                                                    <div className="truncate text-xs text-gray-500" title={formData.assignedToEmail || ''}>{formData.assignedToEmail || '—'}</div>
                                                </>
                                            ) : (
                                                <div className="text-sm text-gray-500">Select a caller</div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {formData.assignedTo && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                type="button"
                                                onClick={() => {
                                                    setFormData({ ...formData, assignedTo: '', assignedToName: '', assignedToEmail: '' });
                                                }}
                                            >
                                                Clear
                                            </Button>
                                        )}
                                        <Button variant='outline' size='sm' type='button' onClick={() => setIsCallerDrawerOpen(true)}>{formData.assignedTo ? 'Change' : 'Select'}</Button>
                                    </div>
                                </div>
                                <p className="mt-1 text-xs text-gray-500">Choose a caller responsible for this task.</p>
                            </FormField>
                        </div>
                    </div>

                    {/* Assign Leads - full width */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-3">
                            <FormField label="Assign Leads" htmlFor="leads">
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setIsLeadsDrawerOpen(true)}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsLeadsDrawerOpen(true); }}
                                    className={`w-full flex items-center justify-between gap-3 rounded-lg border ${(formData.leadIds?.length || 0) > 0 ? 'border-gray-200' : 'border-dashed border-gray-300'} bg-white px-3 py-2 shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/40`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`h-10 w-10 rounded-full ${(formData.leadIds?.length || 0) > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'} flex items-center justify-center text-sm font-semibold`}>
                                            {(formData.leadIds?.length || 0) > 0 ? (formData.leadIds?.length || 0) : '+'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {(formData.leadIds?.length || 0) > 0 ? (
                                                <div className="truncate text-sm font-medium text-gray-900">{formData.leadIds?.length} lead(s) selected</div>
                                            ) : (
                                                <div className="text-sm text-gray-500">Select one or more leads</div>
                                            )}
                                            <div className="text-xs text-gray-500">These leads will be included in this task.</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {(formData.leadIds?.length || 0) > 0 && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                type="button"
                                                onClick={() => setFormData({ ...formData, leadIds: [] })}
                                            >
                                                Clear
                                            </Button>
                                        )}
                                        <Button variant='outline' size='sm' type='button' onClick={() => setIsLeadsDrawerOpen(true)}>{(formData.leadIds?.length || 0) > 0 ? 'Change' : 'Select'}</Button>
                                    </div>
                                </div>
                            </FormField>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Target Count" htmlFor="targetCount"><FormInput id="targetCount" name="targetCount" type="number" placeholder="e.g., 50" value={formData.targetCount as any || ''} onChange={(e) => setFormData({ ...formData, targetCount: Number(e.target.value) })} /></FormField>
                        <FormField label="Due Date & Time" htmlFor="dueAt"><input id="dueAt" name="dueAt" type="datetime-local" className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" value={formatDateTimeLocal(formData.dueAt)} onChange={(e) => setFormData({ ...formData, dueAt: e.target.value })} /></FormField>
                    </div>
                    <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200"><Button type="button" variant="outline" onClick={() => setIsDrawerOpen(false)}>Cancel</Button><Button type="submit" variant="primary">{currentTaskId ? 'Save Changes' : 'Create Task'}</Button></div>
                </form>
            </Drawer>

            {/* Select Caller Drawer */}
            <SelectCallerDrawer
                isOpen={isCallerDrawerOpen}
                onClose={() => setIsCallerDrawerOpen(false)}
                onSelect={(u) => {
                    setFormData({ ...formData, assignedTo: u._id, assignedToName: u.name, assignedToEmail: u.email });
                    setIsCallerDrawerOpen(false);
                }}
                selectedId={formData.assignedTo}
            />

            {/* Select Leads Drawer */}
            <SelectLeadsDrawer
                isOpen={isLeadsDrawerOpen}
                onClose={() => setIsLeadsDrawerOpen(false)}
                selectedIds={formData.leadIds || []}
                onApply={(ids, leadsData) => {
                    setFormData({ ...formData, leadIds: ids });
                    setSelectedLeadsData(leadsData);
                    setIsLeadsDrawerOpen(false);
                }}
                onShowSelected={(leadsData, selectedIds) => {
                    console.log('onShowSelected called with leads data:', leadsData);
                    console.log('onShowSelected called with selected IDs:', selectedIds);
                    console.log('Current formData.leadIds:', formData.leadIds);
                    setSelectedLeadsData(leadsData);
                    setCurrentSelectedIds(selectedIds);
                    setShowSelectedLeadsModal(true);
                }}
            />

            {/* Selected Leads Modal */}
            <SelectedLeadsModal
                isOpen={showSelectedLeadsModal}
                onClose={() => setShowSelectedLeadsModal(false)}
                selected={currentSelectedIds}
                leads={selectedLeadsData}
                onRemove={(id) => {
                    console.log('Removing lead:', id);
                    const updatedIds = currentSelectedIds.filter(leadId => leadId !== id);
                    const updatedLeadsData = selectedLeadsData.filter(lead => lead._id !== id);
                    console.log('Updated IDs:', updatedIds);
                    console.log('Updated leads data:', updatedLeadsData);
                    setCurrentSelectedIds(updatedIds);
                    setSelectedLeadsData(updatedLeadsData);
                }}
                onApply={() => {
                    // Update formData with the current selection
                    setFormData({ ...formData, leadIds: currentSelectedIds });
                    setShowSelectedLeadsModal(false);
                }}
            />

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={isConfirmDialogOpen}
                onClose={() => setIsConfirmDialogOpen(false)}
                onConfirm={handleDeleteUser}
                title="Delete Task"
                message={`Are you sure you want to delete "${taskToDelete?.title || 'Untitled Task'}"? This action cannot be undone.`}
                confirmText="Delete"
                type="danger"
            />
        </div>
    );
};


export default TasksManagement;

// Local component: Select Caller Drawer
const SelectCallerDrawer: React.FC<{ isOpen: boolean; onClose: () => void; onSelect: (u: any) => void; selectedId?: string }> = ({ isOpen, onClose, onSelect, selectedId }) => {
    const { users, usersLoading, getUsers } = useUsers();
    const [search, setSearch] = useState('');
    useEffect(() => {
        if (isOpen) {
            getUsers({ role: 'caller', isActive: true, sortBy: 'createdAt:desc' } as any);
        }
    }, [isOpen]);
    useEffect(() => {
        const h = setTimeout(() => {
            if (!isOpen) return;
            const q = search.trim();
            if (q.length === 0) return; // avoid unnecessary/invalid call with empty query
            // use supported filter keys
            getUsers({ role: 'caller', isActive: true, name: q } as any);
        }, 400);
        return () => clearTimeout(h);
    }, [search, isOpen]);
    return (
        <Drawer isOpen={isOpen} onClose={onClose} title="Select Caller" size="lg">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Search Callers</label>
                    <input className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="border rounded-md divide-y">
                    {(usersLoading ? Array.from({ length: 5 }) : users || []).map((u: any, idx: number) => (
                        <div
                            key={u?._id || idx}
                            className={`p-3 flex items-center justify-between hover:bg-gray-50 cursor-pointer ${selectedId && u?._id === selectedId ? 'bg-blue-50' : ''}`}
                            onClick={() => onSelect(u)}
                        >
                            <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                                    {(u?.name || ' ')?.split(' ').map((p: string) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-gray-900">{u?.name || '—'}</div>
                                    <div className="text-xs text-gray-500">{u?.email || '—'}</div>
                                </div>
                            </div>
                            {selectedId && u?._id === selectedId ? (
                                <span className="text-xs font-medium text-primary">Selected</span>
                            ) : (
                                <Button variant="outline" size="sm" type="button" onClick={() => onSelect(u)}>Select</Button>
                            )}
                        </div>
                    ))}
                    {!usersLoading && (!users || users.length === 0) && (
                        <div className="p-4 text-sm text-gray-500">No callers found</div>
                    )}
                </div>
            </div>
        </Drawer>
    );
};

// Local component: Selected Leads Modal
const SelectedLeadsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    selected: string[];
    leads: any[];
    onRemove: (id: string) => void;
    onApply: () => void;
}> = ({ isOpen, onClose, selected, leads, onRemove, onApply }) => {
    console.log('SelectedLeadsModal rendered with:');
    console.log('Selected IDs:', selected);
    console.log('Leads data:', leads);
    console.log('Filtered selected leads:', leads.filter((l: any) => selected.includes(l._id)));

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={`Selected Leads (${selected.length})`}
            size="md"
        >
            <div className="space-y-4">
                {selected.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <UserIcon size={48} className="mx-auto mb-4 text-gray-300" />
                        <p>No leads selected</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="text-sm text-gray-600 mb-4">
                            You have selected {selected.length} lead{selected.length !== 1 ? 's' : ''} for this task.
                        </div>
                        <div className="border rounded-md divide-y max-h-[400px] overflow-auto">
                            {leads
                                .filter((l: any) => selected.includes(l._id))
                                .map((lead: any) => (
                                    <div key={lead._id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <UserIcon size={16} className="text-blue-600" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                                                <div className="text-xs text-gray-500">
                                                    {lead.phoneNumber}{lead.email ? ` • ${lead.email}` : ''}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-gray-500">{lead.status}</span>
                                            <button
                                                onClick={() => onRemove(lead._id)}
                                                className="p-1 rounded-full text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors"
                                                title="Remove from selection"
                                            >
                                                <XCircleIcon size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button
                        variant="outline"
                        onClick={onClose}
                    >
                        Close
                    </Button>
                    {selected.length > 0 && (
                        <Button
                            variant="primary"
                            onClick={onApply}
                        >
                            Apply Selection
                        </Button>
                    )}
                </div>
            </div>
        </Drawer>
    );
};

// Local component: Select Leads Drawer (multi-select)
const SelectLeadsDrawer: React.FC<{ isOpen: boolean; onClose: () => void; selectedIds: string[]; onApply: (ids: string[], leadsData: any[]) => void; onShowSelected: (leadsData: any[], selectedIds: string[]) => void }> = ({ isOpen, onClose, selectedIds, onApply, onShowSelected }) => {
    const { data, fetch } = useLeads();
    const [selected, setSelected] = useState<string[]>(selectedIds || []);
    const [limit, setLimit] = useState<number>(10);
    const [searchQuery, setSearchQuery] = useState<string>('');
    // searchQuery is used for state management in the SelectLeadsDrawer component
    // Suppress unused variable warning - searchQuery is used for state management
    void searchQuery;

    // Store all selected leads data separately from current filtered view
    const [allSelectedLeadsData, setAllSelectedLeadsData] = useState<any[]>([]);

    const leads = (data as any)?.results || [];

    // Update selected IDs when props change and clear search when drawer opens
    useEffect(() => {
        setSelected(selectedIds || []);
        if (isOpen) {
            setSearchQuery(''); // Clear search when drawer opens
        }
    }, [selectedIds, isOpen]);

    // Initialize allSelectedLeadsData when drawer opens with existing selectedIds
    useEffect(() => {
        console.log('useEffect triggered - isOpen:', isOpen, 'selectedIds:', selectedIds, 'leads.length:', leads.length);
        if (isOpen && selectedIds && selectedIds.length > 0 && leads.length > 0) {
            const matchingLeads = leads.filter((l: any) => selectedIds.includes(l._id));
            console.log('Found matching leads:', matchingLeads.length, 'out of', selectedIds.length, 'selected');
            if (matchingLeads.length > 0) {
                // Only set if allSelectedLeadsData is empty to prevent overwriting existing data
                setAllSelectedLeadsData(current => {
                    if (current.length === 0) {
                        console.log('Set allSelectedLeadsData to:', matchingLeads);
                        return matchingLeads;
                    } else {
                        console.log('allSelectedLeadsData already has data, keeping existing:', current.length, 'items');
                        return current;
                    }
                });
            }
        }
    }, [isOpen, selectedIds, leads]);

    // Initial load on open
    useEffect(() => {
        if (isOpen) {
            fetch({ page: 1, limit, sortBy: 'updatedAt:desc', unassigned: true } as any);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, limit]);

    const handleSearch = useCallback((query: string) => {
        if (!isOpen) return;
        const q = query.trim();

        // Update search state
        setSearchQuery(q);

        console.log('Search query:', q, 'Length:', q.length);

        // If search is empty, fetch without search parameter
        if (q.length === 0) {
            console.log('Search cleared - fetching without search parameter');
            fetch({ page: 1, limit, sortBy: 'updatedAt:desc', unassigned: true } as any);
        } else {
            // If search has content, include search parameter
            console.log('Search with query - fetching with search parameter:', q);
            fetch({ page: 1, limit, search: q, unassigned: true } as any);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, limit]); // Remove fetch from dependencies to prevent infinite loop

    const handleLimitChange = useCallback((newLimit: number) => {
        setLimit(newLimit);
        fetch({ page: 1, limit: newLimit, sortBy: 'updatedAt:desc', unassigned: true } as any);
    }, [fetch]);

    const toggle = (id: string) => {
        setSelected((prev) => {
            const newSelected = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];

            console.log('Toggle lead:', id, 'Was selected:', prev.includes(id), 'Now selected:', !prev.includes(id));

            // Update allSelectedLeadsData when selection changes
            if (prev.includes(id)) {
                // Removing from selection
                console.log('Removing lead from allSelectedLeadsData:', id);
                setAllSelectedLeadsData(current => {
                    const updated = current.filter(lead => lead._id !== id);
                    console.log('Updated allSelectedLeadsData after removal:', updated.length);
                    return updated;
                });
            } else {
                // Adding to selection - find the lead in current visible leads
                const leadToAdd = leads.find((l: any) => l._id === id);
                if (leadToAdd) {
                    console.log('Adding lead to allSelectedLeadsData:', leadToAdd);
                    setAllSelectedLeadsData(current => {
                        // Check if lead already exists to prevent duplicates
                        const alreadyExists = current.some(lead => lead._id === id);
                        if (alreadyExists) {
                            console.log('Lead already exists in allSelectedLeadsData, skipping:', id);
                            return current;
                        }
                        const updated = [...current, leadToAdd];
                        console.log('Updated allSelectedLeadsData after addition:', updated.length);
                        return updated;
                    });
                } else {
                    console.log('Lead not found in current leads:', id);
                }
            }

            return newSelected;
        });
    };

    // Ensure allSelectedLeadsData only contains unique leads
    const getUniqueSelectedLeads = useCallback(() => {
        const uniqueLeads = allSelectedLeadsData.reduce((acc: any[], lead: any) => {
            if (!acc.find(l => l._id === lead._id)) {
                acc.push(lead);
            }
            return acc;
        }, [] as any[]);
        return uniqueLeads;
    }, [allSelectedLeadsData]);

    // Clear selected leads data and search when drawer is closed
    const handleClose = () => {
        setAllSelectedLeadsData([]);
        setSearchQuery(''); // Clear search state
        onClose();
    };

    return (
        <Drawer isOpen={isOpen} onClose={handleClose} title="Select Leads" size="lg">
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField label="Search Leads" htmlFor="lead-search">
                        <SearchInput
                            placeholder="Search by name, phone, or email..."
                            onSearch={handleSearch}
                            debounceTime={400}
                        />
                    </FormField>

                    <FormField label="Results per page" htmlFor="limit-select">
                        <Select
                            value={limit.toString()}
                            onValueChange={(value: string) => handleLimitChange(Number(value))}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select limit" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="5">5 per page</SelectItem>
                                <SelectItem value="10">10 per page</SelectItem>
                                <SelectItem value="20">20 per page</SelectItem>
                                <SelectItem value="50">50 per page</SelectItem>
                                <SelectItem value="100">100 per page</SelectItem>
                            </SelectContent>
                        </Select>
                    </FormField>
                </div>

                <div className="border rounded-md divide-y max-h-[420px] overflow-auto">
                    {leads.map((l: any) => (
                        <label key={l._id} className="p-3 flex items-center justify-between hover:bg-gray-50 cursor-pointer">
                            <div className="flex items-center gap-3">
                                <input type="checkbox" className="h-4 w-4" checked={selected.includes(l._id)} onChange={() => toggle(l._id)} />
                                <div>
                                    <div className="text-sm font-medium text-gray-900">{l.name}</div>
                                    <div className="text-xs text-gray-500">{l.phoneNumber}{l.email ? ` • ${l.email}` : ''}</div>
                                </div>
                            </div>
                            <span className="text-xs text-gray-500">{l.status}{l.callStatus ? ` • ${l.callStatus}` : ''}</span>
                        </label>
                    ))}
                    {leads.length === 0 && (
                        <div className="p-4 text-sm text-gray-500">No leads found</div>
                    )}
                </div>

                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        <div>Selected: {selected.length}</div>
                        <div className="text-xs text-gray-500">
                            Showing {leads.length} of {(data as any)?.totalResults || 0} leads
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {selected.length > 0 && (
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => {
                                    console.log('View Selected clicked');
                                    console.log('Selected IDs:', selected);
                                    const uniqueLeads = getUniqueSelectedLeads();
                                    console.log('Unique selected leads data:', uniqueLeads);
                                    console.log('Current visible leads:', leads);
                                    // Use unique leads to prevent duplicates
                                    onShowSelected(uniqueLeads, selected);
                                }}
                            >
                                View Selected ({selected.length})
                            </Button>
                        )}
                        <Button variant="outline" type="button" onClick={() => {
                            setSelected([]);
                            setAllSelectedLeadsData([]);
                            setSearchQuery(''); // Clear search state
                        }}>Clear</Button>
                        <Button variant="primary" type="button" onClick={() => {
                            // Use unique leads to prevent duplicates
                            const uniqueLeads = getUniqueSelectedLeads();
                            onApply(selected, uniqueLeads);
                            // Clear search state after successful apply
                            setSearchQuery('');
                        }}>Apply</Button>
                    </div>
                </div>
            </div>
        </Drawer>
    );
};


