// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

// ===== HAMBURGER =====
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

// ===== SCROLL TO SECTION =====
function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

// ===== MODAL SYSTEM =====
function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
}
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function(e) {
    if (e.target === this) closeModal(this.id);
  });
});

// ===== CUSTOMER TAB SWITCH =====
function switchCustTab(tab) {
  if (tab === 'login') {
    document.getElementById('loginPane').style.display = 'block';
    document.getElementById('registerPane').style.display = 'none';
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('registerTab').classList.remove('active');
  } else {
    document.getElementById('loginPane').style.display = 'none';
    document.getElementById('registerPane').style.display = 'block';
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('registerTab').classList.add('active');
  }
}

// ===== ADMIN LOGIN =====
function adminLogin(e) {
  e.preventDefault();
  const user = document.getElementById('adminUser').value;
  const pass = document.getElementById('adminPass').value;
  const err = document.getElementById('adminError');
  if (user === 'admin' && pass === 'admin123') {
    closeModal('adminModal');
    showToast('🎉 Welcome, Admin! Redirecting to dashboard...');
    setTimeout(() => { window.location.href = 'pages/admin.html'; }, 1200);
  } else {
    err.textContent = '❌ Invalid credentials. Use admin / admin123';
  }
}

// ===== CUSTOMER LOGIN =====
function customerLogin(e) {
  e.preventDefault();
  const user = document.getElementById('custUser').value;
  const pass = document.getElementById('custPass').value;
  const err = document.getElementById('custError');
  if ((user === 'customer@pn.com' || user === 'customer') && pass === 'pass123') {
    closeModal('customerModal');
    showToast('✅ Login successful! Redirecting...');
    setTimeout(() => { window.location.href = 'pages/customer.html'; }, 1200);
  } else {
    err.textContent = '❌ Invalid credentials. Use customer@pn.com / pass123';
  }
}

// ===== REGISTER =====
function registerCustomer(e) {
  e.preventDefault();
  closeModal('customerModal');
  showToast('🎉 Account created successfully! You can now login.');
}

// ===== CONTACT FORM =====
function submitContact(e) {
  e.preventDefault();
  showToast('✅ Message sent! Our team will contact you within 24 hours.');
  e.target.reset();
}

// ===== TOAST =====
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ===== CALCULATOR SWITCH =====
function switchCalc(type, btn) {
  document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  if (type === 'emi') {
    document.getElementById('fdCalc').style.display = 'none';
    document.getElementById('emiResult').style.display = 'block';
    document.getElementById('fdResult').style.display = 'none';
  } else {
    document.getElementById('fdCalc').style.display = 'block';
    document.getElementById('emiResult').style.display = 'none';
    document.getElementById('fdResult').style.display = 'block';
    calcFD();
  }
}

// ===== EMI CALCULATOR =====
function fmt(n) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}
function calcEMI() {
  const P = parseFloat(document.getElementById('loanAmt').value);
  const r = parseFloat(document.getElementById('intRate').value) / 1200;
  const n = parseFloat(document.getElementById('tenure').value);
  document.getElementById('loanAmtVal').textContent = Math.round(P).toLocaleString('en-IN');
  document.getElementById('intRateVal').textContent = (r * 1200).toFixed(1);
  document.getElementById('tenureVal').textContent = n;
  const emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  const interest = total - P;
  document.getElementById('emiVal').textContent = fmt(emi);
  document.getElementById('principalVal').textContent = fmt(P);
  document.getElementById('interestVal').textContent = fmt(interest);
  document.getElementById('totalVal').textContent = fmt(total);
  drawDonut('emiChart', [P, interest], ['#1a56db', '#f59e0b']);
}

// ===== FD CALCULATOR =====
function calcFD() {
  const P = parseFloat(document.getElementById('fdAmt').value) || 100000;
  const r = parseFloat(document.getElementById('fdRate').value) / 100;
  const t = parseFloat(document.getElementById('fdTenure').value);
  document.getElementById('fdRateVal').textContent = r * 100;
  document.getElementById('fdTenureVal').textContent = t;
  const maturity = P * Math.pow(1 + r, t);
  const interest = maturity - P;
  document.getElementById('fdMaturity').textContent = fmt(maturity);
  document.getElementById('fdPrincipal').textContent = fmt(P);
  document.getElementById('fdInterest').textContent = fmt(interest);
  drawDonut('fdChart', [P, interest], ['#1a56db', '#f59e0b']);
}

// ===== DONUT CHART =====
function drawDonut(id, vals, colors) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const total = vals.reduce((a, b) => a + b, 0);
  let start = -Math.PI / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cx = canvas.width / 2, cy = canvas.height / 2, r = 85, inner = 55;
  vals.forEach((v, i) => {
    const sweep = (v / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    start += sweep;
  });
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, 2 * Math.PI);
  ctx.fillStyle = '#0a1628';
  ctx.fill();
}

// ===== INIT =====
window.onload = () => {
  calcEMI();
  // Scroll animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.style.opacity = 1;
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.about-card, .product-card, .inv-card').forEach(el => {
    el.style.opacity = 0;
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
};
