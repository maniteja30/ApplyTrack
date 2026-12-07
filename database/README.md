# ApplyTrack Database

## Overview

ApplyTrack uses a relational database to store user accounts and their internship applications.

The database is named `applytrack_db` and uses MariaDB.

## Tables

### 1. users

The `users` table stores registered user information.

| Column | Description |
|---|---|
| id | Unique identifier for each user |
| name | User's name |
| email | User's email address (unique) |
| password_hash | Stores the hashed password |
| created_at | Account creation timestamp |

### 2. applications

The `applications` table stores internship and job application details.

| Column | Description |
|---|---|
| id | Unique identifier for each application |
| user_id | References the user who owns the application |
| company_name | Name of the company |
| role | Job or internship role |
| application_link | Link to the job posting |
| status | Current application status |
| applied_date | Date of application |
| deadline | Application deadline |
| interview_date | Scheduled interview date |
| notes | Additional information |
| created_at | Record creation timestamp |
| updated_at | Last update timestamp |

## Relationships

The database follows a one-to-many relationship:

- One user can have multiple applications.
- Each application belongs to exactly one user.
- The `applications.user_id` column is a foreign key referencing `users.id`.
- If a user is deleted, their associated applications are also deleted through `ON DELETE CASCADE`.

## Database Setup

To create the database tables:

1. Create the `applytrack_db` database.
2. Execute the `schema.sql` file.
3. Verify that the `users` and `applications` tables have been created successfully.

The SQL schema is available in `schema.sql`.