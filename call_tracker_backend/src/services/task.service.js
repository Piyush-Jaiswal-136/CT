import httpStatus from 'http-status';
import { Task, Lead } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export const createTask = async (body) => {
    const doc = await Task.create(body);

    // Assign leads to the task performer
    if (doc.leadIds && doc.leadIds.length > 0 && doc.assignedTo) {
        try {
            await Lead.updateMany(
                { _id: { $in: doc.leadIds } },
                {
                    $set: {
                        assignedTo: doc.assignedTo,
                        assignedToName: doc.assignedToName,
                        assignedToEmail: doc.assignedToEmail
                    }
                }
            );
            console.log(`Assigned ${doc.leadIds.length} leads to user ${doc.assignedToName} (${doc.assignedToEmail})`);
        } catch (error) {
            console.error('Error assigning leads to task performer:', error);
            // Don't throw error here as task creation was successful
            // The leads assignment is a secondary operation
        }
    }

    return doc;
};

export const queryTasks = async (filter, options) => {
    const { page = 1, limit = 10, sortBy = 'createdAt:desc' } = options || {};
    const [field, order] = sortBy.split(':');
    const sort = { [field]: order === 'asc' ? 1 : -1 };
    const query = {};
    if (filter?.assignedTo) query.assignedTo = filter.assignedTo;
    if (filter?.status) query.status = filter.status;
    if (filter?.search) query.title = { $regex: filter.search, $options: 'i' };
    const skip = (Number(page) - 1) * Number(limit);
    const [results, total] = await Promise.all([
        Task.find(query).sort(sort).skip(skip).limit(Number(limit)),
        Task.countDocuments(query),
    ]);
    return { results, page: Number(page), limit: Number(limit), totalResults: total, totalPages: Math.ceil(total / Number(limit) || 1) };
};

export const getTaskById = async (id) => Task.findById(id);

export const updateTaskById = async (id, updateBody) => {
    const doc = await getTaskById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Task not found');

    // Store old leadIds for cleanup
    const oldLeadIds = doc.leadIds || [];
    const oldAssignedTo = doc.assignedTo;

    Object.assign(doc, updateBody);
    await doc.save();

    // Handle lead reassignment if assignedTo or leadIds changed
    const newLeadIds = doc.leadIds || [];
    const newAssignedTo = doc.assignedTo;

    if (newAssignedTo && (newLeadIds.length > 0 || oldLeadIds.length > 0)) {
        try {
            // Remove assignment from old leads that are no longer in the task
            if (oldLeadIds.length > 0) {
                const leadsToUnassign = oldLeadIds.filter(leadId => !newLeadIds.includes(leadId));
                if (leadsToUnassign.length > 0) {
                    await Lead.updateMany(
                        { _id: { $in: leadsToUnassign } },
                        {
                            $unset: {
                                assignedTo: 1,
                                assignedToName: 1,
                                assignedToEmail: 1
                            }
                        }
                    );
                    console.log(`Unassigned ${leadsToUnassign.length} leads from previous task assignment`);
                }
            }

            // Assign new leads to the task performer
            if (newLeadIds.length > 0) {
                await Lead.updateMany(
                    { _id: { $in: newLeadIds } },
                    {
                        $set: {
                            assignedTo: doc.assignedTo,
                            assignedToName: doc.assignedToName,
                            assignedToEmail: doc.assignedToEmail
                        }
                    }
                );
                console.log(`Assigned ${newLeadIds.length} leads to user ${doc.assignedToName} (${doc.assignedToEmail})`);
            }
        } catch (error) {
            console.error('Error updating lead assignments:', error);
            // Don't throw error here as task update was successful
        }
    }

    return doc;
};

export const deleteTaskById = async (id) => {
    const doc = await getTaskById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Task not found');

    // Unassign leads when task is deleted
    if (doc.leadIds && doc.leadIds.length > 0) {
        try {
            await Lead.updateMany(
                { _id: { $in: doc.leadIds } },
                {
                    $unset: {
                        assignedTo: 1,
                        assignedToName: 1,
                        assignedToEmail: 1
                    }
                }
            );
            console.log(`Unassigned ${doc.leadIds.length} leads from deleted task`);
        } catch (error) {
            console.error('Error unassigning leads from deleted task:', error);
            // Don't throw error here as task deletion should proceed
        }
    }

    await doc.deleteOne();
    return true;
};

export const setTaskStatus = async (id, status) => {
    const doc = await getTaskById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Task not found');
    doc.status = status;
    await doc.save();
    return doc;
};

export const incrementProgress = async (id, by = 1) => {
    const doc = await getTaskById(id);
    if (!doc) throw new ApiError(httpStatus.NOT_FOUND, 'Task not found');
    doc.completedCount = Math.max(0, (doc.completedCount || 0) + by);
    if (doc.totalCount && doc.completedCount >= doc.totalCount) {
        doc.status = 'COMPLETED';
    } else if (doc.completedCount > 0) {
        doc.status = 'IN_PROGRESS';
    }
    await doc.save();
    return doc;
};

export const getTasksAssignedToUser = async (userId) => {
    const tasks = await Task.find({ assignedTo: userId })
        .sort({ createdAt: -1 })
        .populate('leadIds', 'name phoneNumber status callStatus')
        .lean();

    return tasks.map(task => ({
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status.toLowerCase(),
        priority: task.priority || 0,
        leadId: task.leadIds && task.leadIds.length > 0 ? task.leadIds[0]._id : null,
        dueAt: task.dueAt,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        completedCount: task.completedCount,
        totalCount: task.totalCount,
        leadIds: task.leadIds
    }));
};

export default {
    createTask,
    queryTasks,
    getTaskById,
    updateTaskById,
    deleteTaskById,
    setTaskStatus,
    incrementProgress,
    getTasksAssignedToUser,
};


