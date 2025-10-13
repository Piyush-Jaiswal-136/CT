import Joi from 'joi';

const objectId = (value, helpers) => {
    if (!/^[a-fA-F0-9]{24}$/.test(value)) {
        return helpers.message('"{#label}" must be a valid id');
    }
    return value;
};

export const createLead = {
    body: Joi.object().keys({
        name: Joi.string().trim().required(),
        phoneNumber: Joi.string().trim().required(),
        email: Joi.string().email().allow(null, ''),
        campus: Joi.string().trim().allow(null, ''),
        status: Joi.string().trim().required(),
        remark: Joi.string().trim().allow(null, ''),
        callStatus: Joi.string().trim().required(),
        lastContactedAt: Joi.date().allow(null),
        metadata: Joi.object().unknown(true).allow(null),
        assignedTo: Joi.string().trim().allow(null, ''),
        assignedToName: Joi.string().trim().allow(null, ''),
        assignedToEmail: Joi.string().email().allow(null, ''),
        source: Joi.string().trim().allow(null, ''),
        priority: Joi.number().integer().min(0).max(3).default(0),
    }),
};

export const getLeads = {
    query: Joi.object().keys({
        search: Joi.string().trim().allow('', null),
        status: Joi.string().trim().allow('', null),
        callStatus: Joi.string().trim().allow('', null),
        assignedTo: Joi.string().trim().allow('', null),
        source: Joi.string().trim().allow('', null),
        unassigned: Joi.boolean().allow('true', 'false', true, false),
        sortBy: Joi.string().trim().allow('', null),
        page: Joi.number().integer().min(1),
        limit: Joi.number().integer().min(1).max(100),
    })
};

export const getLead = {
    params: Joi.object().keys({ leadId: Joi.string().custom(objectId) }),
};

export const updateLead = {
    params: Joi.object().keys({ leadId: Joi.string().custom(objectId) }),
    body: Joi.object().keys({
        name: Joi.string().trim(),
        phoneNumber: Joi.string().trim(),
        email: Joi.string().email().allow(null, ''),
        campus: Joi.string().trim().allow(null, ''),
        status: Joi.string().trim(),
        remark: Joi.string().trim().allow(null, ''),
        callStatus: Joi.string().trim(),
        lastContactedAt: Joi.date().allow(null),
        metadata: Joi.object().unknown(true).allow(null),
        assignedTo: Joi.string().trim().allow(null, ''),
        assignedToName: Joi.string().trim().allow(null, ''),
        assignedToEmail: Joi.string().email().allow(null, ''),
        source: Joi.string().trim().allow(null, ''),
        priority: Joi.number().integer().min(0).max(3),
    }).min(1),
};

export const deleteLead = {
    params: Joi.object().keys({ leadId: Joi.string().custom(objectId) }),
};

export const updateStatus = {
    params: Joi.object().keys({ leadId: Joi.string().custom(objectId) }),
    body: Joi.object().keys({ status: Joi.string().trim().required(), remark: Joi.string().trim().allow('', null) })
};

export const updateCallStatus = {
    params: Joi.object().keys({ leadId: Joi.string().custom(objectId) }),
    body: Joi.object().keys({ callStatus: Joi.string().trim().required() })
};

export const syncUpload = {
    body: Joi.object().keys({
        leads: Joi.array().items(Joi.object().keys({
            id: Joi.string().required(),
            name: Joi.string().required(),
            phoneNumber: Joi.string().required(),
            email: Joi.string().allow(null, ''),
            campus: Joi.string().allow(null, ''),
            status: Joi.string().required(),
            remark: Joi.string().allow(null, ''),
            callStatus: Joi.string().required(),
            createdAt: Joi.string().required(),
            updatedAt: Joi.string().required(),
            lastContactedAt: Joi.string().allow(null, ''),
            metadata: Joi.object().unknown(true).allow(null),
            assignedTo: Joi.string().allow(null, ''),
            assignedToName: Joi.string().allow(null, ''),
            assignedToEmail: Joi.string().email().allow(null, ''),
            source: Joi.string().allow(null, ''),
            priority: Joi.number().integer().min(0).max(3).allow(null)
        })).required()
    })
};

export const syncPull = {
    query: Joi.object().keys({ since: Joi.string().required(), limit: Joi.number().integer().min(1).max(100).default(100) })
};

export default {
    createLead,
    getLeads,
    getLead,
    updateLead,
    deleteLead,
    updateStatus,
    updateCallStatus,
    syncUpload,
    syncPull,
};


