# Pheonix Gym – Gym Management System

A minimal gym management web app built with **Node.js, Express and MySQL**.

## Features
- Dashboard with active members, daily check-ins, renewals due and monthly revenue
- Add, search, renew and remove members
- Attendance check-in (expired memberships are blocked, one check-in per day)
- Payment ledger that records a payment on every sign-up and renewal
- Membership plans (Monthly, Quarterly, Annual)
- Member names turn **red** when expired and **yellow** when expiring within 3 days
- Light and dark theme

## Tech stack
| Layer    | Technology                     |
|----------|--------------------------------|
| Frontend | HTML, CSS, JavaScript (vanilla)|
| Backend  | Node.js, Express               |
| Database | MySQL (mysql2)                 |

## How it works
```
Browser (public/index.html)  →  Express API (server.js)  →  MySQL (pheonix_gym)
```

## Setup (first time)

### 1. Install the tools
- **Node.js** (LTS): https://nodejs.org
- **MySQL Community Server + MySQL Workbench**: https://dev.mysql.com/downloads/
  (or install XAMPP, which includes MySQL)

Remember the password you set for the MySQL `root` user.

### 2. Create the database
Open MySQL Workbench, connect to your local server, open `schema.sql`, and run it
(lightning-bolt button). This creates the `pheonix_gym` database, its tables and sample data.

Or from a terminal:
```
mysql -u root -p < schema.sql
```

### 3. Add your settings
Copy `.env.example` to a new file named `.env`, then put your MySQL password in it:
```
DB_PASS=your_mysql_password_here
```

### 4. Install and run
Open a terminal inside this folder and run:
```
npm install
npm start
```
Then open **http://localhost:3000** in your browser.

## API
| Method | Route                     | What it does                  |
|--------|---------------------------|-------------------------------|
| GET    | /api/plans                | List plans                    |
| GET    | /api/members              | List members                  |
| POST   | /api/members              | Add member + record payment   |
| POST   | /api/members/:id/renew    | Renew membership + payment    |
| DELETE | /api/members/:id          | Remove member                 |
| GET    | /api/attendance           | Check-ins from the last 14 days |
| POST   | /api/attendance           | Check a member in             |
| GET    | /api/payments             | Payment history               |

## Database tables
`plans`, `members`, `payments`, `attendance` (see `schema.sql`).

## Troubleshooting
- **"Cannot reach the server"** – the server isn't running. Run `npm start`.
- **ER_ACCESS_DENIED_ERROR** – wrong password in `.env`.
- **ECONNREFUSED** – MySQL isn't running. Start the MySQL service (or XAMPP).
- **ER_BAD_DB_ERROR** – you haven't run `schema.sql` yet.
- **Port 3000 in use** – change `PORT` in `.env`.

## Put it on GitHub
```
git init
git add .
git commit -m "Pheonix Gym management system"
```
Create an empty repository on github.com, then run the two commands it shows
(`git remote add origin ...` and `git push -u origin main`). The `.gitignore` keeps your
`.env` password and `node_modules` out of the upload.
