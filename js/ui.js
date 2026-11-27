// ============================================================
// UI.JS — Shared UI utilities, navbar, toast, modals
// ============================================================

// ---- Toast Notifications ----
function showToast(message, type = 'default', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✅', error: '❌', warning: '⚠️', default: 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || icons.default}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ---- Modal helpers ----
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('active'); document.body.style.overflow = ''; }
}

// Close modal when clicking overlay backdrop
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
    document.body.style.overflow = '';
  }
});

// Close modal via close button
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-close-modal]');
  if (btn) {
    const id = btn.dataset.closeModal;
    closeModal(id);
  }
});

// ---- Navbar render ----
function renderNavbar(activePage = '') {
  const user = getCurrentUser();
  const navLinks = [
    { href: '../index.html', label: 'Beranda', key: 'home' },
    { href: '../pages/catalog.html', label: 'Katalog', key: 'catalog' },
    { href: '../pages/quiz.html', label: 'Kuis Adopsi', key: 'quiz' }
  ];

  // Determine correct path prefix depending on page level
  const isRoot = !window.location.pathname.includes('/pages/');
  const prefix = isRoot ? '' : '../';

  const linksHtml = navLinks.map(l => {
    const href = isRoot
      ? (l.key === 'home' ? 'index.html' : l.href.replace('../', ''))
      : l.href;
    return `<a href="${href}" class="nav-link ${activePage === l.key ? 'active' : ''}">${l.label}</a>`;
  }).join('');

  let userSection = '';
  if (user) {
    const initial = user.name.charAt(0).toUpperCase();
    const dashboardHref = isRoot ? 'pages/dashboard.html' : 'dashboard.html';
    const adminHref = isRoot ? 'pages/admin.html' : 'admin.html';
    userSection = `
      <div class="user-menu">
        <div class="user-avatar" title="${user.name}">${initial}</div>
        <div>
          <div class="user-name">${user.name}</div>
          <div style="font-size:0.75rem;color:var(--gray-500)">${user.role === 'admin' ? '⚙️ Admin' : '🐾 Adopter'}</div>
        </div>
        ${user.role === 'admin'
          ? `<a href="${adminHref}" class="btn btn-sm btn-outline" style="margin-left:4px">Dashboard Admin</a>`
          : `<a href="${dashboardHref}" class="btn btn-sm btn-outline" style="margin-left:4px">Dashboard Saya</a>`
        }
        <button class="btn-logout" onclick="handleLogout()">Keluar</button>
      </div>`;
  } else {
    userSection = `
      <div class="navbar-actions">
        <button class="btn-nav-login" onclick="openModal('modal-login')">Masuk</button>
        <button class="btn-nav-register" onclick="openModal('modal-register')">Daftar</button>
      </div>`;
  }

  const navbar = document.getElementById('navbar');
  if (navbar) {
    navbar.innerHTML = `
      <div class="navbar-inner">
        <a href="${isRoot ? 'index.html' : '../index.html'}" class="navbar-brand">
          <span class="logo-icon">🐾</span>
          <span>PawsID</span>
        </a>
        <nav class="navbar-nav">${linksHtml}</nav>
        ${userSection}
      </div>`;
  }
}

function handleLogout() {
  logoutUser();
  showToast('Berhasil keluar. Sampai jumpa!', 'success');
  setTimeout(() => {
    const isRoot = !window.location.pathname.includes('/pages/');
    window.location.href = isRoot ? 'index.html' : '../index.html';
  }, 800);
}

