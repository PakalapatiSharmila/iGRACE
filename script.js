/* ===================================================== 
   iGRACE BEAUTY SALON — script.js
   Modular, clean vanilla JavaScript
   ===================================================== */

'use strict';

// ===== STATE =====
const State = {
  currentUser: null,
  bookings: [],
  cart: [],
  loyaltyPoints: 0,
  testimonialIndex: 0,
  allUsers: [],
};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  loadFromStorage();
  setupNavbar();
  setupScrollAnimations();
  initDateInput();
  updateCRMStats();

  // Auto-login check
  const savedUser = localStorage.getItem('igrace_user');
  if (savedUser) {
    State.currentUser = JSON.parse(savedUser);
    updateUIForLoggedInUser();
  }
}

// ===== LOCAL STORAGE HELPERS =====
function saveToStorage() {
  localStorage.setItem('igrace_bookings', JSON.stringify(State.bookings));
  localStorage.setItem('igrace_users', JSON.stringify(State.allUsers));
  localStorage.setItem('igrace_cart', JSON.stringify(State.cart));
}

function loadFromStorage() {
  try {
    State.bookings = JSON.parse(localStorage.getItem('igrace_bookings') || '[]');
    State.allUsers = JSON.parse(localStorage.getItem('igrace_users') || '[]');
    State.cart = JSON.parse(localStorage.getItem('igrace_cart') || '[]');
  } catch (e) {
    State.bookings = [];
    State.allUsers = [];
    State.cart = [];
  }
  if (State.cart.length > 0) showCartBar();
}

// ===== NAVBAR =====
function setupNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
  });

  // Smooth scroll for nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        // Close mobile nav
        document.getElementById('navLinks').classList.remove('open');
        document.getElementById('hamburger').classList.remove('active');
      }
    });
  });
}

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  let currentSection = '';

  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      currentSection = section.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });
}

function toggleNav() {
  const navLinks = document.getElementById('navLinks');
  const hamburger = document.getElementById('hamburger');
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('active');
}

// ===== AUTH SYSTEM =====
function openAuth(formId) {
  const overlay = document.getElementById('authOverlay');
  overlay.classList.add('open');
  showAuth(formId);
}

document.getElementById('authClose').addEventListener('click', () => {
  document.getElementById('authOverlay').classList.remove('open');
});

document.getElementById('authOverlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('authOverlay')) {
    document.getElementById('authOverlay').classList.remove('open');
  }
});

function showAuth(formId) {
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  const target = document.getElementById(formId);
  if (target) target.classList.add('active');
}

function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }

  // Check against stored users
  const user = State.allUsers.find(u => u.email === email && u.password === password);

  if (user) {
    loginUser(user);
  } else if (email === 'admin@igrace.com' && password === 'admin123') {
    // Demo admin account
    loginUser({ name: 'Admin', email: 'admin@igrace.com', phone: '+91 89770 81234', isAdmin: true });
  } else {
    showToast('Invalid credentials. Please try again.', 'error');
  }
}

function handleSignup() {
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const phone = document.getElementById('signupPhone').value.trim();
  const password = document.getElementById('signupPassword').value;

  if (!name || !email || !phone || !password) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }

  if (password.length < 6) {
    showToast('Password must be at least 6 characters.', 'error');
    return;
  }

  const existingUser = State.allUsers.find(u => u.email === email);
  if (existingUser) {
    showToast('An account with this email already exists.', 'error');
    return;
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    phone,
    password,
    isAdmin: false,
    loyaltyPoints: 50,
    membership: 'Silver',
    joinDate: new Date().toLocaleDateString('en-IN'),
    bookings: 0,
  };

  State.allUsers.push(newUser);
  saveToStorage();
  loginUser(newUser);
  showToast(`Welcome to iGRACE, ${name}! 50 bonus loyalty points added! 🎉`);
}

