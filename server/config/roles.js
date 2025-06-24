// server/config/roles.js
const roles = {
    ADMIN: 'admin',
    USER: 'user',
    DELIVERY: 'delivery',
    MANAGER: 'manager',
    KITCHEN: 'kitchen'
  };
  
  const permissions = {
    // Order permissions
    ORDER_CREATE: 'order:create',
    ORDER_READ: 'order:read',
    ORDER_UPDATE: 'order:update',
    ORDER_DELETE: 'order:delete',
    
    // Menu permissions
    MENU_CREATE: 'menu:create',
    MENU_READ: 'menu:read',
    MENU_UPDATE: 'menu:update',
    MENU_DELETE: 'menu:delete',
    
    // User permissions
    USER_CREATE: 'user:create',
    USER_READ: 'user:read',
    USER_UPDATE: 'user:update',
    USER_DELETE: 'user:delete',
    
    // Promotion permissions
    PROMOTION_CREATE: 'promotion:create',
    PROMOTION_READ: 'promotion:read',
    PROMOTION_UPDATE: 'promotion:update',
    PROMOTION_DELETE: 'promotion:delete',
    
    // Delivery permissions
    DELIVERY_ASSIGN: 'delivery:assign',
    DELIVERY_UPDATE: 'delivery:update',
    
    // Analytics permissions
    ANALYTICS_VIEW: 'analytics:view',
    ANALYTICS_EXPORT: 'analytics:export',
    
    // Settings permissions
    SETTINGS_UPDATE: 'settings:update'
  };
  
  const rolePermissions = {
    [roles.ADMIN]: Object.values(permissions),
    [roles.MANAGER]: [
      permissions.ORDER_READ,
      permissions.ORDER_UPDATE,
      permissions.MENU_READ,
      permissions.MENU_UPDATE,
      permissions.USER_READ,
      permissions.PROMOTION_CREATE,
      permissions.PROMOTION_READ,
      permissions.PROMOTION_UPDATE,
      permissions.DELIVERY_ASSIGN,
      permissions.DELIVERY_UPDATE,
      permissions.ANALYTICS_VIEW
    ],
    [roles.KITCHEN]: [
      permissions.ORDER_READ,
      permissions.ORDER_UPDATE,
      permissions.MENU_READ
    ],
    [roles.DELIVERY]: [
      permissions.ORDER_READ,
      permissions.ORDER_UPDATE,
      permissions.DELIVERY_UPDATE
    ],
    [roles.USER]: [
      permissions.ORDER_CREATE,
      permissions.MENU_READ,
      permissions.PROMOTION_READ
    ]
  };
  
  module.exports = {
    roles,
    permissions,
    rolePermissions,
    
    // Helper to check if role has permission
    hasPermission: (role, permission) => {
      return rolePermissions[role] && rolePermissions[role].includes(permission);
    }
  };