// ---- Auth Modal HTML ----
function injectAuthModals() {
  const container = document.getElementById('auth-modals');
  if (!container) return;

  container.innerHTML = `
    <!-- Login Modal -->
    <div class="modal-overlay" id="modal-login">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">🔑 Masuk ke PawsID</div>
          <button class="modal-close" data-close-modal="modal-login">✕</button>
        </div>
        <div class="modal-body">
          <div class="alert alert-warning">
            <span class="alert-icon">🧪</span>
            <div><strong>Demo Simulasi:</strong> Data akun dan sesi tersimpan di browser lokal. Ini bukan sistem autentikasi nyata.</div>
          </div>
          <div class="alert alert-info">
            <span class="alert-icon">💡</span>
            <div>
              <strong>Akun Demo:</strong><br>
              Admin: <code>admin@pawsid.demo</code> / <code>admin123</code><br>
              Adopter: <code>sari@demo.com</code> / <code>user123</code>
            </div>
          </div>
          <form id="form-login" novalidate>
            <div class="form-group">
              <label class="form-label">Email <span class="required">*</span></label>
              <input type="email" class="form-control" id="login-email" placeholder="email@contoh.com" required>
              <div class="form-error" id="err-login-email">Masukkan email yang valid.</div>
            </div>
            <div class="form-group mt-16">
              <label class="form-label">Kata Sandi <span class="required">*</span></label>
              <input type="password" class="form-control" id="login-password" placeholder="Kata sandi" required>
              <div class="form-error" id="err-login-password">Kata sandi tidak boleh kosong.</div>
            </div>
            <div id="login-general-error" class="alert alert-danger mt-16" style="display:none"></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline-gray" data-close-modal="modal-login">Batal</button>
          <button class="btn btn-primary" onclick="handleLogin()">Masuk</button>
        </div>
      </div>
    </div>

    <!-- Register Modal -->
    <div class="modal-overlay" id="modal-register">
      <div class="modal modal-lg">
        <div class="modal-header">
          <div class="modal-title">🐾 Buat Akun PawsID</div>
          <button class="modal-close" data-close-modal="modal-register">✕</button>
        </div>
        <div class="modal-body">
          <div class="alert alert-warning">
            <span class="alert-icon">🧪</span>
            <div><strong>Demo Simulasi:</strong> Data akun disimpan di browser lokal (localStorage). Tidak ada verifikasi KTP atau identitas nyata.</div>
          </div>
          <form id="form-register" novalidate>
            <div class="form-section">
              <div class="form-section-title">Informasi Akun</div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Nama Lengkap <span class="required">*</span></label>
                  <input type="text" class="form-control" id="reg-name" placeholder="Nama kamu" required>
                  <div class="form-error" id="err-reg-name">Nama tidak boleh kosong.</div>
                </div>
                <div class="form-group">
                  <label class="form-label">Email <span class="required">*</span></label>
                  <input type="email" class="form-control" id="reg-email" placeholder="email@contoh.com" required>
                  <div class="form-error" id="err-reg-email">Masukkan email yang valid.</div>
                </div>
              </div>
              <div class="form-row mt-16">
                <div class="form-group">
                  <label class="form-label">Kata Sandi <span class="required">*</span></label>
                  <input type="password" class="form-control" id="reg-password" placeholder="Min. 6 karakter" required>
                  <div class="form-error" id="err-reg-password">Kata sandi min. 6 karakter.</div>
                </div>
                <div class="form-group">
                  <label class="form-label">Nomor Telepon</label>
                  <input type="tel" class="form-control" id="reg-phone" placeholder="08xx-xxxx-xxxx">
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="form-section-title">Profil Adopter</div>
              <div class="form-group">
                <label class="form-label">Alamat Tempat Tinggal</label>
                <input type="text" class="form-control" id="reg-address" placeholder="Kota / Kecamatan">
              </div>
              <div class="form-row mt-16">
                <div class="form-group">
                  <label class="form-label">Pengalaman Memelihara Hewan</label>
                  <select class="form-control" id="reg-experience">
                    <option value="pertama_kali">Pertama kali</option>
                    <option value="sedikit">Pernah, tapi masih belajar</option>
                    <option value="berpengalaman">Berpengalaman</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Jenis Tempat Tinggal</label>
                  <select class="form-control" id="reg-housing">
                    <option value="rumah">Rumah</option>
                    <option value="apartemen">Apartemen</option>
                    <option value="kos">Kos / Kontrakan</option>
                  </select>
                </div>
              </div>
              <div class="form-row mt-16">
                <div class="form-group">
                  <label class="form-label">Punya Halaman / Taman?</label>
                  <select class="form-control" id="reg-yard">
                    <option value="0">Tidak</option>
                    <option value="1">Ya</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Punya Hewan Peliharaan Lain?</label>
                  <select class="form-control" id="reg-other-pets">
                    <option value="0">Tidak</option>
                    <option value="1">Ya</option>
                  </select>
                </div>
              </div>
              <div class="form-group mt-16">
                <label class="form-label">Tentang Diri Kamu (opsional)</label>
                <textarea class="form-control" id="reg-bio" rows="2" placeholder="Ceritakan sedikit tentang dirimu dan kenapa ingin mengadopsi..."></textarea>
              </div>
            </div>

            <div id="register-general-error" class="alert alert-danger" style="display:none"></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline-gray" data-close-modal="modal-register">Batal</button>
          <button class="btn btn-primary" onclick="handleRegister()">Buat Akun</button>
        </div>
      </div>
    </div>
  `;
}

