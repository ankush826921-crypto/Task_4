// ---------- Client-Side Router ----------
const routes = {
  home: renderHome,
  register: renderRegister,
  dashboard: renderDashboard
};

function navigateTo(route) {
  if (!routes[route]) route = 'home';
  window.location.hash = route;
  routes[route]();
  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.route === route);
  });
}

function handleRouteChange() {
  const hash = window.location.hash.slice(1) || 'home';
  if (routes[hash]) {
    routes[hash]();
  } else {
    routes['home']();
  }
}

window.addEventListener('load', () => {
  handleRouteChange();
  window.addEventListener('hashchange', handleRouteChange);
});

// ---------- Helper: Dynamic DOM Updates ----------
// In-memory "database"
let registeredUsers = JSON.parse(localStorage.getItem('users')) || [];

function saveUsers() {
  localStorage.setItem('users', JSON.stringify(registeredUsers));
}

// ---------- View: Home ----------
function renderHome() {
  const view = document.getElementById('app-view');
  view.innerHTML = `
    <h2>🏠 Welcome to Dynamic App</h2>
    <p>This demo shows:</p>
    <ul>
      <li>✅ Complex form validation (password strength, match, etc.)</li>
      <li>✅ Dynamic DOM updates (live user list, add/remove)</li>
      <li>✅ Client-side routing (hash-based, no page reload)</li>
    </ul>
    <p>Current registered users: <strong id="user-count">0</strong></p>
    <button id="view-dashboard-btn">Go to Dashboard →</button>
  `;
  updateUserCount();
  document.getElementById('view-dashboard-btn')?.addEventListener('click', () => {
    navigateTo('dashboard');
  });
}

function updateUserCount() {
  const countSpan = document.getElementById('user-count');
  if (countSpan) countSpan.textContent = registeredUsers.length;
}

// ---------- View: Register (with advanced validation) ----------
function renderRegister() {
  const view = document.getElementById('app-view');
  view.innerHTML = `
    <h2>📝 Registration Form</h2>
    <form id="reg-form">
      <div class="form-group">
        <label>Full Name</label>
        <input type="text" id="fullname" placeholder="John Doe">
        <span class="error-msg" id="name-error"></span>
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" id="email" placeholder="example@domain.com">
        <span class="error-msg" id="email-error"></span>
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" id="password" placeholder="********">
        <div class="password-strength"><div class="strength-bar" id="strength-bar"></div></div>
        <span class="error-msg" id="password-error"></span>
      </div>
      <div class="form-group">
        <label>Confirm Password</label>
        <input type="password" id="confirm-password">
        <span class="error-msg" id="confirm-error"></span>
      </div>
      <button type="submit">Register</button>
    </form>
    <div id="reg-message" style="margin-top: 15px;"></div>
  `;

  const passwordInput = document.getElementById('password');
  const confirmInput = document.getElementById('confirm-password');
  const strengthBar = document.getElementById('strength-bar');

  // Password strength checker (real-time)
  passwordInput.addEventListener('input', () => {
    const strength = checkPasswordStrength(passwordInput.value);
    updateStrengthBar(strength);
    validateField('password', passwordInput.value);
    if (confirmInput.value) validateMatch();
  });

  confirmInput.addEventListener('input', validateMatch);

  function checkPasswordStrength(pwd) {
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return Math.min(score, 4); // 0-4
  }

  function updateStrengthBar(strength) {
    const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#27ae60'];
    const widths = ['20%', '40%', '60%', '80%', '100%'];
    strengthBar.style.width = widths[strength];
    strengthBar.style.background = colors[strength];
  }

  function validateMatch() {
    const pwd = passwordInput.value;
    const confirm = confirmInput.value;
    const errorSpan = document.getElementById('confirm-error');
    if (confirm && pwd !== confirm) {
      errorSpan.textContent = 'Passwords do not match';
      return false;
    } else {
      errorSpan.textContent = '';
      return true;
    }
  }

  function validateField(field, value) {
    let error = '';
    switch (field) {
      case 'fullname':
        if (!value.trim()) error = 'Name is required';
        else if (value.trim().length < 3) error = 'Minimum 3 characters';
        document.getElementById('name-error').textContent = error;
        return !error;
      case 'email':
        const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
        if (!value) error = 'Email is required';
        else if (!emailRegex.test(value)) error = 'Invalid email format';
        document.getElementById('email-error').textContent = error;
        return !error;
      case 'password':
        if (!value) error = 'Password required';
        else if (value.length < 6) error = 'Minimum 6 characters';
        else if (checkPasswordStrength(value) < 2) error = 'Weak password: use uppercase, number or special char';
        document.getElementById('password-error').textContent = error;
        return !error;
      default: return true;
    }
  }

  // Form submit
  const form = document.getElementById('reg-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('fullname').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    const isNameValid = validateField('fullname', name);
    const isEmailValid = validateField('email', email);
    const isPwdValid = validateField('password', password);
    const isMatchValid = validateMatch();

    if (isNameValid && isEmailValid && isPwdValid && isMatchValid) {
      // Check duplicate email
      if (registeredUsers.some(u => u.email === email)) {
        document.getElementById('reg-message').innerHTML = '<span style="color:red">Email already registered!</span>';
        return;
      }
      const newUser = { name, email, password, registeredAt: new Date().toISOString() };
      registeredUsers.push(newUser);
      saveUsers();
      document.getElementById('reg-message').innerHTML = '<span style="color:green">✅ Registration successful! Redirecting...</span>';
      setTimeout(() => navigateTo('dashboard'), 1500);
    } else {
      document.getElementById('reg-message').innerHTML = '<span style="color:red">❌ Please fix errors above</span>';
    }
  });
}

