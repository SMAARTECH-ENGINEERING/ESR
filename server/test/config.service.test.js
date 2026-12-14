require('./helpers/setup');
const test = require('node:test');
const assert = require('node:assert/strict');
const { getAppConfig, getMenuForRole } = require('../src/modules/config/config.service');

const paths = (menu) => menu.flatMap((i) => [i.path, ...(i.children || []).map((c) => c.path)]).filter(Boolean);

test('app config exposes branding, login content and enum labels', () => {
  const cfg = getAppConfig();
  assert.ok(cfg.brand.name);
  assert.ok(cfg.login.slides.length > 0);
  assert.deepEqual(cfg.roles.map((r) => r.value), ['admin', 'control_room']);
  assert.deepEqual(cfg.tankStatuses.map((s) => s.value), ['online', 'offline', 'inactive']);
  assert.equal(cfg.menu, undefined);
});

test('admin menu includes admin-only screens', () => {
  const p = paths(getMenuForRole('admin'));
  for (const path of ['/admin/dashboard', '/admin/tanks', '/admin/users', '/admin/iwcrcm', '/admin/reports/daily']) {
    assert.ok(p.includes(path), `${path} missing`);
  }
});

test('control_room menu hides admin-only screens', () => {
  const menu = getMenuForRole('control_room');
  const p = paths(menu);
  assert.deepEqual(menu.map((i) => i.key), ['live-monitoring', 'reports', 'profile']);
  for (const path of ['/admin/dashboard', '/admin/tanks', '/admin/users', '/admin/iwcrcm', '/admin/data']) {
    assert.ok(!p.includes(path), `${path} should be hidden`);
  }
});

test('role lists are not sent to the client and unknown roles get nothing role-gated', () => {
  const flat = getMenuForRole('admin').flatMap((i) => [i, ...(i.children || [])]);
  assert.ok(flat.every((i) => !('roles' in i)));
  assert.deepEqual(getMenuForRole('nobody'), []);
});
