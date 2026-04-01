const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// ── In-memory "DB" ─────────────────────────────────────────────────────
let loans = [
  { id:'APP-0089', name:'Ramesh Kumar', type:'Personal', amount:350000, cibil:740, income:65000, status:'pending', date:'2024-03-14' },
  { id:'APP-0090', name:'Kavita Nair',  type:'Home',     amount:4200000,cibil:795, income:120000,status:'pending', date:'2024-03-13' },
  { id:'APP-0091', name:'Deepak Mehta', type:'Business', amount:1500000,cibil:720, income:250000,status:'pending', date:'2024-03-12' },
  { id:'APP-0092', name:'Anita Yadav',  type:'Gold',     amount:80000,  cibil:0,   income:30000, status:'approved',date:'2024-03-10' },
  { id:'APP-0093', name:'Vijay Patel',  type:'Personal', amount:150000, cibil:680, income:45000, status:'rejected',date:'2024-03-08' },
];

let customers = [
  { id:'CUST-001', name:'Rajesh Kumar',  email:'rajesh@example.com', mobile:'9876543210', cibil:780, balance:320000 },
  { id:'CUST-002', name:'Priya Sharma',  email:'customer@pn.com',   mobile:'9876543211', cibil:810, balance:480000 },
  { id:'CUST-003', name:'Amit Patel',    email:'amit@example.com',  mobile:'9876543212', cibil:710, balance:150000 },
];

let fds = [
  { id:'FD-2024-001', customerId:'CUST-001', amount:200000, rate:8.5, tenure:3, openDate:'2024-03-01', status:'active' },
  { id:'FD-2024-002', customerId:'CUST-002', amount:500000, rate:8.0, tenure:2, openDate:'2024-03-01', status:'active' },
];

// ── Auth Routes ────────────────────────────────────────────────────────
app.post('/api/auth/admin', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    res.json({ success: true, token: 'admin-token-xyz', role: 'admin', name: 'Administrator' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/customer', (req, res) => {
  const { email, password } = req.body;
  const cust = customers.find(c => c.email === email);
  if (cust && password === 'pass123') {
    res.json({ success: true, token: 'cust-token-xyz', customer: { id: cust.id, name: cust.name, email: cust.email, cibil: cust.cibil } });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, mobile, pan } = req.body;
  if (!name || !email || !mobile || !pan) {
    return res.status(400).json({ success: false, message: 'All fields required' });
  }
  const newId = 'CUST-' + String(customers.length + 1).padStart(3, '0');
  const newCustomer = { id: newId, name, email, mobile, cibil: 0, balance: 0 };
  customers.push(newCustomer);
  res.json({ success: true, message: 'Account created successfully', customerId: newId });
});

// ── Loan Routes ────────────────────────────────────────────────────────
app.get('/api/loans', (req, res) => {
  const { status, type } = req.query;
  let result = [...loans];
  if (status) result = result.filter(l => l.status === status);
  if (type)   result = result.filter(l => l.type.toLowerCase() === type.toLowerCase());
  res.json({ success: true, data: result, count: result.length });
});

app.get('/api/loans/:id', (req, res) => {
  const loan = loans.find(l => l.id === req.params.id);
  if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });
  res.json({ success: true, data: loan });
});

app.post('/api/loans/apply', (req, res) => {
  const { name, type, amount, purpose, tenure, income, pan, employment } = req.body;
  if (!name || !type || !amount) {
    return res.status(400).json({ success: false, message: 'Required fields missing' });
  }
  const newId = 'APP-' + String(Math.floor(1000 + Math.random() * 9000));
  const newLoan = { id: newId, name, type, amount: parseFloat(amount), purpose, tenure, income: parseFloat(income), pan, employment, status: 'pending', date: new Date().toISOString().split('T')[0] };
  loans.push(newLoan);
  res.json({ success: true, message: 'Loan application submitted', applicationId: newId });
});

