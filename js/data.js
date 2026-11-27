// ============================================================
// DATA.JS — Demo data loader + localStorage seed
// ============================================================

const DB_KEYS = {
  animals: 'adopsi_animals',
  users: 'adopsi_users',
  applications: 'adopsi_applications',
  reports: 'adopsi_reports',
  currentUser: 'adopsi_current_user'
};

// ---- Default seed users (fiktif / demo) ----
const SEED_USERS = [
  {
    id: 'u001',
    name: 'Admin Shelter',
    email: 'admin@pawsid.demo',
    password: 'admin123',
    role: 'admin',
    phone: '08111000001',
    address: 'Jakarta, Indonesia',
    bio: 'Admin platform PawsID',
    experience: 'berpengalaman',
    housing: 'rumah',
    hasYard: true,
    hasOtherPets: false,
    joinDate: '2026-01-01'
  },
  {
    id: 'u002',
    name: 'Budi Santoso',
    email: 'budi@demo.com',
    password: 'user123',
    role: 'user',
    phone: '08222000002',
    address: 'Semarang, Jawa Tengah',
    bio: 'Pecinta anjing sejak kecil',
    experience: 'berpengalaman',
    housing: 'rumah',
    hasYard: true,
    hasOtherPets: false,
    joinDate: '2026-03-10'
  },
  {
    id: 'u003',
    name: 'Sari Dewi',
    email: 'sari@demo.com',
    password: 'user123',
    role: 'user',
    phone: '08333000003',
    address: 'Jakarta Selatan, DKI Jakarta',
    bio: 'Tinggal di apartemen, ingin punya kucing',
    experience: 'pertama_kali',
    housing: 'apartemen',
    hasYard: false,
    hasOtherPets: false,
    joinDate: '2026-09-20'
  }
];

// ---- Default seed applications ----
const SEED_APPLICATIONS = [
  {
    id: 'app001',
    animalId: 'a004',
    adopterId: 'u003',
    status: 'menunggu',
    motivation: 'Saya sangat ingin memiliki anjing teman sejak lama. Buddy terlihat cocok dengan keluarga dan saya yakin bisa merawatnya.',
    livingCondition: 'Tinggal di apartemen 2 kamar, ada ruang bermain yang cukup.',
    submittedAt: '2026-11-20T09:30:00',
    reviewedAt: null,
    adminNote: null
  },
  {
    id: 'app002',
    animalId: 'a010',
    adopterId: 'u003',
    status: 'menunggu',
    motivation: 'Coco sangat cocok untuk apartemen dan saya yakin bisa memberikan perawatan terbaik.',
    livingCondition: 'Apartemen dengan balkon kecil di lantai 7.',
    submittedAt: '2026-11-21T14:15:00',
    reviewedAt: null,
    adminNote: null
  },
  {
    id: 'app003',
    animalId: 'a008',
    adopterId: 'u002',
    status: 'disetujui',
    motivation: 'Sudah punya pengalaman merawat anjing. Brownie kelihatan sangat cocok dengan gaya hidup saya.',
    livingCondition: 'Rumah dengan halaman belakang yang luas di perumahan.',
    submittedAt: '2026-02-15T10:00:00',
    reviewedAt: '2026-02-20T14:00:00',
    adminNote: 'Profil adopter sangat baik, pengalaman cukup, kondisi rumah ideal.'
  }
];

// ---- Default seed post-adoption reports ----
const SEED_REPORTS = [
  {
    id: 'rpt001',
    applicationId: 'app003',
    animalId: 'a008',
    adopterId: 'u002',
    reportDate: '2026-04-01',
    notes: 'Brownie sudah sangat betah di rumah baru. Ia sangat akrab dengan anak-anak saya dan suka bermain di halaman setiap sore. Berat badannya naik 1 kg dan terlihat sangat sehat.',
    submittedAt: '2026-04-01T10:00:00'
  }
];

// ============================================================
// DATABASE OPERATIONS
// ============================================================

function dbGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function dbSet(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Initialize DB with seed data if empty
async function initDatabase() {
  // Seed users if not present
  if (!dbGet(DB_KEYS.users)) {
    dbSet(DB_KEYS.users, SEED_USERS);
  }
  if (!dbGet(DB_KEYS.applications)) {
    dbSet(DB_KEYS.applications, SEED_APPLICATIONS);
  }
  if (!dbGet(DB_KEYS.reports)) {
    dbSet(DB_KEYS.reports, SEED_REPORTS);
  }

  // Load animals from JSON file via Fetch API
  if (!dbGet(DB_KEYS.animals)) {
    try {
      const res = await fetch('./data/animals.json');
      const animals = await res.json();
      dbSet(DB_KEYS.animals, animals);
    } catch (e) {
      console.warn('Could not fetch animals.json, using empty array.', e);
      dbSet(DB_KEYS.animals, []);
    }
  }
}

// ============================================================
// ANIMAL OPERATIONS
// ============================================================

function getAnimals() { return dbGet(DB_KEYS.animals) || []; }

function getAnimalById(id) { return getAnimals().find(a => a.id === id) || null; }

function saveAnimals(animals) { dbSet(DB_KEYS.animals, animals); }

function addAnimal(animal) {
  const animals = getAnimals();
  animal.id = 'a' + Date.now();
  animals.push(animal);
  saveAnimals(animals);
  return animal;
}

function updateAnimal(id, updates) {
  const animals = getAnimals();
  const idx = animals.findIndex(a => a.id === id);
  if (idx !== -1) {
    animals[idx] = { ...animals[idx], ...updates };
    saveAnimals(animals);
    return animals[idx];
  }
  return null;
}

function deleteAnimal(id) {
  const animals = getAnimals().filter(a => a.id !== id);
  saveAnimals(animals);
}

function filterAnimals({ search = '', type = '', location = '', status = '' } = {}) {
  return getAnimals().filter(a => {
    const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.breed.toLowerCase().includes(search.toLowerCase());
    const matchType = !type || a.type === type;
    const matchLocation = !location || a.location.toLowerCase().includes(location.toLowerCase());
    const matchStatus = !status || a.status === status;
    return matchSearch && matchType && matchLocation && matchStatus;
  });
}

// ============================================================
// USER OPERATIONS
// ============================================================

function getUsers() { return dbGet(DB_KEYS.users) || []; }

function getUserById(id) { return getUsers().find(u => u.id === id) || null; }

function saveUsers(users) { dbSet(DB_KEYS.users, users); }

function registerUser({ name, email, password, phone, address, experience, housing, hasYard, hasOtherPets, bio }) {
  const users = getUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: 'Email sudah terdaftar.' };
  }
  const user = {
    id: 'u' + Date.now(),
    name, email, password, phone,
    address: address || '',
    bio: bio || '',
    experience: experience || 'pertama_kali',
    housing: housing || 'rumah',
    hasYard: !!hasYard,
    hasOtherPets: !!hasOtherPets,
    role: 'user',
    joinDate: new Date().toISOString().split('T')[0]
  };
  users.push(user);
  saveUsers(users);
  return { user };
}

