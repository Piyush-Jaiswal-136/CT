import catchAsync from '../utils/catchAsync.js';
import { sendCreated, sendNoContent, sendSuccess } from '../utils/response.utils.js';
import * as taskService from '../services/task.service.js';
import { logActivity, logUpdate } from '../middlewares/activityLog.middleware.js';

export const create = catchAsync(async (req, res) => {
    const payload = { ...req.body, createdBy: req.user?._id };
    const doc = await taskService.createTask(payload);
    await logActivity(req, { action: 'create', targetModel: 'Task', targetId: doc._id, targetName: doc.title, description: `Created task: ${doc.title}` });
    sendCreated(res, doc, 'Task created successfully');
});

export const list = catchAsync(async (req, res) => {
    const data = await taskService.queryTasks(req.query, req.query);
    sendSuccess(res, data, 'Tasks fetched successfully');
});

export const get = catchAsync(async (req, res) => {
    const doc = await taskService.getTaskById(req.params.taskId);
    sendSuccess(res, doc, 'Task fetched successfully');
});

export const update = catchAsync(async (req, res) => {
    const before = await taskService.getTaskById(req.params.taskId);
    const doc = await taskService.updateTaskById(req.params.taskId, req.body);
    await logUpdate(req, 'Task', doc._id, before?.toObject?.() || before, doc.toObject?.() || doc, doc.title);
    sendSuccess(res, doc, 'Task updated successfully');
});

export const remove = catchAsync(async (req, res) => {
    const before = await taskService.getTaskById(req.params.taskId);
    await taskService.deleteTaskById(req.params.taskId);
    if (before) {
        await logActivity(req, { action: 'delete', targetModel: 'Task', targetId: before._id, targetName: before.title, description: `Deleted task: ${before.title}` });
    }
    sendNoContent(res);
});

export const setStatus = catchAsync(async (req, res) => {
    const doc = await taskService.setTaskStatus(req.params.taskId, req.body.status);
    await logActivity(req, { action: 'update', targetModel: 'Task', targetId: doc._id, targetName: doc.title, description: `Set task status: ${doc.status}` });
    sendSuccess(res, doc, 'Task status updated');
});

export const incrementProgress = catchAsync(async (req, res) => {
    const doc = await taskService.incrementProgress(req.params.taskId, req.body.by);
    await logActivity(req, { action: 'update', targetModel: 'Task', targetId: doc._id, targetName: doc.title, description: `Incremented task progress by ${req.body.by || 1}` });
    sendSuccess(res, doc, 'Task progress updated');
});

export const getMyTasks = catchAsync(async (req, res) => {
    const data = await taskService.getTasksAssignedToUser(req.user._id);
    sendSuccess(res, data, 'My tasks fetched successfully');
});

export default { create, list, get, update, remove, setStatus, incrementProgress, getMyTasks };