function loginUser(user) {
  State.currentUser = user;
  State.loyaltyPoints = user.loyaltyPoints || 0;
  localStorage.setItem('igrace_user', JSON.stringify(user));
  document.getElementById('authOverlay').classList.remove('open');
  updateUIForLoggedInUser();
  updateCRMStats();
  showToast(`Welcome back, ${user.name}! 👑`);
}

function updateUIForLoggedInUser() {
  const user = State.currentUser;
  if (!user) return;

  document.getElementById('loginBtn').style.display = 'none';
  document.getElementById('userMenu').style.display = 'flex';
  document.getElementById('userInitial').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('dashAvatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('dashName').textContent = user.name;
  document.getElementById('dashLoyalty').textContent = `⭐ ${user.membership || 'Silver'} Member`;
  document.getElementById('pointsBalance').textContent = user.loyaltyPoints || 0;

  // Pre-fill profile form
  if (document.getElementById('profileName')) {
    document.getElementById('profileName').value = user.name || '';
    document.getElementById('profileEmail').value = user.email || '';
    document.getElementById('profilePhone').value = user.phone || '';
  }

  renderBookingsList();
}

function logout() {
  State.currentUser = null;
  localStorage.removeItem('igrace_user');
  document.getElementById('loginBtn').style.display = 'block';
  document.getElementById('userMenu').style.display = 'none';
  document.getElementById('userDropdown').classList.remove('open');
  showSection('main');
  showToast('You have been signed out. See you soon! 👋');
}

function handleForgot() {
  const email = document.getElementById('forgotEmail').value.trim();
  if (!email || !isValidEmail(email)) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }
  showToast('Password reset link sent! (Demo mode — check your email)');
  showAuth('loginForm');
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.style.color = 'var(--gold)';
  } else {
    input.type = 'password';
    btn.style.color = '';
  }
}

function toggleUserDropdown() {
  document.getElementById('userDropdown').classList.toggle('open');
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  const userMenu = document.getElementById('userMenu');
  if (userMenu && !userMenu.contains(e.target)) {
    document.getElementById('userDropdown').classList.remove('open');
  }
});

// OTP handling
function moveOtp(input, index) {
  input.value = input.value.replace(/[^0-9]/g, '');
  if (input.value.length === 1 && index < 6) {
    const boxes = document.querySelectorAll('.otp-box');
    if (boxes[index]) boxes[index].focus();
  }
}

function verifyOtp() {
  const boxes = document.querySelectorAll('.otp-box');
  const otp = Array.from(boxes).map(b => b.value).join('');
  if (otp.length < 6) {
    showToast('Please enter the complete 6-digit OTP.', 'error');
    return;
  }
  showToast('OTP Verified! Account created successfully. 🎉');
  document.getElementById('authOverlay').classList.remove('open');
}

// ===== SECTION ROUTING =====
function showSection(section) {
  const mainSite = document.getElementById('mainSite');
  const dashboard = document.getElementById('dashboardSection');
  const crm = document.getElementById('crmSection');

  mainSite.style.display = section === 'main' ? 'block' : 'none';
  dashboard.style.display = section === 'dashboard' ? 'block' : 'none';
  crm.style.display = section === 'crm' ? 'block' : 'none';

  if (section === 'dashboard') {
    if (!State.currentUser) { openAuth('loginForm'); showSection('main'); return; }
    renderBookingsList();
    document.getElementById('pointsBalance').textContent = State.currentUser.loyaltyPoints || 0;
  }
  if (section === 'crm') {
    if (!State.currentUser?.isAdmin) {
      showToast('Admin access required.', 'error');
      showSection('main');
      return;
    }
    updateCRMStats();
    renderCRMTables();
  }
  window.scrollTo(0, 0);
}

// ===== DASHBOARD TABS =====
function showTab(tabId, link) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dash-link').forEach(l => l.classList.remove('active'));
  const tab = document.getElementById(`tab-${tabId}`);
  if (tab) tab.classList.add('active');
  if (link) link.classList.add('active');
}