// ---- Auth handlers ----
function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  let valid = true;

  document.getElementById('login-email').classList.remove('is-invalid');
  document.getElementById('login-password').classList.remove('is-invalid');
  document.getElementById('login-general-error').style.display = 'none';

  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    document.getElementById('login-email').classList.add('is-invalid');
    valid = false;
  }
  if (!password) {
    document.getElementById('login-password').classList.add('is-invalid');
    valid = false;
  }
  if (!valid) return;

  const result = loginUser(email, password);
  if (result.error) {
    const el = document.getElementById('login-general-error');
    el.style.display = 'flex';
    el.innerHTML = `<span class="alert-icon">❌</span> ${result.error}`;
    return;
  }

  closeModal('modal-login');
  showToast(`Selamat datang, ${result.user.name}! 🎉`, 'success');
  setTimeout(() => {
    const isRoot = !window.location.pathname.includes('/pages/');
    if (result.user.role === 'admin') {
      window.location.href = isRoot ? 'pages/admin.html' : 'admin.html';
    } else {
      window.location.reload();
    }
  }, 800);
}

function handleRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const phone = document.getElementById('reg-phone').value.trim();
  const address = document.getElementById('reg-address').value.trim();
  const experience = document.getElementById('reg-experience').value;
  const housing = document.getElementById('reg-housing').value;
  const hasYard = document.getElementById('reg-yard').value === '1';
  const hasOtherPets = document.getElementById('reg-other-pets').value === '1';
  const bio = document.getElementById('reg-bio').value.trim();
  let valid = true;

  ['reg-name', 'reg-email', 'reg-password'].forEach(id => {
    document.getElementById(id).classList.remove('is-invalid');
  });
  document.getElementById('register-general-error').style.display = 'none';

  if (!name) { document.getElementById('reg-name').classList.add('is-invalid'); valid = false; }
  if (!email || !/\S+@\S+\.\S+/.test(email)) { document.getElementById('reg-email').classList.add('is-invalid'); valid = false; }
  if (!password || password.length < 6) { document.getElementById('reg-password').classList.add('is-invalid'); valid = false; }
  if (!valid) return;

  const result = registerUser({ name, email, password, phone, address, experience, housing, hasYard, hasOtherPets, bio });
  if (result.error) {
    const el = document.getElementById('register-general-error');
    el.style.display = 'flex';
    el.innerHTML = `<span class="alert-icon">❌</span> ${result.error}`;
    return;
  }

  // Auto login after register
  loginUser(email, password);
  closeModal('modal-register');
  showToast(`Akun berhasil dibuat! Selamat datang, ${name}! 🎉`, 'success');
  setTimeout(() => window.location.reload(), 800);
}

// ---- Animal card HTML ----
function renderAnimalCard(animal, onclick) {
  const statusClass = statusBadgeClass(animal.status);
  const statusText = statusLabel(animal.status);
  const traitsHtml = (animal.traits || []).slice(0, 2).map(t => `<span class="trait-tag">${t}</span>`).join('');
  const vacBadge = animal.vaccinated
    ? '<span class="badge badge-vaccinated">✓ Vaksin</span>'
    : '<span class="badge badge-not-vaccinated">✗ Belum Vaksin</span>';

  return `
    <div class="animal-card" onclick="${onclick || `openAnimalDetail('${animal.id}')`}">
      <div class="animal-card-img-wrap">
        <img src="${animal.photo}" alt="${animal.name}" class="animal-card-img" loading="lazy" onerror="this.src='https://via.placeholder.com/400x200?text=${animal.name}'">
        <div class="animal-card-status">
          <span class="badge ${statusClass}">${statusText}</span>
        </div>
      </div>
      <div class="animal-card-body">
        <div class="animal-card-top">
          <div>
            <div class="animal-card-name">${animalTypeIcon(animal.type)} ${animal.name}</div>
            <div class="animal-card-breed">${animal.breed}</div>
          </div>
          <span class="badge ${animal.type === 'kucing' ? 'badge-cat' : 'badge-dog'}">${animal.type}</span>
        </div>
        <div class="animal-card-meta">
          <span class="animal-card-meta-item">📍 ${animal.location}</span>
          <span class="animal-card-meta-item">🗓️ ${animal.age} ${animal.ageUnit}</span>
          <span class="animal-card-meta-item">${animal.gender === 'betina' ? '♀️' : '♂️'} ${animal.gender}</span>
        </div>
        <div>${vacBadge}</div>
        <div class="animal-card-traits">${traitsHtml}</div>
      </div>
      <div class="animal-card-footer">
        <span style="font-size:0.8rem;color:var(--gray-500)">${animal.shelter}</span>
        <button class="btn btn-primary btn-sm">Lihat Detail</button>
      </div>
    </div>`;
}

