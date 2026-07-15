import AuditLog from '../models/AuditLog.js';

export const logAdminAction = (action, getTarget = () => ({})) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
      if (res.statusCode < 400 && req.user?.role === 'admin') {
        const target = getTarget(req, body);
        await AuditLog.create({
          admin: req.user._id,
          action,
          target: target.name || '',
          targetId: target.id,
          details: target.details || '',
          ipAddress: req.ip,
        });
      }
      return originalJson(body);
    };
    next();
  };
};
