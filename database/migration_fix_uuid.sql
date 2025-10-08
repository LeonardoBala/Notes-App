-- Migration to fix UUID compatibility issues
-- Run this in your Supabase SQL Editor if you get foreign key errors

BEGIN;

-- First, drop existing foreign key constraints that might be causing issues
ALTER TABLE IF EXISTS notifications DROP CONSTRAINT IF EXISTS fk_notifications_user;
ALTER TABLE IF EXISTS invites DROP CONSTRAINT IF EXISTS fk_invites_inviter;
ALTER TABLE IF EXISTS invites DROP CONSTRAINT IF EXISTS fk_invites_invitee;
ALTER TABLE IF EXISTS goal_permissions DROP CONSTRAINT IF EXISTS fk_goalperm_user;

-- Update notifications table to use UUID for user_id
ALTER TABLE IF EXISTS notifications 
  ALTER COLUMN user_id TYPE uuid USING user_id::text::uuid;

-- Update invites table to use UUID for user references
ALTER TABLE IF EXISTS invites 
  ALTER COLUMN inviter_id TYPE uuid USING inviter_id::text::uuid,
  ALTER COLUMN invitee_id TYPE uuid USING invitee_id::text::uuid;

-- Update goal_permissions table to use UUID for user_id
ALTER TABLE IF EXISTS goal_permissions 
  ALTER COLUMN user_id TYPE uuid USING user_id::text::uuid;

-- Recreate foreign key constraints
ALTER TABLE notifications 
  ADD CONSTRAINT fk_notifications_user 
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

ALTER TABLE invites 
  ADD CONSTRAINT fk_invites_inviter 
  FOREIGN KEY (inviter_id) REFERENCES users (id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_invites_invitee 
  FOREIGN KEY (invitee_id) REFERENCES users (id) ON DELETE CASCADE;

ALTER TABLE goal_permissions 
  ADD CONSTRAINT fk_goalperm_user 
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

COMMIT;