// ---- Animal detail modal HTML ----
function openAnimalDetail(id) {
  const animal = getAnimalById(id);
  if (!animal) return;
  const user = getCurrentUser();

  const statusClass = statusBadgeClass(animal.status);
  const statusText = statusLabel(animal.status);

  let adoptBtn = '';
  if (animal.status === 'tersedia') {
    if (!user) {
      adoptBtn = `<button class="btn btn-primary btn-full mt-16" onclick="closeModal('modal-animal-detail'); openModal('modal-login')">Masuk untuk Mengajukan Adopsi</button>`;
    } else if (user.role === 'admin') {
      adoptBtn = `<div class="alert alert-info mt-16"><span class="alert-icon">ℹ️</span> Admin tidak dapat mengajukan adopsi.</div>`;
    } else {
      adoptBtn = `<button class="btn btn-primary btn-full mt-16" onclick="openAdoptionForm('${animal.id}')">🐾 Ajukan Adopsi</button>`;
    }
  } else if (animal.status === 'dalam proses') {
    adoptBtn = `<div class="alert alert-warning mt-16"><span class="alert-icon">⏳</span> Hewan ini sedang dalam proses adopsi.</div>`;
  } else if (animal.status === 'diadopsi') {
    adoptBtn = `<div class="alert alert-info mt-16"><span class="alert-icon">🎉</span> Hewan ini sudah diadopsi dan menemukan rumah baru!</div>`;
  }

  const traitsHtml = (animal.traits || []).map(t => `<span class="trait-tag">${t}</span>`).join('');

  document.getElementById('modal-animal-detail-body').innerHTML = `
    <div class="animal-detail-grid">
      <div class="animal-detail-photos">
        <img src="${animal.photo}" alt="${animal.name}" class="animal-detail-main-img" onerror="this.src='https://via.placeholder.com/600x320?text=${animal.name}'">
      </div>
      <div class="animal-detail-info">
        <div class="animal-detail-name">${animalTypeIcon(animal.type)} ${animal.name}</div>
        <div class="animal-detail-breed">${animal.breed} · ${animal.gender}</div>
        <div class="animal-detail-badges">
          <span class="badge ${statusClass}">${statusText}</span>
          <span class="badge ${animal.type === 'kucing' ? 'badge-cat' : 'badge-dog'}">${animal.type}</span>
          ${animal.vaccinated ? '<span class="badge badge-vaccinated">✓ Sudah Vaksin</span>' : '<span class="badge badge-not-vaccinated">✗ Belum Vaksin</span>'}
          ${animal.neutered ? '<span class="badge" style="background:#e3f2fd;color:#1565c0">✓ Steril</span>' : ''}
        </div>
        <div class="info-grid">
          <div class="info-item"><div class="info-item-label">Umur</div><div class="info-item-value">${animal.age} ${animal.ageUnit}</div></div>
          <div class="info-item"><div class="info-item-label">Jenis Kelamin</div><div class="info-item-value">${animal.gender}</div></div>
          <div class="info-item"><div class="info-item-label">Lokasi</div><div class="info-item-value">${animal.location}</div></div>
          <div class="info-item"><div class="info-item-label">Kondisi Kesehatan</div><div class="info-item-value">${animal.health}</div></div>
        </div>
        <div class="detail-section">
          <div class="detail-section-title">Karakter</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">${traitsHtml}</div>
        </div>
        <div class="detail-section">
          <div class="detail-section-title">Tentang ${animal.name}</div>
          <p style="font-size:0.9rem;color:var(--gray-700);line-height:1.7">${animal.description}</p>
        </div>
        <div class="detail-section">
          <div class="detail-section-title">Informasi Shelter</div>
          <div class="shelter-card">
            <div class="shelter-name">🏠 ${animal.shelter}</div>
            <div class="shelter-meta">📞 ${animal.shelterPhone}</div>
            <div class="shelter-meta">📍 ${animal.shelterAddress}</div>
          </div>
        </div>
        ${adoptBtn}
      </div>
    </div>`;

  openModal('modal-animal-detail');
}

