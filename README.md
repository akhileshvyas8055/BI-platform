# Analyst. BI Platform

![Analyst. Intro](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200&h=400)

**Analyst.** is a premium, modern Business Intelligence (BI) dashboard and analytics platform built specifically for data-driven teams to manage, visualize, and extract actionable insights from raw datasets. It boasts role-based access control, realtime KPI charting, dynamic file-upload analytics, and user activity logging. 

Created by **Akhilesh Vyas**.

---

## ✨ Features

- **📊 Advanced Data Visualizations**: Interactive charting powered by Chart.js (Dynamic Sales Trends, Regional Breakdowns, Top Performing Items).
- **📁 Dynamic Dataset Parsing**: Easily upload `.csv` or `.xlsx` files. The analytics engine intelligently parses custom dataset columns in real-time.
- **🔐 Role-Based Access Control (RBAC)**: Secure access logic with built-in `ADMIN`, `ANALYST`, and `VIEWER` tiers.
- **📈 CSV Reporting**: Instantly export key performance metrics or entire dataset overviews into raw CSV for offline analytics.
- **🕵️ Activity Logs**: Extensive system tracking that logs every login, role change, data upload, and file deletion.
- **🎨 Premium UI/UX**: Constructed with Tailwind CSS, featuring subtle micro-animations, glassmorphism logic, dynamic data-table previews, and an Indigo-brand styling.

---

## 🛠️ Tech Stack

### Frontend
- **React.js** (via Vite)
- **Tailwind CSS** (for Utility-first Styling)
- **Chart.js** & **React-Chartjs-2** (Visualizations)
- **React Router Dom** (Navigation)
- **Axios** (API requests)

### Backend
- **Node.js** & **Express** (Robust scalable server)
- **PostgreSQL** (via Supabase)
- **Prisma Studio ORM** (Database schemas & type safety)
- **Bcrypt.js** & **JSONWebToken** (Authentication)
- **Multer**, **csv-parser**, **XLSX** (File parsing logic)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16.14 or newer)
- A PostgreSQL database connection string (e.g. Supabase, Render, local).

### 1. Installation

Clone the repository and install dependencies conditionally:

**Backend Setup**
```bash
cd backend
npm install
```

**Frontend Setup**
```bash
cd frontend
npm install
```

### 2. Environment Configuration

In the `backend` folder, duplicate the `.env.example` file and rename it to `.env`:

```env
# backend/.env
DATABASE_URL="postgresql://user:password@host:port/database"
JWT_SECRET="your_highly_secure_jwt_secret"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

### 3. Database Migration

Run Prisma to sync the database schema:

```bash
cd backend
npx prisma generate
npx prisma db push
```

### 4. Run the Platform Locally

To spin up the local environment, open two separate terminal windows.

**Start the Backend Server (Port 5000):**
```bash
cd backend
npm run dev
```

**Start the Frontend App (Port 5173):**
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` to view the platform!

---

## 🛡️ User Roles

By default, all new account registrations are assigned the `VIEWER` role. An administrator needs to actively upgrade profiles to grant editing privileges.

- **Admin**: Full access. View datasets, upload/delete data, change user roles, remove accounts.
- **Analyst**: Create & Manage data. Upload and delete their own datasets, view all visualizations.
- **Viewer**: Read-only. View the core dashboard, datasets table, reports, and activity logs.

---

## 📝 Folder Structure

```
bi-dashboard/
├── backend/                  # Server configuration
│   ├── prisma/               # Database schema map
│   ├── src/
│   │   ├── config/           # DB connectors
│   │   ├── middleware/       # Auth guards 
│   │   ├── routes/           # API Endpoints
│   │   ├── utils/            # JWT, Error Catching, LogActivity
│   │   └── server.js         # Entry Point
│   └── .env
└── frontend/                 # Client UI
    ├── src/
    │   ├── api/              # Axios intercepters
    │   ├── components/       # Sidebars, Topbars, Nav, Chart components
    │   ├── context/          # React AuthContext mapping
    │   ├── pages/            # Login, Dashboards, Datasets, Reports
    │   ├── index.css         # Tailwind directives & Custom Keyframes
    │   └── App.jsx           # Protected Routing
    └── tailwind.config.js    # Premium customized theme
```

---

<p align="center">
  <i>Developed meticulously to uncover the story behind the numbers.</i>
</p>