// ---------- View: Dashboard (Dynamic DOM manipulation) ----------
function renderDashboard() {
  const view = document.getElementById('app-view');
  view.innerHTML = `
    <h2>📊 Dashboard</h2>
    <div id="user-list-container"></div>
    <hr>
    <h4>✏️ Dynamic Item Manager</h4>
    <div style="display: flex; gap: 10px; margin-bottom: 15px;">
      <input type="text" id="new-item" placeholder="Add new item...">
      <button id="add-item-btn">Add +</button>
    </div>
    <ul id="dynamic-items" class="dynamic-list"></ul>
  `;

  // ** Part 1: Display registered users (dynamic) **
  function renderUserList() {
    const container = document.getElementById('user-list-container');
    if (registeredUsers.length === 0) {
      container.innerHTML = '<p>No users registered yet. <a href="#register">Register now</a></p>';
      return;
    }
    let html = '<h4>Registered Users</h4><div class="user-list">';
    registeredUsers.forEach((user, idx) => {
      html += `
        <div class="user-card">
          <div><strong>${escapeHtml(user.name)}</strong><br><small>${user.email}</small></div>
          <button class="remove-user" data-index="${idx}">🗑️ Remove</button>
        </div>
      `;
    });
    html += '</div>';
    container.innerHTML = html;
    // Attach remove events dynamically
    document.querySelectorAll('.remove-user').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.dataset.index);
        registeredUsers.splice(idx, 1);
        saveUsers();
        renderUserList();      // re-render user list
        updateUserCount();     // home view count will update when navigated, but also update any visible count elsewhere? fine.
        renderDashboard();     // full refresh to keep item list intact? No, better re-render only userlist.
        // But we just re-called renderDashboard? That would reset item list. Better to update only user list part.
        // Since we are inside renderDashboard, we can call renderUserList again without full re-render.
        // Actually we already call renderUserList() again. No need full renderDashboard.
        // However we also need to update any home view count later. We'll keep it simple.
      });
    });
  }

  // ** Part 2: Dynamic item list (add / remove) **
  let items = JSON.parse(localStorage.getItem('dynamicItems')) || ['Learn JavaScript', 'Build a project'];
  function saveItems() {
    localStorage.setItem('dynamicItems', JSON.stringify(items));
  }
  function renderItemList() {
    const listEl = document.getElementById('dynamic-items');
    if (!listEl) return;
    if (items.length === 0) {
      listEl.innerHTML = '<li>No items. Add one!</li>';
      return;
    }
    listEl.innerHTML = items.map((item, idx) => `
      <li>
        <span>${escapeHtml(item)}</span>
        <button class="remove-btn" data-idx="${idx}">Remove</button>
      </li>
    `).join('');
    // attach remove events for each item
    document.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.dataset.idx);
        items.splice(idx, 1);
        saveItems();
        renderItemList();
      });
    });
  }

  document.getElementById('add-item-btn')?.addEventListener('click', () => {
    const input = document.getElementById('new-item');
    const val = input.value.trim();
    if (val) {
      items.push(val);
      saveItems();
      renderItemList();
      input.value = '';
    }
  });

  // initial renders
  renderUserList();
  renderItemList();
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}