// ---- Adoption form ----
function openAdoptionForm(animalId) {
  const animal = getAnimalById(animalId);
  if (!animal) return;
  const user = getCurrentUser();
  if (!user) { openModal('modal-login'); return; }

  document.getElementById('adopt-animal-id').value = animalId;

  document.getElementById('modal-adopt-title').textContent = `Ajukan Adopsi — ${animal.name}`;
  document.getElementById('adopt-animal-preview').innerHTML = `
    <div style="display:flex;gap:14px;align-items:center;background:var(--gray-100);border-radius:var(--radius-sm);padding:14px;margin-bottom:16px">
      <img src="${animal.photo}" style="width:70px;height:70px;border-radius:var(--radius-sm);object-fit:cover">
      <div>
        <div style="font-weight:700;font-size:1rem">${animalTypeIcon(animal.type)} ${animal.name}</div>
        <div style="font-size:0.85rem;color:var(--gray-500)">${animal.breed} · ${animal.location}</div>
      </div>
    </div>`;

  // Pre-fill user data
  document.getElementById('adopt-motivation').value = '';
  document.getElementById('adopt-living').value = user.address ? `Tinggal di ${user.housing || 'rumah'} di ${user.address}.` : '';
  document.getElementById('adopt-error').style.display = 'none';

  closeModal('modal-animal-detail');
  openModal('modal-adopt');
}

function handleAdoptSubmit() {
  const user = getCurrentUser();
  if (!user) { openModal('modal-login'); return; }

  const animalId = document.getElementById('adopt-animal-id').value;
  const motivation = document.getElementById('adopt-motivation').value.trim();
  const livingCondition = document.getElementById('adopt-living').value.trim();

  document.getElementById('adopt-motivation').classList.remove('is-invalid');
  document.getElementById('adopt-error').style.display = 'none';

  if (!motivation || motivation.length < 20) {
    document.getElementById('adopt-motivation').classList.add('is-invalid');
    document.getElementById('adopt-error').style.display = 'flex';
    document.getElementById('adopt-error').innerHTML = '<span class="alert-icon">❌</span> Tuliskan motivasi kamu (min. 20 karakter).';
    return;
  }

  const result = submitApplication({ animalId, adopterId: user.id, motivation, livingCondition });
  if (result.error) {
    document.getElementById('adopt-error').style.display = 'flex';
    document.getElementById('adopt-error').innerHTML = `<span class="alert-icon">❌</span> ${result.error}`;
    return;
  }

  closeModal('modal-adopt');
  showToast('Pengajuan adopsi berhasil dikirim! Status: Menunggu Peninjauan 📋', 'success', 4000);

  // Refresh if on catalog
  if (typeof renderCatalog === 'function') renderCatalog();
}

// ---- Inject adoption form modal ----
function injectAdoptModal() {
  const container = document.getElementById('adopt-modal-container');
  if (!container) return;
  container.innerHTML = `
    <div class="modal-overlay" id="modal-adopt">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title" id="modal-adopt-title">Ajukan Adopsi</div>
          <button class="modal-close" data-close-modal="modal-adopt">✕</button>
        </div>
        <div class="modal-body">
          <div class="alert alert-warning">
            <span class="alert-icon">🧪</span>
            <div><strong>Simulasi Demo:</strong> Pengajuan ini disimpan di browser lokal dan tidak diproses secara nyata.</div>
          </div>
          <div id="adopt-animal-preview"></div>
          <input type="hidden" id="adopt-animal-id">
          <form novalidate>
            <div class="form-group">
              <label class="form-label">Motivasi Mengadopsi <span class="required">*</span></label>
              <textarea class="form-control" id="adopt-motivation" rows="4" placeholder="Ceritakan kenapa kamu ingin mengadopsi hewan ini dan bagaimana kamu akan merawatnya... (min. 20 karakter)"></textarea>
              <div class="form-hint">Min. 20 karakter. Admin akan membaca motivasi ini untuk mempertimbangkan pengajuanmu.</div>
            </div>
            <div class="form-group mt-16">
              <label class="form-label">Kondisi Tempat Tinggal</label>
              <textarea class="form-control" id="adopt-living" rows="2" placeholder="Jelaskan kondisi rumah/apartemenmu, apakah ada halaman, dll."></textarea>
            </div>
            <div id="adopt-error" class="alert alert-danger mt-16" style="display:none"></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline-gray" data-close-modal="modal-adopt">Batal</button>
          <button class="btn btn-primary" onclick="handleAdoptSubmit()">Kirim Pengajuan</button>
        </div>
      </div>
    </div>`;
}

// ---- Animal detail modal container ----
function injectAnimalDetailModal() {
  const container = document.getElementById('animal-detail-modal-container');
  if (!container) return;
  container.innerHTML = `
    <div class="modal-overlay" id="modal-animal-detail">
      <div class="modal modal-xl">
        <div class="modal-header">
          <div class="modal-title">Detail Hewan</div>
          <button class="modal-close" data-close-modal="modal-animal-detail">✕</button>
        </div>
        <div class="modal-body" id="modal-animal-detail-body">
          <div class="loader-wrap"><div class="loader"></div></div>
        </div>
      </div>
    </div>`;
}
