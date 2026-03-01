const ROLE_HIERARCHY = {
  customer: 0,
  fulfillment_officer: 1,
  product_admin: 2,
  super_admin: 3
};

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    const hasRole = roles.some(role => {
      if (role === req.user.role) return true;
      if (ROLE_HIERARCHY[req.user.role] >= ROLE_HIERARCHY[role]) return true;
      return false;
    });
    if (!hasRole) return res.status(403).json({ error: 'Insufficient permissions' });
    next();
  };
}

const isAdmin = requireRole('product_admin');
const isSuperAdmin = requireRole('super_admin');
const isOfficer = requireRole('fulfillment_officer');
const isAnyAdmin = requireRole('product_admin');

module.exports = { requireRole, isAdmin, isSuperAdmin, isOfficer, isAnyAdmin };
