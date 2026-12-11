@'
# WEB-KHATA — Digital Self-Help Group (SHG) Ledger & Micro-Finance Portal

A full-stack MERN web application built to digitize bookkeeping, thrift savings tracking, internal micro-loan disbursement, EMI repayment schedules, and financial transparency for Self-Help Groups (SHGs).

**Live Application:** [https://web-khata.vercel.app](https://web-khata.vercel.app)  
**Backend API:** [https://web-khatta.onrender.com](https://web-khatta.onrender.com)

---

## Demo Credentials

The live deployment comes pre-seeded with **Spandana Mahila SHG** sample data and supports one-click demo logins on the login page:

| Role | Member ID | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **SHG President / Admin** | `ADM-01` | `123456` | Full ledger management: onboard members, record thrift deposits, issue loans, log EMI repayments |
| **SHG Member** | `MEM-01` | `123456` | Read-only personal passbook, group corpus summary, and active loan status |

*(Note: The backend is hosted on Render's free tier; if inactive for 15+ minutes, the initial login request usually takes ~30–45 seconds while the server wakes up.)*

---

## Key Features

- **Role-Based JWT Authentication:** Distinct President/Admin and Member views protected via JSON Web Tokens (`wk_token`) and Express middleware.
- **Interactive Financial Dashboard:** Real-time KPI cards paired with **Recharts** visualizations for Member-Wise Thrift Savings and Group Corpus Allocation.
- **Thrift Savings Ledger:** Record monthly member contributions and maintain an auditable transaction history.
- **Micro-Loan & EMI Engine:** Enforces the $3\times$ member savings borrowing cap, calculates monthly EMI breakdowns, and tracks principal vs. interest repayments.
- **Member Passbook View:** Allows individual SHG members to audit their own deposits, loan balances, and group liquidity without edit privileges.

---

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Recharts, Axios (`client/`)
- **Backend:** Node.js, Express.js, JWT, bcryptjs (`server/`)
- **Database:** MongoDB Atlas with Mongoose ODM
- **Deployment:** Vercel (Frontend) + Render (Backend API)

---

## Project Structure

```text
web-khata/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # Axios instance with JWT interceptor
│   │   ├── components/     # Reusable layout, sidebar, and UI components
│   │   ├── context/        # AuthContext state & localStorage persistence
│   │   └── pages/          # Login, Dashboard, Members, Savings, Loans
│   └── package.json
├── server/                 # Node.js + Express REST API
│   ├── middleware/         # JWT verification & role authorization
│   ├── models/             # Mongoose schemas (SHG, User, Savings, Loan)
│   ├── routes/             # Auth, Dashboard, Member, Savings, Loan routes
│   ├── seed.js             # Database seeder for Spandana Mahila SHG demo data
│   └── server.js
└── README.md