function saveProfile(e) {
  e.preventDefault();
  if (!State.currentUser) return;
  const name = document.getElementById('profileName').value.trim();
  const phone = document.getElementById('profilePhone').value.trim();

  State.currentUser.name = name || State.currentUser.name;
  State.currentUser.phone = phone || State.currentUser.phone;
  localStorage.setItem('igrace_user', JSON.stringify(State.currentUser));

  // Update in allUsers
  const idx = State.allUsers.findIndex(u => u.email === State.currentUser.email);
  if (idx !== -1) {
    State.allUsers[idx] = { ...State.allUsers[idx], ...State.currentUser };
    saveToStorage();
  }

  updateUIForLoggedInUser();
  showToast('Profile updated successfully! ✓');
}

function redeemPoints() {
  if (!State.currentUser) return;
  const points = State.currentUser.loyaltyPoints || 0;
  if (points < 100) {
    showToast('You need at least 100 points to redeem.', 'error');
    return;
  }
  showToast(`Redeemed ${points} points for ₹${Math.floor(points / 2)} discount! 🎁`);
}

// ===== SERVICES FILTER =====
function filterServices(cat, btn) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const cards = document.querySelectorAll('.service-card');
  cards.forEach(card => {
    if (cat === 'all' || card.dataset.cat === cat) {
      card.style.display = 'block';
      card.style.animation = 'fadeInUp 0.4s ease both';
    } else {
      card.style.display = 'none';
    }
  });
}

// ===== BOOKING SYSTEM =====
function initDateInput() {
  const dateInput = document.getElementById('bDate');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }
}

function openBookingFor(serviceName, stylistName) {
  // Scroll to booking section
  const bookingSection = document.getElementById('booking');
  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Pre-fill service
  setTimeout(() => {
    if (serviceName) {
      const serviceSelect = document.getElementById('bService');
      if (serviceSelect) {
        for (let option of serviceSelect.options) {
          if (option.value === serviceName) {
            serviceSelect.value = serviceName;
            break;
          }
        }
      }
    }

    // Pre-fill stylist
    if (stylistName) {
      const stylistSelect = document.getElementById('bStylist');
      if (stylistSelect) {
        for (let option of stylistSelect.options) {
          if (option.value.startsWith(stylistName)) {
            stylistSelect.value = option.value;
            break;
          }
        }
      }
    }
  }, 600);
}

function submitBooking(e) {
  e.preventDefault();

  const service = document.getElementById('bService').value;
  const stylist = document.getElementById('bStylist').value;
  const name = document.getElementById('bName').value.trim();
  const phone = document.getElementById('bPhone').value.trim();
  const date = document.getElementById('bDate').value;
  const time = document.getElementById('bTime').value;
  const notes = document.getElementById('bNotes').value.trim();

  if (!service || !stylist || !name || !phone || !date || !time) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  const booking = {
    id: Date.now(),
    service,
    stylist,
    name,
    phone,
    date: new Date(date).toLocaleDateString('en-IN'),
    time,
    notes,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };

  State.bookings.push(booking);

  // Add loyalty points if logged in
  if (State.currentUser) {
    State.currentUser.loyaltyPoints = (State.currentUser.loyaltyPoints || 0) + 50;
    State.currentUser.bookings = (State.currentUser.bookings || 0) + 1;
    localStorage.setItem('igrace_user', JSON.stringify(State.currentUser));

    const idx = State.allUsers.findIndex(u => u.email === State.currentUser.email);
    if (idx !== -1) { State.allUsers[idx] = { ...State.allUsers[idx], ...State.currentUser }; }
  }

  saveToStorage();
  updateCRMStats();
  showBookingConfirmation(booking);
  document.getElementById('bookingForm').reset();
}

