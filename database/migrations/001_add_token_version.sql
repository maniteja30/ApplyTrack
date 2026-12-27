-- Run once on an existing ApplyTrack database before enabling session version checks.
ALTER TABLE users
    ADD COLUMN token_version INT UNSIGNED NOT NULL DEFAULT 0;
