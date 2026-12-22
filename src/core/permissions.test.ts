import { describe, expect, it } from 'vitest';
import { can, homePathFor, rolesFor } from './permissions';

describe('permissions', () => {
  it('limits clerks to entries and day closing', () => {
    expect(can('clerk', 'entries.write')).toBe(true);
    expect(can('clerk', 'entries.import')).toBe(true);
    expect(can('clerk', 'closing.perform')).toBe(true);
    expect(can('clerk', 'dashboard.view')).toBe(false);
    expect(can('clerk', 'reconcile.manage')).toBe(false);
    expect(can('clerk', 'settings.manage')).toBe(false);
  });

  it('gives managers everything except billing and approvals', () => {
    expect(can('manager', 'reconcile.manage')).toBe(true);
    expect(can('manager', 'audit.view')).toBe(true);
    expect(can('manager', 'settings.manage')).toBe(true);
    expect(can('manager', 'billing.manage')).toBe(false);
    expect(can('manager', 'audit.approve')).toBe(false);
    expect(can('manager', 'closing.approveEdit')).toBe(false);
  });

  it('gives owners everything in the tenant but not the platform', () => {
    expect(can('owner', 'billing.manage')).toBe(true);
    expect(can('owner', 'closing.approveEdit')).toBe(true);
    expect(can('owner', 'platform.access')).toBe(false);
  });

  it('keeps super_admin in the platform area', () => {
    expect(can('super_admin', 'platform.access')).toBe(true);
    expect(can('super_admin', 'entries.write')).toBe(false);
  });

  it('denies when there is no role', () => {
    expect(can(null, 'entries.view')).toBe(false);
  });

  it('lists roles for a permission and home paths', () => {
    expect(rolesFor('billing.manage')).toEqual(['owner']);
    expect(homePathFor('clerk')).toBe('/app/entries');
    expect(homePathFor('owner')).toBe('/app');
    expect(homePathFor('super_admin')).toBe('/platform');
    expect(homePathFor(null)).toBe('/login');
  });
});
