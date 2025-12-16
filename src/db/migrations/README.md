# Database Migrations

This directory contains sequential database migration scripts for the TestMatrix application.

## Migration Files

| File                           | Table           | Description                                |
| ------------------------------ | --------------- | ------------------------------------------ |
| `0000-create-organizations.ts` | `organizations` | Multi-tenant organization/company accounts |
| `0001-create-users.ts`         | `users`         | User accounts (ADMIN, RECRUITER, PROCTOR)  |
| `0002-create-tests.ts`         | `tests`         | Assessment/test definitions                |
| `0003-create-questions.ts`     | `questions`     | Question bank (MCQ, TEXT, CODE)            |
| `0004-create-access-codes.ts`  | `access_codes`  | Access codes for test distribution         |
| `0005-create-candidates.ts`    | `candidates`    | Test takers (can be anonymous)             |
| `0006-create-attempts.ts`      | `attempts`      | Exam sessions/attempts                     |
| `0007-create-responses.ts`     | `responses`     | Candidate answers                          |
| `0008-create-proctor-logs.ts`  | `proctor_logs`  | Proctoring event logs                      |

## Running Migrations

### Run All Migrations (Recommended)

```bash
npm run migrate
```

This executes all migrations in sequential order using the migration runner.

### Run Individual Migrations

```bash
npm run migrate:organizations
npm run migrate:users
npm run migrate:tests
npm run migrate:questions
npm run migrate:access-codes
npm run migrate:candidates
npm run migrate:attempts
npm run migrate:responses
npm run migrate:proctor-logs
```

### Initialize Database (Migrations + Seeds)

```bash
npm run db:init
```

This runs all migrations and then seeds the database with initial data (admin user).

## Migration Safety

- **Idempotent**: Each migration checks if the table exists before creating it
- **Skip if exists**: If a table already exists, the migration logs a message and exits successfully
- **No data loss**: Migrations only create tables; they never drop or modify existing tables

## Schema Overview

### Core Tables (Multi-Tenancy)

- `organizations` → `users` → `tests`

### Assessment Tables

- `tests` → `questions`
- `tests` → `access_codes` (for distribution)

### Exam Execution Tables

- `candidates` + `access_codes` → `attempts`
- `attempts` → `responses` (one per question)
- `attempts` → `proctor_logs` (monitoring events)

## Foreign Key Cascade Rules

- **ON DELETE CASCADE**:
  - Deleting a test deletes its questions, access codes, and attempts
  - Deleting an attempt deletes its responses and proctor logs
  - Deleting a candidate deletes their attempts

## Indexes

Each table has appropriate indexes for:

- Foreign keys (for joins)
- Frequently queried columns (e.g., `code`, `status`, `is_active`)
- Composite indexes for common query patterns

## Environment Variables

Ensure your `.env` file has the following database configuration:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=testmatrix
DB_USER=root
DB_PASSWORD=your_password
```

## Troubleshooting

### Connection Error

- Verify MySQL is running
- Check `.env` database credentials
- Ensure database `testmatrix` exists (create manually if needed)

### Migration Already Exists

- This is normal! Migrations skip existing tables
- No action needed if you see "table already exists" messages

### Migration Failed

- Check the error message in the console
- Verify MySQL user has CREATE TABLE permissions
- Check for conflicting table/index names

## Next Steps After Migrations

1. Run seed data: `npm run seed`
2. Start the server: `npm run dev`
3. Test the API endpoints