function showBookingConfirmation(booking) {
  const popup = document.getElementById('bookingConfirmPopup');
  const details = document.getElementById('popupDetails');
  details.innerHTML = `
    <div>📋 <strong>Service:</strong> ${booking.service}</div>
    <div>✂️ <strong>Stylist:</strong> ${booking.stylist}</div>
    <div>📅 <strong>Date:</strong> ${booking.date}</div>
    <div>🕐 <strong>Time:</strong> ${booking.time}</div>
    <div>👤 <strong>Name:</strong> ${booking.name}</div>
    <div>📞 <strong>Phone:</strong> ${booking.phone}</div>
    ${booking.notes ? `<div>📝 <strong>Notes:</strong> ${booking.notes}</div>` : ''}
  `;
  popup.classList.add('open');

  if (State.currentUser) {
    showToast('Booking confirmed! +50 loyalty points earned! ⭐');
  }
}

function closePopup(popupId) {
  document.getElementById(popupId).classList.remove('open');
}

function renderBookingsList() {
  const list = document.getElementById('bookingsList');
  if (!list) return;

  const userBookings = State.currentUser
    ? State.bookings.filter(b => b.phone === State.currentUser.phone || b.name === State.currentUser.name)
    : [];

  if (userBookings.length === 0) {
    list.innerHTML = `<div class="empty-state">No bookings yet. <a href="#booking" onclick="showSection('main')">Book now →</a></div>`;
    return;
  }

  list.innerHTML = userBookings.map(b => `
    <div class="booking-item">
      <div class="booking-item-info">
        <h4>${b.service}</h4>
        <p>👤 ${b.stylist} &nbsp;|&nbsp; 📅 ${b.date} &nbsp;|&nbsp; 🕐 ${b.time}</p>
      </div>
      <span class="booking-status ${b.status === 'Confirmed' ? 'confirmed' : 'pending'}">${b.status}</span>
    </div>
  `).join('');
}

