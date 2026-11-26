# Ghar Ka Tiffin

A responsive tiffin subscription website with customer and administrator portals. The frontend uses HTML5, CSS3 and vanilla JavaScript; the backend uses Node.js, Express and MySQL-compatible database connectivity.

## Project contents

- `public/` — website pages, styles and browser-side JavaScript
- `server.js` — Express API and static-file server
- `database.sql` — database schema and starter meal data
- `.env.example` — safe environment-variable template (no real credentials)
- `render.yaml` — Render web-service deployment blueprint
- `start.bat` / `start.ps1` — Windows local startup helpers

## Run locally on Windows

1. Install Node.js 18+ and MySQL 8+.
2. Create the database by importing `database.sql` using MySQL Workbench or the MySQL command line.
3. Copy `.env.example` to `.env`.
4. Edit `.env` with your local MySQL credentials, a long random `JWT_SECRET`, and a strong unique `ADMIN_PASSWORD`.
5. Run:

   ```sh
   npm install
   npm start
   ```

6. Open `http://localhost:3000`.

You can also use `start.bat` on Windows. Keep your `.env` file private; it is excluded by `.gitignore`.

## Publish to GitHub safely

1. Create a new repository on GitHub.
2. Copy the contents of this project folder into the repository folder.
3. Check that `.env` is **not** present in the files being committed. Commit `.env.example` instead.
4. Commit and push the project.

Do not commit database passwords, production admin passwords, JWT secrets, database dumps containing real customer data, or other credentials.

## Deploy the web application on Render

This repository includes `render.yaml` as a starting configuration for a Render web service.

1. Create an account at [Render](https://render.com/).
2. Create a MySQL-compatible database with a provider that permits connections from Render. Confirm its host, port, database name, username, password and whether TLS is required.
3. Import `database.sql` into that hosted database. If your database provider does not allow `CREATE DATABASE` or `USE`, create/select the database in its dashboard first and import only the table definitions and starter meal inserts.
4. In Render, choose **New → Blueprint** and connect your GitHub repository, or create a **Web Service** from the repository.
5. Use `npm ci` as the build command and `npm start` as the start command.
6. Add the environment variables shown in `render.yaml` in the Render service settings. Enter actual database credentials only in Render's environment settings. Set `DB_SSL=true` when required by the database provider; otherwise set it to `false`.
7. Set `ADMIN_EMAIL` and a strong, unique `ADMIN_PASSWORD`. `JWT_SECRET` should be a long random secret; Render can generate one if using the Blueprint.
8. Deploy. After deployment, test `https://YOUR-SERVICE.onrender.com/api/health` and then open the site URL.

Render's free web services may sleep after inactivity and can take time to wake up. Free-tier availability and limits can change. A separate hosted MySQL-compatible database is required; Render's web service does not provide MySQL storage.

## Important application notes

- The app creates the initial administrator account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` when the server starts, if that admin account does not already exist.
- Customer and Client sign-in pages currently use the same customer role and permissions; there is no separate delivery-agent role.
- The current app records subscriptions but does not process payments or automatically schedule recurring deliveries.
- The `/api/health` endpoint checks database connectivity, so it will fail until the hosted database is configured and reachable.

## API overview

- `GET /api/health`
- `GET /api/meals?category=veg|non-veg|snacks`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin-login`
- `GET /api/me`, `GET /api/subscriptions/mine`, `POST /api/subscriptions`
- `GET /api/admin/overview`, `POST /api/admin/meals`, `PATCH /api/admin/subscriptions/:id`
