import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export type Db = InstanceType<typeof Database>;

export const SCHEMA_SQL = `
create table if not exists workspaces (
  id text primary key,
  name text not null,
  brand_color text not null default '#E4572E',
  created_at text not null
);

create table if not exists users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  created_at text not null
);

create table if not exists memberships (
  user_id text not null references users(id) on delete cascade,
  workspace_id text not null references workspaces(id) on delete cascade,
  role text not null check (role in ('owner', 'admin')),
  primary key (user_id, workspace_id)
);

create table if not exists sessions (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  created_at text not null,
  expires_at text not null
);

create index if not exists idx_sessions_user
  on sessions (user_id);

create table if not exists change_orders (
  id text primary key,
  workspace_id text not null references workspaces(id) on delete cascade,
  number text not null,
  title text not null,
  client_name text not null,
  client_email text,
  project_name text not null,
  description text,
  status text not null default 'draft'
    check (status in ('draft', 'sent', 'approved', 'declined', 'void')),
  currency text not null default 'USD' check (currency = 'USD'),
  total_cents integer not null default 0 check (total_cents >= 0),
  public_token text unique,
  snapshot text,
  snapshot_sha256 text,
  sent_at text,
  decided_at text,
  decision_name text,
  decision_comment text,
  decision_ip_hash text,
  decision_user_agent text,
  created_by text references users(id),
  created_at text not null,
  updated_at text not null,
  unique (workspace_id, number)
);

create table if not exists change_order_items (
  id text primary key,
  change_order_id text not null references change_orders(id) on delete cascade,
  position integer not null,
  description text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  line_total_cents integer not null check (line_total_cents >= 0),
  unique (change_order_id, position)
);

create table if not exists change_order_events (
  id text primary key,
  change_order_id text not null references change_orders(id) on delete cascade,
  type text not null
    check (type in ('created', 'sent', 'viewed', 'approved', 'declined', 'voided')),
  actor_name text,
  metadata text not null default '{}',
  created_at text not null
);

create index if not exists idx_change_orders_workspace_created
  on change_orders (workspace_id, created_at desc);

create index if not exists idx_change_orders_public_token
  on change_orders (public_token);

create index if not exists idx_change_order_items_order_position
  on change_order_items (change_order_id, position);

create index if not exists idx_change_order_events_order_created
  on change_order_events (change_order_id, created_at);
`;

export function initSchema(db: Db): void {
  db.exec(SCHEMA_SQL);
}

export function defaultDatabasePath(): string {
  return process.env.DATABASE_PATH ?? path.join(process.cwd(), 'data', 'scopeseal.db');
}

export function openDatabase(filename: string = defaultDatabasePath()): Db {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  }
  const db = new Database(filename);
  db.pragma('foreign_keys = ON');
  if (filename !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }
  initSchema(db);
  return db;
}