app.patch('/api/loans/:id/status', (req, res) => {
  const { status } = req.body;
  const idx = loans.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Loan not found' });
  if (!['approved','rejected','pending'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }
  loans[idx].status = status;
  res.json({ success: true, message: `Loan ${status}`, data: loans[idx] });
});

// ── Customer Routes ────────────────────────────────────────────────────
app.get('/api/customers', (req, res) => {
  res.json({ success: true, data: customers, count: customers.length });
});

app.get('/api/customers/:id', (req, res) => {
  const cust = customers.find(c => c.id === req.params.id);
  if (!cust) return res.status(404).json({ success: false, message: 'Customer not found' });
  res.json({ success: true, data: cust });
});

app.patch('/api/customers/:id/deposit', (req, res) => {
  const { amount } = req.body;
  const idx = customers.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Customer not found' });
  customers[idx].balance += parseFloat(amount);
  res.json({ success: true, message: 'Amount deposited', balance: customers[idx].balance });
});

// ── Fixed Deposit Routes ───────────────────────────────────────────────
app.get('/api/fds', (req, res) => {
  res.json({ success: true, data: fds });
});

app.post('/api/fds/open', (req, res) => {
  const { customerId, amount, rate, tenure } = req.body;
  if (!customerId || !amount || !rate || !tenure) {
    return res.status(400).json({ success: false, message: 'Required fields missing' });
  }
  const newFD = {
    id: 'FD-' + new Date().getFullYear() + '-' + String(fds.length + 1).padStart(3, '0'),
    customerId, amount: parseFloat(amount), rate: parseFloat(rate),
    tenure: parseFloat(tenure), openDate: new Date().toISOString().split('T')[0], status: 'active'
  };
  const maturity = parseFloat(amount) * Math.pow(1 + parseFloat(rate)/100, parseFloat(tenure));
  fds.push(newFD);
  res.json({ success: true, message: 'FD opened', fdId: newFD.id, maturityAmount: Math.round(maturity) });
});

// ── Calculator API ─────────────────────────────────────────────────────
app.post('/api/calculate/emi', (req, res) => {
  const { principal, rate, tenure } = req.body;
  const P = parseFloat(principal), r = parseFloat(rate)/1200, n = parseFloat(tenure);
  if (!P || !r || !n) return res.status(400).json({ success: false, message: 'Invalid inputs' });
  const emi = P * r * Math.pow(1+r,n) / (Math.pow(1+r,n)-1);
  const total = emi * n, interest = total - P;
  res.json({ success: true, emi: Math.round(emi), totalInterest: Math.round(interest), totalPayment: Math.round(total), principal: P });
});

app.post('/api/calculate/fd', (req, res) => {
  const { principal, rate, tenure } = req.body;
  const P = parseFloat(principal), r = parseFloat(rate)/100, t = parseFloat(tenure);
  const maturity = P * Math.pow(1+r, t);
  res.json({ success: true, principal: P, maturityAmount: Math.round(maturity), interestEarned: Math.round(maturity-P) });
});

// ── Dashboard Stats ────────────────────────────────────────────────────
app.get('/api/dashboard/stats', (req, res) => {
  const total   = loans.length;
  const approved= loans.filter(l=>l.status==='approved').length;
  const rejected= loans.filter(l=>l.status==='rejected').length;
  const pending = loans.filter(l=>l.status==='pending').length;
  const disbursed = loans.filter(l=>l.status==='approved').reduce((s,l)=>s+l.amount,0);
  res.json({ success: true, stats: { totalApplications: total, approved, rejected, pending, totalDisbursed: disbursed, totalCustomers: customers.length, totalFDs: fds.length } });
});

// ── Credit Score ───────────────────────────────────────────────────────
app.get('/api/credit/:customerId', (req, res) => {
  const cust = customers.find(c => c.id === req.params.customerId);
  if (!cust) return res.status(404).json({ success: false, message: 'Not found' });
  const score = cust.cibil || Math.floor(650 + Math.random() * 200);
  const rating = score >= 800 ? 'Excellent' : score >= 750 ? 'Very Good' : score >= 700 ? 'Good' : score >= 650 ? 'Fair' : 'Poor';
  res.json({ success: true, customerId: cust.id, name: cust.name, score, rating, factors: { paymentHistory: 'Good', creditUtilization: '28%', creditAge: '5 years', inquiries: 2 } });
});

// ── Contact Form ───────────────────────────────────────────────────────
app.post('/api/contact', (req, res) => {
  const { name, email, mobile, subject, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ success: false, message: 'Fill all required fields' });
  console.log(`[Contact] From: ${name} <${email}> | ${subject}: ${message}`);
  res.json({ success: true, message: 'Thank you! We will contact you within 24 hours.' });
});

// ── Catch all → serve frontend ────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ── Start Server ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 PN Finance server running at http://localhost:${PORT}`);
  console.log(`📊 Admin dashboard: http://localhost:${PORT}/pages/admin.html`);
  console.log(`👤 Customer portal: http://localhost:${PORT}/pages/customer.html`);
  console.log(`\n🔑 Admin login: admin / admin123`);
  console.log(`👥 Customer login: customer@pn.com / pass123\n`);
});

module.exports = app;
