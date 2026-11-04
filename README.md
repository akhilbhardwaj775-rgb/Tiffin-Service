# Ghar Ka Tiffin

A responsive tiffin subscription website with a customer account, a separate administrator login, meal categories (veg, non-veg and snacks), and daily, weekly and monthly plans. The frontend is plain HTML5, CSS3 and JavaScript. The backend uses Node.js, Express and MySQL.

## Run locally on Windows

1. Install Node.js 18+ and MySQL 8+.
2. Double-click `start.bat` (or run `.\start.ps1` in PowerShell). On first run, it creates `.env` and opens it in Notepad.
3. Put your MySQL password in `.env`, choose a strong admin password and JWT secret, save it, and import the schema in another PowerShell window:

   ```powershell
   cd "D:\Akhil PC\New folder (2)"
   mysql -u root -p < database.sql
   ```

4. Return to the startup window and press Enter. The app opens at [http://localhost:3000](http://localhost:3000).

If `mysql` is not recognized, import `database.sql` using MySQL Workbench instead. Keep the server PowerShell window open while using the site.

## Run locally from a terminal

1. Install Node.js 18+ and MySQL 8+.
2. In MySQL, run `database.sql` (for example: `mysql -u root -p < database.sql`).
3. Copy `.env.example` to `.env`, then enter your MySQL credentials and choose a long random `JWT_SECRET` and a strong `ADMIN_PASSWORD`.
4. Install and start the app:

   ```sh
   npm install
   npm start
   ```

5. Visit [http://localhost:3000](http://localhost:3000). The server creates the initial administrator account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` the first time it starts.

After signing in, the app opens the role-specific dashboard at `/dashboard.html`. Customer and client accounts use the same customer credentials, while the admin account is created from the admin settings in `.env`.

## Features

- Public menu with category filters and responsive meal cards.
- Customer registration and login using bcrypt password hashes and signed JWT sessions.
- Separate Customer, Client, and Admin sign-in pages. Customer and Client use the same customer account and permissions; Admin has a separate role.
- Daily, weekly or monthly subscriptions with delivery address and start date.
- Standalone customer dashboard showing booked meal plans and a shortcut back to the menu.
- Standalone client dashboard showing the active delivery plan, address and delivery progress.
- Standalone admin dashboard with overview counts, recent subscriptions, plan status management, and meal creation.
- MySQL schema and starter menu data in `database.sql`.

## API overview

- `GET /api/meals?category=veg|non-veg|snacks`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin-login`
- `GET /api/me`, `GET /api/subscriptions/mine`, `POST /api/subscriptions`
- `GET /api/admin/overview`, `POST /api/admin/meals`, `PATCH /api/admin/subscriptions/:id`

This starter records subscriptions but does not process payments or automatically schedule recurring deliveries. Connect a payment provider and delivery operations before taking real orders.
