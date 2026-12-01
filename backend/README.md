# Student Management Backend

## Role-based access

- The bootstrap administrator can view, add, update, and delete all student records.
- Student users can view only their linked student record and change their password.
- An administrator creates or resets student login passwords from a student's details page. The account uses the student's email address and the password provided by the administrator.
- Student CRUD and account provisioning endpoints require an authenticated administrator session.

## Configuration

Keep your existing private `.env` file and add the following settings (see `.env.example` for key names):

- `MONGO_URI`: the MongoDB connection string.
- `JWT_SECRET`: a private random value with at least 32 characters. Generate one locally with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`: credentials for the first administrator. The initial password must be 12-72 bytes.
- `FRONTEND_ORIGIN`: the exact frontend origin; defaults to `http://localhost:5173`.

Keep `.env` private and never commit or share its values. On first startup, the backend creates the administrator if that email is not already registered. On later startups, the existing administrator's password is not changed by environment values.

Start the backend from this directory with `npm run dev`. Once an administrator is signed in, create student records and provision each student's login from that record's details page. Give each student their initial password securely; students can change it after signing in. Run `npm test` for the backend role/password-policy tests.
