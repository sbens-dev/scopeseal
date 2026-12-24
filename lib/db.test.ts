import { describe, expect, it } from 'vitest';
import { initSchema, openDatabase } from './db';

describe('SQLite schema', () => {
  it('initializes all tables and indexes with foreign keys enabled', () => {
    const db = openDatabase(':memory:');

    expect(db.pragma('foreign_keys', { simple: true })).toBe(1);
    const tables = db
      .prepare("select name from sqlite_master where type = 'table' order by name")
      .all()
      .map((row) => (row as { name: string }).name);
    expect(tables).toEqual(
      expect.arrayContaining([
        'workspaces',
        'users',
        'memberships',
        'change_orders',
        'change_order_items',
        'change_order_events',
      ]),
    );
    const indexes = db
      .prepare("select name from sqlite_master where type = 'index' and name like 'idx_%'")
      .all()
      .map((row) => (row as { name: string }).name);
    expect(indexes).toEqual(
      expect.arrayContaining([
        'idx_change_orders_workspace_created',
        'idx_change_orders_public_token',
        'idx_change_order_items_order_position',
        'idx_change_order_events_order_created',
      ]),
    );
    db.close();
  });

  it('is idempotent when initialized twice', () => {
    const db = openDatabase(':memory:');
    expect(() => initSchema(db)).not.toThrow();
    db.close();
  });

  it('enforces status, currency, amount, role, and event type constraints', () => {
    const db = openDatabase(':memory:');
    const now = '2026-01-01T00:00:00.000Z';
    db.prepare('insert into workspaces (id, name, created_at) values (?, ?, ?)').run(
      'w1',
      'Test',
      now,
    );
    db.prepare(
      'insert into change_orders (id, workspace_id, number, title, client_name, project_name, status, created_at, updated_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).run('co1', 'w1', 'CO-00000001', 'Title', 'Client', 'Project', 'draft', now, now);

    expect(() =>
      db.prepare('update change_orders set status = ? where id = ?').run('invalid', 'co1'),
    ).toThrow();
    expect(() =>
      db.prepare('update change_orders set currency = ? where id = ?').run('EUR', 'co1'),
    ).toThrow();
    expect(() =>
      db.prepare('update change_orders set total_cents = ? where id = ?').run(-1, 'co1'),
    ).toThrow();
    expect(() =>
      db
        .prepare(
          'insert into change_orders (id, workspace_id, number, title, client_name, project_name, created_at, updated_at) values (?, ?, ?, ?, ?, ?, ?, ?)',
        )
        .run('co2', 'w1', 'CO-00000001', 'Title', 'Client', 'Project', now, now),
    ).toThrow();
    expect(() =>
      db
        .prepare('insert into memberships (user_id, workspace_id, role) values (?, ?, ?)')
        .run('missing-user', 'w1', 'owner'),
    ).toThrow();

    db.prepare(
      'insert into users (id, email, password_hash, created_at) values (?, ?, ?, ?)',
    ).run('u1', 'u1@example.com', 'hash', now);
    expect(() =>
      db
        .prepare('insert into memberships (user_id, workspace_id, role) values (?, ?, ?)')
        .run('u1', 'w1', 'viewer'),
    ).toThrow();
    db.prepare('insert into memberships (user_id, workspace_id, role) values (?, ?, ?)').run(
      'u1',
      'w1',
      'owner',
    );
    expect(() =>
      db
        .prepare(
          'insert into change_order_items (id, change_order_id, position, description, quantity, unit_price_cents, line_total_cents) values (?, ?, ?, ?, ?, ?, ?)',
        )
        .run('i1', 'co1', 1, 'Bad qty', 0, 100, 0),
    ).toThrow();
    expect(() =>
      db
        .prepare(
          'insert into change_order_events (id, change_order_id, type, created_at) values (?, ?, ?, ?)',
        )
        .run('e1', 'co1', 'bogus', now),
    ).toThrow();

    db.prepare('delete from workspaces where id = ?').run('w1');
    expect(
      (db.prepare('select count(*) as count from change_orders').get() as { count: number }).count,
    ).toBe(0);
    db.close();
  });

  it('cascades deletes from change orders to items and events', () => {
    const db = openDatabase(':memory:');
    const now = '2026-01-01T00:00:00.000Z';
    db.prepare('insert into workspaces (id, name, created_at) values (?, ?, ?)').run(
      'w1',
      'Test',
      now,
    );
    db.prepare(
      'insert into change_orders (id, workspace_id, number, title, client_name, project_name, created_at, updated_at) values (?, ?, ?, ?, ?, ?, ?, ?)',
    ).run('co1', 'w1', 'CO-00000001', 'Title', 'Client', 'Project', now, now);
    db.prepare(
      'insert into change_order_items (id, change_order_id, position, description, quantity, unit_price_cents, line_total_cents) values (?, ?, ?, ?, ?, ?, ?)',
    ).run('i1', 'co1', 1, 'Work', 1, 100, 100);
    db.prepare(
      'insert into change_order_events (id, change_order_id, type, created_at) values (?, ?, ?, ?)',
    ).run('e1', 'co1', 'created', now);

    db.prepare('delete from change_orders where id = ?').run('co1');
    expect(
      (db.prepare('select count(*) as count from change_order_items').get() as { count: number })
        .count,
    ).toBe(0);
    expect(
      (db.prepare('select count(*) as count from change_order_events').get() as { count: number })
        .count,
    ).toBe(0);
    db.close();
  });
});