// ===== GALLERY =====
function filterGallery(cat, btn) {
  document.querySelectorAll('.gal-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const items = document.querySelectorAll('.gal-item');
  items.forEach(item => {
    if (cat === 'all' || item.dataset.cat === cat) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });
}

function openLightbox(index) {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.add('open');
  // Lightbox with placeholder – users can populate with real images
  const lightboxImg = document.getElementById('lightboxImg');
  lightboxImg.style.background = 'var(--black-3)';
  lightboxImg.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:var(--white-50);gap:12px;">
      <span style="font-size:2rem;">🖼</span>
      <p style="font-size:0.85rem;">Replace this with your actual gallery image #${index + 1}</p>
      <code style="font-size:0.72rem;background:var(--white-5);padding:6px 14px;border-radius:6px;">&lt;img src="gallery-${index + 1}.jpg" alt="iGRACE Gallery"&gt;</code>
    </div>
  `;
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
}

function openVideoModal() {
  document.getElementById('videoModal').classList.add('open');
}

function closeVideoModal() {
  document.getElementById('videoModal').classList.remove('open');
}

// ===== TESTIMONIALS SLIDER =====
function slideTestimonial(direction) {
  const track = document.getElementById('testimonialTrack');
  const cards = track.querySelectorAll('.testimonial-card');
  const visibleCount = window.innerWidth <= 768 ? 1 : window.innerWidth <= 1024 ? 2 : 3;
  const maxIndex = Math.max(0, cards.length - visibleCount);

  State.testimonialIndex = Math.max(0, Math.min(maxIndex, State.testimonialIndex + direction));
  const cardWidth = cards[0].offsetWidth + 24;
  track.style.transform = `translateX(-${State.testimonialIndex * cardWidth}px)`;
}

// Auto-slide testimonials
let testimonialInterval = setInterval(() => {
  const track = document.getElementById('testimonialTrack');
  if (!track) return;
  const cards = track.querySelectorAll('.testimonial-card');
  const visibleCount = window.innerWidth <= 768 ? 1 : window.innerWidth <= 1024 ? 2 : 3;
  const maxIndex = Math.max(0, cards.length - visibleCount);

  State.testimonialIndex++;
  if (State.testimonialIndex > maxIndex) State.testimonialIndex = 0;
  const cardWidth = cards[0] ? cards[0].offsetWidth + 24 : 0;
  track.style.transform = `translateX(-${State.testimonialIndex * cardWidth}px)`;
}, 4000);

// ===== PRODUCTS & CART =====
function addToCart(productName, price) {
  const existing = State.cart.find(item => item.name === productName);
  if (existing) {
    existing.qty++;
  } else {
    State.cart.push({ name: productName, price, qty: 1 });
  }
  saveToStorage();
  showCartBar();
  showToast(`${productName} added to cart! 🛍`);
}

function showCartBar() {
  const cartBar = document.getElementById('cartBar');
  if (!cartBar) return;
  const totalItems = State.cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = State.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById('cartCount').textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
  document.getElementById('cartTotal').textContent = `₹${totalPrice.toLocaleString('en-IN')}`;

  if (totalItems > 0) {
    cartBar.classList.add('visible');
  } else {
    cartBar.classList.remove('visible');
  }
}

function checkout() {
  if (State.cart.length === 0) return;
  const total = State.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const msg = `Hello iGRACE! I'd like to order: ${State.cart.map(i => `${i.qty}x ${i.name} (₹${i.price})`).join(', ')}. Total: ₹${total.toLocaleString('en-IN')}`;
  window.open(`https://wa.me/918977081234?text=${encodeURIComponent(msg)}`, '_blank');
}

// ===== MEMBERSHIP =====
function joinMembership(plan) {
  if (!State.currentUser) {
    openAuth('loginForm');
    showToast('Please sign in to join our membership program.', 'error');
    return;
  }

  const prices = { Silver: 999, Gold: 2499, Platinum: 4999 };
  const points = { Silver: 50, Gold: 150, Platinum: 300 };

  const msg = `Hello iGRACE! I'd like to join the ${plan} Membership Plan (₹${prices[plan]}/year). My name is ${State.currentUser.name} and my phone is ${State.currentUser.phone}.`;
  window.open(`https://wa.me/918977081234?text=${encodeURIComponent(msg)}`, '_blank');
  showToast(`Redirecting to WhatsApp to complete ${plan} membership! 👑`);
}

// ===== CONTACT FORM =====
function submitContact(e) {
  e.preventDefault();
  showToast('Thank you! We will get back to you shortly. 📩');
  e.target.reset();
}

// ===== CRM DASHBOARD =====
function showCrmTab(tabId, link) {
  document.querySelectorAll('.crm-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.crm-link').forEach(l => l.classList.remove('active'));
  const tab = document.getElementById(`crm-${tabId}`);
  if (tab) tab.classList.add('active');
  if (link) link.classList.add('active');
}

function updateCRMStats() {
  const totalCustomers = State.allUsers.length;
  const totalBookings = State.bookings.length;
  const revenue = totalBookings * 1200; // estimated avg ₹1200 per booking

  const el = (id) => document.getElementById(id);
  if (el('crmTotalCustomers')) el('crmTotalCustomers').textContent = totalCustomers;
  if (el('crmTotalBookings')) el('crmTotalBookings').textContent = totalBookings;
  if (el('crmRevenue')) el('crmRevenue').textContent = `₹${revenue.toLocaleString('en-IN')}`;
}

function renderCRMTables() {
  renderUpcomingAppointments();
  renderCustomersTable();
  renderAllAppointmentsTable();
}

function renderUpcomingAppointments() {
  const tbody = document.getElementById('upcomingBody');
  if (!tbody) return;

  if (State.bookings.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;opacity:.5;">No appointments yet</td></tr>';
    return;
  }

  tbody.innerHTML = State.bookings.slice(-10).reverse().map((b, i) => `
    <tr>
      <td>${b.name}</td>
      <td>${b.service}</td>
      <td>${b.stylist}</td>
      <td>${b.date}</td>
      <td>${b.time}</td>
      <td><span class="booking-status confirmed">${b.status}</span></td>
    </tr>
  `).join('');
}

function renderCustomersTable() {
  const tbody = document.getElementById('customersBody');
  if (!tbody) return;

  if (State.allUsers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;opacity:.5;">No customers yet</td></tr>';
    return;
  }

  tbody.innerHTML = State.allUsers.map((u, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${u.name}</td>
      <td>${u.phone}</td>
      <td>${u.email}</td>
      <td>${u.bookings || 0}</td>
      <td>${u.loyaltyPoints || 0}</td>
      <td>
        <button style="font-size:0.7rem;padding:5px 12px;border-radius:50px;background:var(--white-5);border:1px solid var(--glass-border);color:var(--white-70);cursor:pointer;" 
          onclick="showToast('Viewing customer: ${u.name}')">View</button>
      </td>
    </tr>
  `).join('');
}

function renderAllAppointmentsTable() {
  const tbody = document.getElementById('allAppointmentsBody');
  if (!tbody) return;

  if (State.bookings.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;opacity:.5;">No appointments yet</td></tr>';
    return;
  }

  tbody.innerHTML = State.bookings.slice().reverse().map((b, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${b.name}</td>
      <td>${b.service}</td>
      <td>${b.stylist}</td>
      <td>${b.date}</td>
      <td>${b.time}</td>
      <td>${b.notes || '—'}</td>
      <td><span class="booking-status confirmed">${b.status}</span></td>
    </tr>
  `).join('');
}

function searchCustomers() {
  const query = document.getElementById('crmSearch').value.toLowerCase();
  const filteredUsers = State.allUsers.filter(u =>
    u.name.toLowerCase().includes(query) ||
    u.email.toLowerCase().includes(query) ||
    u.phone.includes(query)
  );

  const tbody = document.getElementById('customersBody');
  if (!tbody) return;

  if (filteredUsers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;opacity:.5;">No matching customers</td></tr>';
    return;
  }

  tbody.innerHTML = filteredUsers.map((u, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${u.name}</td>
      <td>${u.phone}</td>
      <td>${u.email}</td>
      <td>${u.bookings || 0}</td>
      <td>${u.loyaltyPoints || 0}</td>
      <td><button style="font-size:0.7rem;padding:5px 12px;border-radius:50px;background:var(--white-5);border:1px solid var(--glass-border);color:var(--white-70);cursor:pointer;" onclick="showToast('Viewing: ${u.name}')">View</button></td>
    </tr>
  `).join('');
}

function addOffer() {
  const code = document.getElementById('newOfferCode').value.trim();
  const discount = document.getElementById('newOfferDiscount').value;
  const expiry = document.getElementById('newOfferExpiry').value;

  if (!code || !discount) {
    showToast('Please fill in code and discount.', 'error');
    return;
  }

  showToast(`Offer ${code} – ${discount}% added successfully! 🎁`);
  document.getElementById('newOfferCode').value = '';
  document.getElementById('newOfferDiscount').value = '';
  document.getElementById('newOfferExpiry').value = '';
}

function saveNote() {
  showToast('Note saved successfully! ✓');
}

// ===== SCROLL ANIMATIONS =====
function setupScrollAnimations() {
  const sections = document.querySelectorAll('.section, .service-card, .stylist-card, .membership-card, .product-card');

  sections.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.style.borderColor = type === 'error' ? 'var(--red, #ef4444)' : 'var(--gold-dark)';
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ===== UTILITIES =====
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.getElementById('authOverlay').classList.remove('open');
    document.getElementById('bookingConfirmPopup').classList.remove('open');
    document.getElementById('lightbox').classList.remove('open');
    document.getElementById('videoModal').classList.remove('open');
    document.getElementById('userDropdown').classList.remove('open');
  }
});

// ===== WINDOW RESIZE =====
window.addEventListener('resize', () => {
  // Reset testimonial position on resize
  const track = document.getElementById('testimonialTrack');
  if (track) {
    State.testimonialIndex = 0;
    track.style.transform = 'translateX(0)';
  }
});

// ===== PERFORMANCE: Passive listeners =====
document.addEventListener('scroll', () => {}, { passive: true });
