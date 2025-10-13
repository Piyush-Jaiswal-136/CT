import httpStatus from 'http-status';
import { Lead } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export const createLead = async (body) => {
    const doc = await Lead.create(body);
    return doc;
};

export const queryLeads = async (filter, options) => {
    const { page = 1, limit = 10, sortBy = 'updatedAt:desc' } = options || {};
    const [sortField, sortOrder] = sortBy.split(':');
    const sort = { [sortField]: sortOrder === 'asc' ? 1 : -1 };
    const query = {};
    // Build search conditions
    const searchConditions = [];
    if (filter?.search) {
        searchConditions.push({
            $or: [
                { name: { $regex: filter.search, $options: 'i' } },
                { phoneNumber: { $regex: filter.search, $options: 'i' } },
                { email: { $regex: filter.search, $options: 'i' } },
                { company: { $regex: filter.search, $options: 'i' } },
            ]
        });
    }

    // Build unassigned conditions
    const unassignedConditions = [];
    if (filter?.unassigned === 'true' || filter?.unassigned === true) {
        unassignedConditions.push({
            $or: [
                { assignedTo: { $exists: false } },
                { assignedTo: null },
                { assignedTo: '' }
            ]
        });
    }

    // Combine all conditions with $and
    const allConditions = [];
    if (searchConditions.length > 0) allConditions.push(...searchConditions);
    if (unassignedConditions.length > 0) allConditions.push(...unassignedConditions);

    if (allConditions.length > 0) {
        query.$and = allConditions;
    }

    if (filter?.status) query.status = filter.status;
    if (filter?.callStatus) query.callStatus = filter.callStatus;
    if (filter?.assignedTo) query.assignedTo = filter.assignedTo;
    if (filter?.source) query.source = filter.source;

    const skip = (Number(page) - 1) * Number(limit);
    const [results, total] = await Promise.all([
        Lead.find(query).sort(sort).skip(skip).limit(Number(limit)),
        Lead.countDocuments(query),
    ]);
    return { results, page: Number(page), limit: Number(limit), totalResults: total, totalPages: Math.ceil(total / Number(limit) || 1) };
};

export const getLeadById = async (id) => {
    return Lead.findById(id);
};

export const updateLeadById = async (id, updateBody) => {
    const doc = await getLeadById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Lead not found');
    Object.assign(doc, updateBody);
    if (updateBody.callStatus === 'Called') {
        doc.lastContactedAt = new Date();
    }
    await doc.save();
    return doc;
};

export const deleteLeadById = async (id) => {
    const doc = await getLeadById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Lead not found');
    await doc.deleteOne();
    return true;
};

export const updateStatus = async (id, status, remark) => {
    const doc = await getLeadById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Lead not found');
    doc.status = status;
    if (remark) doc.remark = remark;
    await doc.save();
    return doc;
};

export const updateCallStatus = async (id, callStatus) => {
    const doc = await getLeadById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Lead not found');
    doc.callStatus = callStatus;
    if (callStatus === 'Called') {
        doc.lastContactedAt = new Date();
    }
    await doc.save();
    return doc;
};

export const syncUpload = async (items = []) => {
    // Upsert by client-provided id stored in metadata.clientId
    const results = [];
    for (const item of items) {
        const filter = { phoneNumber: item.phoneNumber, name: item.name };
        const update = {
            name: item.name,
            phoneNumber: item.phoneNumber,
            email: item.email ?? null,
            company: item.company ?? null,
            status: item.status,
            remark: item.remark ?? null,
            callStatus: item.callStatus,
            createdAt: new Date(item.createdAt),
            updatedAt: new Date(item.updatedAt),
            lastContactedAt: item.lastContactedAt ? new Date(item.lastContactedAt) : null,
            metadata: item.metadata ?? null,
            isSynced: true,
            syncedAt: new Date(),
        };
        const doc = await Lead.findOneAndUpdate(filter, update, { new: true, upsert: true, setDefaultsOnInsert: true });
        results.push(doc);
    }
    return { success: true, imported: results.length };
};

export const syncPull = async (since, limit = 100) => {
    const sinceDate = new Date(since);
    const results = await Lead.find({ updatedAt: { $gt: sinceDate } }).sort({ updatedAt: 1 }).limit(Number(limit));
    return { results };
};

export default {
    createLead,
    queryLeads,
    getLeadById,
    updateLeadById,
    deleteLeadById,
    updateStatus,
    updateCallStatus,
    syncUpload,
    syncPull,
};


