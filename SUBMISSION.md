# MeetSpace Final Submission Checklist

## Documentation

- [ ] Backend README: `Meetspace_be/README.md`
- [ ] Backend API reference: `Meetspace_be/API.md`
- [ ] Frontend README: `Meetspace_fe/README.md`
- [ ] Database documentation: `Meetspace_db/README.md`
- [ ] Postman collection: `Postman/MeetSpace.postman_collection.json`
- [ ] Placeholder environment example: `Meetspace_be/.env.example`
- [ ] Submission checklist: `SUBMISSION.md`

## Source Code

- [ ] Angular 22 frontend source in `Meetspace_fe/src`
- [ ] Node.js/Express backend source in `Meetspace_be/src`
- [ ] PostgreSQL schema in `Meetspace_db/schema.sql`
- [ ] PostgreSQL seed data in `Meetspace_db/seed.sql`
- [ ] Authentication and JWT interceptor
- [ ] Auth and role guards
- [ ] Shared navbar, sidebar, and layout
- [ ] Administrator dashboard, employee, room, and booking UI
- [ ] Employee dashboard, profile, room search, and booking UI
- [ ] Facilities dashboard, room, maintenance, and booking UI

## Local Setup

1. Install PostgreSQL and create the `MeetSpace` database.
2. Run `Meetspace_db/schema.sql`.
3. Run `Meetspace_db/seed.sql`.
4. Copy `Meetspace_be/.env.example` to `Meetspace_be/.env`.
5. Replace environment placeholders with local values.
6. Run `npm install` in `Meetspace_be`.
7. Run `npm run dev` in `Meetspace_be`.
8. Run `npm install` in `Meetspace_fe`.
9. Run `npm start` in `Meetspace_fe`.
10. Open `http://localhost:4200`.

## Role Redirects

- Administrator: `/admin/dashboard`
- Employee: `/employee/dashboard`
- Facilities Manager: `/facilities/dashboard`

## Security Checklist

- [ ] `.env` is ignored.
- [ ] `node_modules` is ignored.
- [ ] Angular build output is ignored.
- [ ] No JWT, password, or database secret is tracked.
- [ ] Login tokens are sent as Bearer tokens.
- [ ] Backend role and permission middleware remain enabled.
- [ ] Employee booking ownership checks remain enabled.
- [ ] Facilities Manager cannot create or delete rooms.

## Validation Results

- Backend JavaScript syntax: pass
- Angular production build: pass
- Angular unit tests: pass
- Live role dashboard tests: pass
- Live overlap conflict test: pass with HTTP 409
- Employee, Administrator, and Facilities role restrictions: pass

## Known Database/Clean-Installation Note

The live database contains evolved columns such as `updated_at` and `cancelled_at` that should be synchronized into a clean database setup. The base `schema.sql` and seed SQL should be reviewed together before running a fresh database installation.
