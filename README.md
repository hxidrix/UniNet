# UniNet — University Social Network

A simple full-stack social networking web app for university students, teachers, and admins.

**Stack:** React + Vite (frontend) · Node.js + Express (backend) · MySQL (database, via XAMPP/phpMyAdmin)

This is a beginner-friendly DBMS course project. Code is intentionally simple and readable — no TypeScript, no Docker, no cloud services.

---

## Features

- Account system (student / teacher / admin roles)
- Posts with text + 1 image, hashtags, @mentions
- Like, comment, reply, bookmark, report
- Following feed and explore feed
- Private messages and group chats
- Notifications (likes, comments, follows, mentions)
- Search users, hashtags, posts
- Profile editing
- Admin dashboard: suspend users, review reports, delete posts, approve verification requests
- Department / batch verification request system
- Dark mode (default) with light mode toggle

---

## Project structure

```
uninet/
├── backend/          Express API
│   ├── routes/       API route files
│   ├── middleware/   JWT auth middleware
│   ├── config/       MySQL connection
│   ├── uploads/      Uploaded images (created at runtime)
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/         React + Vite app
│   ├── src/
│   │   ├── pages/        Route pages
│   │   ├── components/   Shared components
│   │   ├── context/      Auth context
│   │   ├── api/          axios client
│   │   └── styles/       global.css
│   ├── index.html
│   └── package.json
└── database/
    └── schema.sql    MySQL schema (import via phpMyAdmin)
```

---

## Setup instructions

### 1. Install XAMPP

Download from https://www.apachefriends.org/ and install.

Start **Apache** and **MySQL** from the XAMPP control panel.

### 2. Create the database

Option A — phpMyAdmin (recommended):

1. Open http://localhost/phpmyadmin
2. Click the **Import** tab
3. Choose `database/schema.sql`
4. Click **Go**

Option B — MySQL command line:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `uninet` database with all 15 tables.

### 3. Configure and run the backend

```bash
cd backend
npm install
```

Edit `.env`:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          # leave empty for default XAMPP
DB_NAME=uninet
JWT_SECRET=[any_long_random_string]
ADMIN_PASSWORD=admin123
```

> Change `ADMIN_PASSWORD` to whatever you want — it's used for the admin login screen.

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 4. Run the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

Open http://localhost:5173 in your browser.

---

## Logging in

- **Sign up** as a student or teacher from the signup page.
- **Admin login**: go to `/admin-login` and enter the `ADMIN_PASSWORD` from your `.env`.
  An admin user is auto-created on first admin login.
