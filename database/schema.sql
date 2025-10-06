-- schema.sql
-- PostgreSQL schema inferred from DatabaseSeedService seed code
-- Use: psql -f schema.sql or include into your DB migration pipeline

BEGIN;

-- Generic sequence-based integer PKs using IDENTITY (Postgres 10+)
CREATE TABLE seed_statuses (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    should_seed_database boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notification_preferences (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE quotes (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    content text NOT NULL,
    author varchar(255),
    category varchar(100),
    external_id integer,
    usage_count integer NOT NULL DEFAULT 0,
    is_assigned boolean NOT NULL DEFAULT false,
    is_archived boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE categories (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(200) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notification_types (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE priority_tasks (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL,
    sort_order integer,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name varchar(255) NOT NULL,
    email varchar(320) NOT NULL,
    password_hash varchar(1024) NOT NULL,
    profile_picture_url text,
    is_active boolean NOT NULL DEFAULT true,
    notification_preference_id integer,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT users_email_unique UNIQUE (email),
    CONSTRAINT fk_users_notification_pref FOREIGN KEY (notification_preference_id)
        REFERENCES notification_preferences (id) ON DELETE SET NULL
);

CREATE TABLE notifications (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    content text NOT NULL,
    is_read boolean NOT NULL DEFAULT false,
    scheduled_for timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    user_id integer NOT NULL,
    notification_type_id integer,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_type FOREIGN KEY (notification_type_id)
        REFERENCES notification_types (id) ON DELETE SET NULL
);

CREATE TABLE goals (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title varchar(400) NOT NULL,
    description text,
    due_date timestamptz,
    category_id integer NOT NULL,
    quote_id integer,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT fk_goals_category FOREIGN KEY (category_id)
        REFERENCES categories (id) ON DELETE RESTRICT,
    CONSTRAINT fk_goals_quote FOREIGN KEY (quote_id)
        REFERENCES quotes (id) ON DELETE SET NULL
);

CREATE TABLE tasks (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title varchar(400) NOT NULL,
    description text,
    is_completed boolean NOT NULL DEFAULT false,
    is_deleted boolean NOT NULL DEFAULT false,
    due_date timestamptz,
    planned_date timestamptz,
    snoozed_until timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now(),
    goal_id integer NOT NULL,
    priority_task_id integer,
    quote_id integer,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT fk_tasks_goal FOREIGN KEY (goal_id)
        REFERENCES goals (id) ON DELETE CASCADE,
    CONSTRAINT fk_tasks_priority FOREIGN KEY (priority_task_id)
        REFERENCES priority_tasks (id) ON DELETE SET NULL,
    CONSTRAINT fk_tasks_quote FOREIGN KEY (quote_id)
        REFERENCES quotes (id) ON DELETE SET NULL
);

-- Enhanced notes table with Pokemon support and additional fields
CREATE TABLE notes (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title varchar(300),
    content text,
    tags text[] DEFAULT '{}',
    tasks jsonb DEFAULT '[]',
    pokemon jsonb DEFAULT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    task_id integer,
    goal_id integer,
    CONSTRAINT fk_notes_task FOREIGN KEY (task_id)
        REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_notes_goal FOREIGN KEY (goal_id)
        REFERENCES goals (id) ON DELETE CASCADE
);

CREATE TABLE invites (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    status varchar(50) NOT NULL, -- e.g., Pending, Accepted, Rejected
    goal_id integer NOT NULL,
    inviter_id integer NOT NULL,
    invitee_id integer NOT NULL,
    permission_id integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT fk_invites_goal FOREIGN KEY (goal_id)
        REFERENCES goals (id) ON DELETE CASCADE,
    CONSTRAINT fk_invites_inviter FOREIGN KEY (inviter_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_invites_invitee FOREIGN KEY (invitee_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_invites_permission FOREIGN KEY (permission_id)
        REFERENCES permissions (id) ON DELETE RESTRICT
);

CREATE TABLE goal_permissions (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    goal_id integer NOT NULL,
    user_id integer NOT NULL,
    permission_id integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT fk_goalperm_goal FOREIGN KEY (goal_id)
        REFERENCES goals (id) ON DELETE CASCADE,
    CONSTRAINT fk_goalperm_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_goalperm_permission FOREIGN KEY (permission_id)
        REFERENCES permissions (id) ON DELETE RESTRICT,
    CONSTRAINT ux_goal_user_permission UNIQUE (goal_id, user_id, permission_id)
);

-- Helpful indexes for lookups used in seed code (e.g. queries by name or email)
CREATE INDEX idx_categories_name ON categories (name);
CREATE INDEX idx_permissions_name ON permissions (name);
CREATE INDEX idx_prioritytasks_name ON priority_tasks (name);
CREATE INDEX idx_notificationtypes_name ON notification_types (name);
CREATE INDEX idx_quotes_externalid ON quotes (external_id);
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_goals_title ON goals (title);

-- Additional indexes for notes functionality
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX idx_notes_tags ON notes USING GIN(tags);
CREATE INDEX idx_notes_pokemon ON notes USING GIN(pokemon);

-- Enable Row Level Security (RLS) for notes
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations on notes for now
-- In production, you'd want more restrictive policies based on user permissions
CREATE POLICY "Allow all operations on notes" ON notes
  FOR ALL USING (true);

COMMIT;