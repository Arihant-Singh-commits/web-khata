# WEB-KHATA — Digital Financial Ledger for Self-Help Groups (SHGs)

A full-stack MERN (MongoDB, Express.js, React, Node.js) bookkeeping web application built to digitize Self-Help Group savings, internal loans, and repayments with role-based access control (`Admin` vs `Member`).

## Features
- **Role-Based Access Control:** JWT-authenticated Admin (full ledger write access) and Member (personal read-only passbook) portals.
- **Member Directory:** Register SHG members and manage active/inactive status.
- **Savings Ledger:** Record periodic thrift contributions with automatic member balance updates.
- **Loans & Repayments:** Disburse internal loans and record reducing-balance instalments using exact `Decimal.js` arithmetic.
- **Real-Time Financial Dashboard:** Live group corpus, outstanding loans, interest earned, and available cash pool metrics.

## Local Setup
1. **Backend (`/server`):**
   - Run `cd server`
   - Run `npm install`
   - Configure `.env` with `PORT`, `MONGODB_URI`, and `JWT_SECRET`
   - Run `node seed.js` to populate sample SHG data
   - Run `npm run dev`
2. **Frontend (`/client`):**
   - Run `cd client`
   - Run `npm install`
   - Run `npm run dev`