function loginUser(email, password) {
  const user = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) return { error: 'Email atau kata sandi salah.' };
  dbSet(DB_KEYS.currentUser, user);
  return { user };
}

function logoutUser() {
  localStorage.removeItem(DB_KEYS.currentUser);
}

function getCurrentUser() { return dbGet(DB_KEYS.currentUser); }

function updateUserProfile(id, updates) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...updates };
    saveUsers(users);
    dbSet(DB_KEYS.currentUser, users[idx]);
    return users[idx];
  }
  return null;
}

// ============================================================
// APPLICATION OPERATIONS
// ============================================================

function getApplications() { return dbGet(DB_KEYS.applications) || []; }

function getApplicationById(id) { return getApplications().find(a => a.id === id) || null; }

function saveApplications(apps) { dbSet(DB_KEYS.applications, apps); }

function submitApplication({ animalId, adopterId, motivation, livingCondition }) {
  const apps = getApplications();
  // Check for duplicate pending application
  const existing = apps.find(a => a.animalId === animalId && a.adopterId === adopterId && a.status === 'menunggu');
  if (existing) return { error: 'Kamu sudah mengajukan adopsi untuk hewan ini dan sedang menunggu peninjauan.' };
  const app = {
    id: 'app' + Date.now(),
    animalId, adopterId,
    status: 'menunggu',
    motivation,
    livingCondition,
    submittedAt: new Date().toISOString(),
    reviewedAt: null,
    adminNote: null
  };
  apps.push(app);
  saveApplications(apps);
  // Update animal status
  updateAnimal(animalId, { status: 'dalam proses' });
  return { application: app };
}

function reviewApplication(id, decision, adminNote) {
  const apps = getApplications();
  const idx = apps.findIndex(a => a.id === id);
  if (idx !== -1) {
    apps[idx].status = decision; // 'disetujui' | 'ditolak'
    apps[idx].adminNote = adminNote || null;
    apps[idx].reviewedAt = new Date().toISOString();
    saveApplications(apps);
    // Update animal status accordingly
    if (decision === 'disetujui') {
      updateAnimal(apps[idx].animalId, { status: 'diadopsi', adopterId: apps[idx].adopterId });
    } else if (decision === 'ditolak') {
      // Check if other pending apps exist
      const otherPending = apps.some(a => a.id !== id && a.animalId === apps[idx].animalId && a.status === 'menunggu');
      if (!otherPending) {
        updateAnimal(apps[idx].animalId, { status: 'tersedia', adopterId: null });
      }
    }
    return apps[idx];
  }
  return null;
}

function getApplicationsByUser(userId) {
  return getApplications().filter(a => a.adopterId === userId);
}

function getApplicationsByAnimal(animalId) {
  return getApplications().filter(a => a.animalId === animalId);
}

// ============================================================
// POST-ADOPTION REPORTS
// ============================================================

function getReports() { return dbGet(DB_KEYS.reports) || []; }

function saveReports(reports) { dbSet(DB_KEYS.reports, reports); }

function submitReport({ applicationId, animalId, adopterId, reportDate, notes }) {
  const reports = getReports();
  const report = {
    id: 'rpt' + Date.now(),
    applicationId, animalId, adopterId,
    reportDate,
    notes,
    submittedAt: new Date().toISOString()
  };
  reports.push(report);
  saveReports(reports);
  return report;
}

function getReportsByUser(userId) {
  return getReports().filter(r => r.adopterId === userId);
}

function getReportsByAnimal(animalId) {
  return getReports().filter(r => r.animalId === animalId);
}

// ============================================================
// HELPERS
// ============================================================

function formatDate(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatDateTime(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function statusLabel(status) {
  const map = {
    tersedia: 'Tersedia',
    'dalam proses': 'Dalam Proses',
    diadopsi: 'Diadopsi',
    menunggu: 'Menunggu Peninjauan',
    disetujui: 'Disetujui',
    ditolak: 'Ditolak'
  };
  return map[status] || status;
}

function statusBadgeClass(status) {
  const map = {
    tersedia: 'badge-available',
    'dalam proses': 'badge-process',
    diadopsi: 'badge-adopted',
    menunggu: 'badge-pending',
    disetujui: 'badge-approved',
    ditolak: 'badge-rejected'
  };
  return map[status] || 'badge-pending';
}

function animalTypeIcon(type) {
  return type === 'kucing' ? '🐱' : '🐶';
}
