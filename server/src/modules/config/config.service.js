const content = require('../../config/appContent');

// Public: branding, login screen text, footer and enum labels
const getAppConfig = () => ({
  brand: content.brand,
  login: content.login,
  footer: content.footer,
  roles: content.roles,
  tankStatuses: content.tankStatuses,
});

const stripRoles = ({ roles, ...item }) => item;

// Menu items visible to `role` (role lists are never sent to the client)
const getMenuForRole = (role, menu = content.menu) =>
  menu
    .filter((item) => !item.roles || item.roles.includes(role))
    .map((item) => {
      const visible = stripRoles(item);
      if (item.children) visible.children = getMenuForRole(role, item.children);
      return visible;
    });

module.exports = { getAppConfig, getMenuForRole };
