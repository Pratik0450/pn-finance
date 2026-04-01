# PN Finance – NBFC Web Portal

A full-stack NBFC (Non-Banking Financial Company) web portal built with Node.js/Express backend and vanilla HTML/CSS/JS frontend.

## 📁 Folder Structure

```
pn-finance/
├── frontend/
│   ├── index.html          # Homepage with navbar, hero, sections
│   ├── css/
│   │   └── style.css       # Complete stylesheet
│   ├── js/
│   │   └── main.js         # Frontend JavaScript
│   └── pages/
│       ├── admin.html      # Admin dashboard with charts
│       └── customer.html   # Customer portal
├── backend/
│   └── server.js           # Express REST API server
├── package.json
└── README.md
```

## 🚀 Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open browser
http://localhost:3000
```

## 🔑 Login Credentials

| Role     | Username/Email     | Password |
|----------|--------------------|----------|
| Admin    | admin              | admin123 |
| Customer | customer@pn.com    | pass123  |

## 🌐 Deployment

### Option 1: Render.com (Free – Recommended)
1. Push code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo
4. Build Command: `npm install`
5. Start Command: `node backend/server.js`
6. Add custom domain: `pnfinance.com` in Settings → Custom Domains

### Option 2: Railway.app
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```
Then add custom domain in Railway dashboard.

### Option 3: Heroku
```bash
heroku create pn-finance
git push heroku main
heroku domains:add pnfinance.com
```

### Option 4: VPS (DigitalOcean / Linode)
```bash
# On your server
git clone <your-repo>
cd pn-finance
npm install
npm install -g pm2
pm2 start backend/server.js --name "pn-finance"
pm2 save
pm2 startup

# Nginx config (point to port 3000)
# Then configure pnfinance.com DNS A record → your server IP
```

## 🔌 API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/admin             | Admin login              |
| POST   | /api/auth/customer          | Customer login           |
| POST   | /api/auth/register          | Register new customer    |
| GET    | /api/loans                  | Get all loans            |
| POST   | /api/loans/apply            | Apply for loan           |
| PATCH  | /api/loans/:id/status       | Approve/Reject loan      |
| GET    | /api/customers              | Get all customers        |
| POST   | /api/fds/open               | Open fixed deposit       |
| POST   | /api/calculate/emi          | Calculate EMI            |
| POST   | /api/calculate/fd           | Calculate FD maturity    |
| GET    | /api/dashboard/stats        | Admin dashboard stats    |
| GET    | /api/credit/:customerId     | Credit score analysis    |
| POST   | /api/contact                | Submit contact form      |

## ✨ Features

### Homepage
- Professional navbar with dropdowns
- Hero section with animated cards
- About Us section
- Products showcase (6 loan types)
- Interactive EMI & FD Calculator
- Investor Relations section
- Contact form with map info
- Footer with all links

### Admin Dashboard
- Loan approval/rejection management
- Credit score analysis per customer
- EMI Calculator tool
- Dashboard with 4 charts (Bar, Pie, Line, Distribution)
- Customer management
- Deposit & FD management

### Customer Portal
- Account overview with balance
- Loan application form
- Application status tracker with timeline
- EMI Calculator
- Savings account management
- Fixed Deposit opening & management
