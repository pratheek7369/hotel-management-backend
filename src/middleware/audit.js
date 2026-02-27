const { getAll } = require('../config/database');

const auditLog = async (action, entityType, entityId, performedBy, oldValues, newValues, details) => {
    try {
        const { runQuery } = require('../config/database');
        
        await runQuery(
            `INSERT INTO audit_logs (action, entityType, entityId, performedBy, oldValues, newValues, details)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                action,
                entityType,
                entityId,
                performedBy || null,
                JSON.stringify(oldValues || {}),
                JSON.stringify(newValues || {}),
                details || null
            ]
        );
    } catch (error) {
        console.error('Error logging audit trail:', error);
    }
};

const auditLogMiddleware = (req, res, next) => {
    req.auditLog = auditLog;
    next();
};

module.exports = {
    auditLog,
    auditLogMiddleware
};
