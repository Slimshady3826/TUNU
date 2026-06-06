/* ============================================================
   TUNU — Main JavaScript
   Handles: Login, Sidebar, Navbar, Profile, Journal,
            Peer Stories, Mood Tracker, Guided Journal,
            Find Support, Confidential Help, Toasts, Logout
   ============================================================ */

'use strict';

/* ── Toast notification ── */
function showToast(message, type = 'info') {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 320);
  }, 3200);
}

/* ── Sync nav avatar ── */
function syncNavAvatar() {
  const savedPhoto = localStorage.getItem('profilePhoto');
  const navAvatar = document.getElementById('nav-avatar');
  if (navAvatar && savedPhoto) navAvatar.src = savedPhoto;
  const savedUsername = localStorage.getItem('profileUsername') || localStorage.getItem('username');
  const navUsername = document.getElementById('nav-username');
  if (navUsername && savedUsername) navUsername.textContent = savedUsername;
}

/* ── Logout ── */
function handleLogout() {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to log out?')) {
      window.location.href = 'index.html';
    }
  });
}

/* ── Generic modal helper ── */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('active'); document.body.style.overflow = ''; }
}

/* ============================================================
   NAVBAR
   ============================================================ */
function initNavbar() {
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!navToggle || !navMenu) return;
  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = navMenu.classList.toggle('active');
    navToggle.querySelector('i').className = open ? 'fas fa-times' : 'fas fa-bars';
  });
  document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
      navMenu.classList.remove('active');
      const icon = navToggle.querySelector('i');
      if (icon) icon.className = 'fas fa-bars';
    }
  });
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      const icon = navToggle.querySelector('i');
      if (icon) icon.className = 'fas fa-bars';
    });
  });
}

/* ============================================================
   SIDEBAR
   ============================================================ */
function initSidebar() {
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const closeSidebar = document.getElementById('close-sidebar');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay') || (() => {
    const el = document.createElement('div');
    el.id = 'sidebar-overlay'; el.className = 'sidebar-overlay';
    document.body.appendChild(el); return el;
  })();
  if (!sidebar) return;
  const open = () => { sidebar.classList.add('active'); overlay.classList.add('active'); document.body.classList.add('sidebar-open'); };
  const close = () => { sidebar.classList.remove('active'); overlay.classList.remove('active'); document.body.classList.remove('sidebar-open'); };
  sidebarToggle?.addEventListener('click', () => sidebar.classList.contains('active') ? close() : open());
  closeSidebar?.addEventListener('click', close);
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sidebar.classList.contains('active')) close(); });
  sidebar.querySelectorAll('.sidebar-menu li a').forEach(link => {
    link.addEventListener('click', () => { if (window.innerWidth <= 768) close(); });
  });
}

/* ============================================================
   LOGIN
   ============================================================ */
function initLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-password');
  const rememberCheck = document.getElementById('remember');
  const errorDiv = document.getElementById('error-message');
  const googleBtn = document.getElementById('google-btn');
  const googleSuccess = document.getElementById('google-signin-success');
  const userName = document.getElementById('user-name');
  const userEmail = document.getElementById('user-email');
  const googleSignoutBtn = document.getElementById('google-signout');

  const rememberedUser = localStorage.getItem('rememberedUsername');
  if (rememberedUser && usernameInput) { usernameInput.value = rememberedUser; if (rememberCheck) rememberCheck.checked = true; }

  toggleBtn?.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    toggleBtn.querySelector('i').className = isHidden ? 'fas fa-eye-slash' : 'fas fa-eye';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (errorDiv) errorDiv.textContent = '';
    const user = usernameInput.value.trim();
    const pass = passwordInput.value.trim();
    if (!user) { showError('Please enter your username or email.'); return; }
    if (!pass) { showError('Please enter your password.'); return; }
    if (pass.length < 6) { showError('Password must be at least 6 characters.'); return; }
    if (rememberCheck?.checked) { localStorage.setItem('rememberedUsername', user); } else { localStorage.removeItem('rememberedUsername'); }
    localStorage.setItem('username', user);
    localStorage.setItem('loginMethod', 'Manual');
    localStorage.setItem('lastLogin', new Date().toLocaleString());
    window.location.href = 'dashboard.html';
  });

  function showError(msg) { if (errorDiv) { errorDiv.textContent = msg; errorDiv.style.display = 'block'; } }

  const GOOGLE_CLIENT_ID = '797533536173-legefd55ev2kofvmqp0fdifcbevkvglt.apps.googleusercontent.com';

  function handleGoogleCredential(response) {
    try {
      const base64 = response.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const info = JSON.parse(decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')));

      // Store all Google profile info
      localStorage.setItem('username', info.name || 'User');
      localStorage.setItem('profileUsername', info.name || 'User');
      localStorage.setItem('userEmail', info.email || '');
      localStorage.setItem('loginMethod', 'Google');
      localStorage.setItem('lastLogin', new Date().toLocaleString());
      localStorage.setItem('accountCreated', localStorage.getItem('accountCreated') || new Date().toLocaleString());

      // Save Google profile picture if available
      if (info.picture) {
        localStorage.setItem('profilePhoto', info.picture);
      }

      // Update success UI (if visible on page)
      if (userName) userName.textContent = info.name || 'User';
      if (userEmail) userEmail.textContent = info.email || '';
      if (googleBtn) googleBtn.style.display = 'none';
      if (googleSuccess) googleSuccess.style.display = 'block';

      // Redirect to dashboard
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    } catch (err) {
      showError('Google Sign-In failed. Please try again.');
    }
  }

  function initGoogleSignIn() {
    if (GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) return;
    if (window.location.protocol === 'file:') return;
    if (typeof google === 'undefined' || !google.accounts) return;

    try {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
        auto_select: true,           // One Tap: auto-selects if only one account
        cancel_on_tap_outside: false // keep prompt visible
      });

      // Render the One Tap prompt automatically
      google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          // One Tap wasn't shown — silently fall back to button click
        }
      });

      // Also render a styled Sign-In button inside #google-one-tap-btn if present
      const oneTapTarget = document.getElementById('google-one-tap-btn');
      if (oneTapTarget) {
        google.accounts.id.renderButton(oneTapTarget, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width: oneTapTarget.offsetWidth || 280
        });
      }
    } catch (err) {}
  }

  googleBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    if (GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) { showError('Paste your Google Client ID into script.js to enable this.'); return; }
    if (window.location.protocol === 'file:') { showError('Google Sign-In requires a web server (not file://).'); return; }
    if (typeof google !== 'undefined' && google.accounts) { google.accounts.id.prompt(); } else { showError('Google library failed to load. Check your internet connection.'); }
  });

  googleSignoutBtn?.addEventListener('click', () => {
    if (typeof google !== 'undefined') google.accounts?.id?.disableAutoSelect();
    if (googleSuccess) googleSuccess.style.display = 'none';
    if (googleBtn) googleBtn.style.display = 'flex';
  });

  document.querySelector('.forgot-password')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (errorDiv) {
      errorDiv.textContent = 'A password reset email has been sent. Please check your inbox.';
      errorDiv.style.cssText = 'display:block; color: var(--sage); background: rgba(110,231,183,0.1); border-color: rgba(110,231,183,0.25);';
      setTimeout(() => { errorDiv.textContent = ''; errorDiv.style.cssText = ''; }, 5000);
    }
  });

  // Wait for Google library to load, then init
  if (typeof google !== 'undefined' && google.accounts) {
    initGoogleSignIn();
  } else {
    window.addEventListener('load', initGoogleSignIn);
  }
}

/* ============================================================
   PROFILE
   ============================================================ */
function initProfile() {
  const profileImage = document.getElementById('profile-image');
  if (!profileImage) return;
  const uploadInput = document.getElementById('upload-input');
  const cameraBtn = document.getElementById('camera-btn');
  const avatarBtn = document.getElementById('avatar-btn');
  const removeBtn = document.getElementById('remove-btn');
  const cameraModal = document.getElementById('camera-modal');
  const cameraFeed = document.getElementById('camera-feed');
  const cameraCanvas = document.getElementById('camera-canvas');
  const captureBtn = document.getElementById('capture-btn');
  const retakeBtn = document.getElementById('retake-btn');
  const usePhotoBtn = document.getElementById('use-photo-btn');
  const closeCamModal = document.getElementById('close-camera-modal');
  const avatarModal = document.getElementById('avatar-modal');
  const avatarOptions = document.querySelectorAll('.avatar-option');
  const closeAvatarModal = document.getElementById('close-avatar-modal');
  let stream = null, capturedData = null;
  const DEFAULT_AVATAR = 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
  const savedPhoto = localStorage.getItem('profilePhoto');
  if (savedPhoto) { profileImage.src = savedPhoto; syncNavAvatar(); }
  function setPhoto(src) { profileImage.src = src; localStorage.setItem('profilePhoto', src); syncNavAvatar(); }
  uploadInput?.addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('Image must be under 5MB', 'error'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => { setPhoto(ev.target.result); showToast('Photo uploaded!', 'success'); };
    reader.readAsDataURL(file);
  });
  async function openCamera() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      cameraFeed.srcObject = stream; cameraCanvas.hidden = true; cameraFeed.hidden = false;
      captureBtn.hidden = false; retakeBtn.hidden = true; usePhotoBtn.hidden = true; capturedData = null;
      cameraModal.classList.add('active');
    } catch { showToast('Camera access denied.', 'error'); }
  }
  function closeCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null; cameraFeed.srcObject = null; }
  cameraBtn?.addEventListener('click', openCamera);
  closeCamModal?.addEventListener('click', () => { closeCamera(); cameraModal.classList.remove('active'); });
  captureBtn?.addEventListener('click', () => {
    const ctx = cameraCanvas.getContext('2d');
    cameraCanvas.width = cameraFeed.videoWidth; cameraCanvas.height = cameraFeed.videoHeight;
    ctx.drawImage(cameraFeed, 0, 0); capturedData = cameraCanvas.toDataURL('image/jpeg', 0.85);
    cameraCanvas.hidden = false; cameraFeed.hidden = true; captureBtn.hidden = true; retakeBtn.hidden = false; usePhotoBtn.hidden = false;
  });
  retakeBtn?.addEventListener('click', () => { capturedData = null; cameraCanvas.hidden = true; cameraFeed.hidden = false; captureBtn.hidden = false; retakeBtn.hidden = true; usePhotoBtn.hidden = true; });
  usePhotoBtn?.addEventListener('click', () => { if (capturedData) { setPhoto(capturedData); closeCamera(); cameraModal.classList.remove('active'); showToast('Photo saved!', 'success'); } });
  avatarBtn?.addEventListener('click', () => avatarModal.classList.add('active'));
  closeAvatarModal?.addEventListener('click', () => avatarModal.classList.remove('active'));
  avatarOptions.forEach(av => {
    av.addEventListener('click', () => {
      avatarOptions.forEach(a => a.classList.remove('selected')); av.classList.add('selected');
      setPhoto(av.src); avatarModal.classList.remove('active'); showToast('Avatar selected!', 'success');
    });
  });
  removeBtn?.addEventListener('click', () => { profileImage.src = DEFAULT_AVATAR; localStorage.removeItem('profilePhoto'); syncNavAvatar(); showToast('Photo removed', 'info'); });
  window.addEventListener('click', (e) => {
    if (e.target === avatarModal) avatarModal.classList.remove('active');
    if (e.target === cameraModal) { closeCamera(); cameraModal.classList.remove('active'); }
  });
  const togglePw = document.getElementById('toggle-profile-password');
  const pwInput = document.getElementById('p-password');
  togglePw?.addEventListener('click', () => {
    const isHidden = pwInput.type === 'password';
    pwInput.type = isHidden ? 'text' : 'password';
    togglePw.querySelector('i').className = isHidden ? 'fas fa-eye-slash' : 'fas fa-eye';
  });
  const savedUser = localStorage.getItem('profileUsername') || localStorage.getItem('username') || '';
  const savedEmail = localStorage.getItem('profileEmail') || localStorage.getItem('userEmail') || '';
  const puInput = document.getElementById('p-username');
  const peInput = document.getElementById('p-email');
  if (puInput && savedUser) puInput.value = savedUser;
  if (peInput && savedEmail) peInput.value = savedEmail;
  document.getElementById('save-profile')?.addEventListener('click', () => {
    const u = puInput?.value.trim(); const em = peInput?.value.trim();
    if (u) { localStorage.setItem('profileUsername', u); localStorage.setItem('username', u); }
    if (em) { localStorage.setItem('profileEmail', em); localStorage.setItem('userEmail', em); }
    syncNavAvatar(); showToast('Profile saved successfully!', 'success');
  });
  document.getElementById('cancel-profile')?.addEventListener('click', () => {
    if (puInput) puInput.value = savedUser; if (peInput) peInput.value = savedEmail;
    showToast('Changes discarded', 'info');
  });
}

/* ============================================================
   SIGN IN DETAILS
   ============================================================ */
function initSignInDetails() {
  const detailUsername = document.getElementById('detail-username');
  if (!detailUsername) return;
  const loginMethod = localStorage.getItem('loginMethod') || 'Manual';
  const savedEmail = localStorage.getItem('profileEmail') || localStorage.getItem('userEmail') || 'Not provided';
  const savedUsername = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'User';
  let accountCreated = localStorage.getItem('accountCreated');
  if (!accountCreated) { accountCreated = new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }); localStorage.setItem('accountCreated', accountCreated); }
  const lastLogin = new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  localStorage.setItem('lastLogin', lastLogin);
  detailUsername.textContent = savedUsername;
  const emailEl = document.getElementById('detail-email'); if (emailEl) emailEl.textContent = savedEmail;
  const methodEl = document.getElementById('detail-login-method');
  if (methodEl) methodEl.innerHTML = loginMethod === 'Google' ? '<i class="fab fa-google" style="color:#EA4335"></i> Google' : '<i class="fas fa-user-shield"></i> Manual';
  const lastLoginEl = document.getElementById('detail-last-login'); if (lastLoginEl) lastLoginEl.textContent = lastLogin;
  const createdEl = document.getElementById('detail-account-created'); if (createdEl) createdEl.textContent = accountCreated;
}

/* ============================================================
   JOURNAL (plain)
   ============================================================ */
function initJournal() {
  const journalTextarea = document.getElementById('journal-textarea');
  const journalStatus = document.getElementById('journal-status');
  const clearJournalBtn = document.getElementById('clear-journal-btn');
  if (!journalTextarea || !journalStatus) return;
  const STORAGE_KEY = 'tuNuJournalContent';
  const SAVED_AT_KEY = 'tuNuJournalSavedAt';
  let saveTimeout = null;
  function updateSavedState() {
    const savedAt = localStorage.getItem(SAVED_AT_KEY);
    journalStatus.textContent = savedAt ? `Last saved ${new Date(savedAt).toLocaleString()}` : 'Your journal is private and saved locally.';
  }
  function saveJournal() { localStorage.setItem(STORAGE_KEY, journalTextarea.value); localStorage.setItem(SAVED_AT_KEY, new Date().toISOString()); updateSavedState(); }
  function scheduleSave() {
    if (saveTimeout) clearTimeout(saveTimeout);
    journalStatus.textContent = 'Autosaving...';
    saveTimeout = setTimeout(() => { saveJournal(); saveTimeout = null; }, 500);
  }
  journalTextarea.value = localStorage.getItem(STORAGE_KEY) || '';
  updateSavedState();
  journalTextarea.addEventListener('input', scheduleSave);
  journalTextarea.addEventListener('blur', saveJournal);
  window.addEventListener('beforeunload', saveJournal);
  clearJournalBtn?.addEventListener('click', () => {
    if (!confirm('Clear your journal? This cannot be undone.')) return;
    journalTextarea.value = '';
    localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(SAVED_AT_KEY);
    updateSavedState(); showToast('Journal cleared.', 'info');
  });
}

/* ============================================================
   SIGNUP
   ============================================================ */
function initSignup() {
  const form = document.getElementById('signup-form');
  if (!form) return;
  const fullnameInput = document.getElementById('fullname');
  const emailInput = document.getElementById('signup-email');
  const passwordInput = document.getElementById('signup-password');
  const confirmInput = document.getElementById('confirm-password');
  const termsCheck = document.getElementById('terms');
  const errorDiv = document.getElementById('error-message');
  const successDiv = document.getElementById('success-message');
  function setError(msg) { if (errorDiv) { errorDiv.textContent = msg; errorDiv.style.display = 'block'; } }
  function clearMessages() { if (errorDiv) { errorDiv.textContent = ''; errorDiv.style.display = 'none'; } if (successDiv) { successDiv.textContent = ''; successDiv.style.display = 'none'; } }
  document.getElementById('toggle-signup-password')?.addEventListener('click', function () { const h = passwordInput.type === 'password'; passwordInput.type = h ? 'text' : 'password'; this.querySelector('i').className = h ? 'fas fa-eye-slash' : 'fas fa-eye'; });
  document.getElementById('toggle-confirm-password')?.addEventListener('click', function () { const h = confirmInput.type === 'password'; confirmInput.type = h ? 'text' : 'password'; this.querySelector('i').className = h ? 'fas fa-eye-slash' : 'fas fa-eye'; });
  passwordInput?.addEventListener('input', () => { const v = passwordInput.value; passwordInput.style.borderColor = v.length === 0 ? '' : validPassword(v) ? 'rgba(110,231,183,0.6)' : 'rgba(248,113,113,0.6)'; });
  confirmInput?.addEventListener('input', () => { const v = confirmInput.value; confirmInput.style.borderColor = v.length === 0 ? '' : passwordInput.value === v ? 'rgba(110,231,183,0.6)' : 'rgba(248,113,113,0.6)'; });
  function validPassword(p) { return p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
  form.addEventListener('submit', (e) => {
    e.preventDefault(); clearMessages();
    const name = fullnameInput.value.trim(); const email = emailInput.value.trim(); const pass = passwordInput.value; const conf = confirmInput.value;
    if (!name) { setError('Please enter your full name.'); return; }
    if (name.length < 3) { setError('Name must be at least 3 characters.'); return; }
    if (!validEmail(email)) { setError('Please enter a valid email address.'); return; }
    if (!validPassword(pass)) { setError('Password needs 8+ chars, uppercase, lowercase & numbers.'); return; }
    if (pass !== conf) { setError('Passwords do not match.'); return; }
    if (!termsCheck.checked) { setError('Please accept the Terms & Conditions.'); return; }
    localStorage.setItem('user_' + email, JSON.stringify({ fullname: name, email, createdAt: new Date().toISOString() }));
    localStorage.setItem('username', name); localStorage.setItem('userEmail', email);
    localStorage.setItem('accountCreated', new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    if (successDiv) { successDiv.textContent = 'Account created! Redirecting to login…'; successDiv.style.display = 'block'; }
    setTimeout(() => { window.location.href = 'index.html'; }, 2000);
  });
}

/* ============================================================
   DASHBOARD CARD MODALS
   ============================================================ */
function initDashboardCards() {
  // Peer Stories
  document.getElementById('card-peer-stories')?.addEventListener('click', () => { openModal('peer-stories-modal'); initPeerStories(); });
  document.getElementById('close-peer-stories')?.addEventListener('click', () => closeModal('peer-stories-modal'));

  // Mood Tracker
  document.getElementById('card-mood-tracker')?.addEventListener('click', () => { openModal('mood-tracker-modal'); initMoodTracker(); });
  document.getElementById('close-mood-tracker')?.addEventListener('click', () => closeModal('mood-tracker-modal'));

  // Guided Journal
  document.getElementById('card-guided-journal')?.addEventListener('click', () => { openModal('guided-journal-modal'); initGuidedJournal(); });
  document.getElementById('close-guided-journal')?.addEventListener('click', () => closeModal('guided-journal-modal'));

  // Find Support
  document.getElementById('card-find-support')?.addEventListener('click', () => openModal('find-support-modal'));
  document.getElementById('close-find-support')?.addEventListener('click', () => closeModal('find-support-modal'));

  // Confidential Help
  document.getElementById('card-confidential')?.addEventListener('click', () => openModal('confidential-modal'));
  document.getElementById('close-confidential')?.addEventListener('click', () => closeModal('confidential-modal'));

  // Close on backdrop click
  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal.active').forEach(m => closeModal(m.id));
  });
}

/* ============================================================
   PEER STORIES
   ============================================================ */
let storiesInitialized = false;

const PEER_STORIES = [
  { name: "Aaliya", age: 16, topic: "Anxiety", location: "Nairobi, Kenya", story: "For years I thought being anxious all the time was just who I was. I'd skip class because the idea of speaking felt unbearable. When I finally talked to a school counselor, she helped me understand that anxiety is something you manage — not something that defines you. I now use breathing techniques before tests and I've passed every one since.", outcome: "Now a peer mentor for younger students." },
  { name: "Amara", age: 17, topic: "Loss & Grief", location: "Lagos, Nigeria", story: "I lost my dad when I was 14. I didn't cry for months — I just went numb. Eventually the grief came out as anger. I broke things, shouted at my mum, pushed everyone away. A teacher noticed and quietly connected me with a grief support group. Hearing other kids talk about loss made me feel less like a monster.", outcome: "Volunteers at a youth bereavement centre." },
  { name: "Andre", age: 15, topic: "Bullying", location: "Cape Town, South Africa", story: "They called me names every single day because I was quiet and liked art. I started skipping lunch to hide in the art room. My art teacher noticed my work getting darker and asked about it. She didn't lecture me — she just listened. Together we created a mural about resilience that still hangs in the hall.", outcome: "Studying graphic design; the bullying stopped after the mural." },
  { name: "Ariana", age: 18, topic: "Eating Disorder", location: "Johannesburg, South Africa", story: "Social media made me feel like my body was wrong. I started restricting food, then binging in secret. It took two years before I told anyone. My older sister held me while I cried and the next day she drove me to a specialist. Recovery is not linear — some days I still struggle — but I know I'm worth more than a number on a scale.", outcome: "Advocates for media literacy in schools." },
  { name: "Blessing", age: 14, topic: "Depression", location: "Accra, Ghana", story: "I smiled at school every day but cried every night. Nobody knew. I started writing everything in a journal — every dark thought — and one day I read it back and scared myself. I showed my mum one page. She didn't panic; she held me. That one moment changed everything. We found a counselor together.", outcome: "Helps run a weekly feelings check-in at her school." },
  { name: "Carlos", age: 17, topic: "Substance Use", location: "Mexico City, Mexico", story: "I started smoking weed at 14 to feel less alone at parties. By 16 it was every day before school. My grades tanked. A coach I respected pulled me aside and said 'I see you struggling — not judging you, just seeing you.' Nobody had ever said that. I went to a youth recovery group and found real friends there.", outcome: "Nine months clean; coaches a junior football team." },
  { name: "Chloe", age: 16, topic: "Self-Harm", location: "Melbourne, Australia", story: "I used pain to feel in control when everything else felt chaotic. I hid it for over a year. Eventually a friend noticed and instead of freaking out, she said 'I'm not going anywhere — but please tell someone who can help.' I called a helpline that night. The counselor was so calm and kind it surprised me.", outcome: "Trained as a mental health first-aider." },
  { name: "Damini", age: 15, topic: "Depression", location: "Mumbai, India", story: "When the pandemic hit I felt completely cut off from everyone. The loneliness turned into depression that felt like a fog I couldn't shake. My mum noticed I stopped eating properly and found me a therapist online. Therapy helped me understand my patterns and gave me tools I still use every day.", outcome: "Hopes to become a child psychologist." },
  { name: "Daniel", age: 17, topic: "Identity & Sexuality", location: "Toronto, Canada", story: "Coming out felt impossible in my family. I kept it secret for years and the weight of hiding nearly broke me. I found an online LGBTQ+ support group where nobody knew my name. The acceptance I felt there gave me strength. I came out to my best friend first — he shrugged and said 'cool, what do you want for lunch?'", outcome: "Runs an inclusive club at his school." },
  { name: "David", age: 16, topic: "Academic Pressure", location: "Seoul, South Korea", story: "I studied 14 hours a day because my parents expected perfection. One night I sat on the bathroom floor and couldn't move. I realised I was exhausted not just physically but emotionally. I started waking up 20 minutes early each day just to sit quietly and breathe. That small act changed how I approached the rest of the day.", outcome: "Scored well in exams and now protects his rest time fiercely." },
  { name: "Destiny", age: 15, topic: "Family Conflict", location: "Houston, USA", story: "My parents fought every night. I'd lie in bed counting the sounds — chairs scraping, doors slamming. I started having panic attacks at school. A school counselor taught me grounding techniques and helped me set up a safe space I could go to when home felt unsafe.", outcome: "Staying with her aunt and doing well in school." },
  { name: "Diya", age: 17, topic: "Anxiety", location: "Delhi, India", story: "My anxiety manifested as perfectionism. I'd rewrite essays ten times. I cried before every exam. I finally told my teacher and she said something I'll never forget: 'You are not your grade.' I started therapy and learned that good enough really can be enough.", outcome: "Now mentors other students with exam anxiety." },
  { name: "Elena", age: 18, topic: "Trauma", location: "Kyiv, Ukraine", story: "After everything my country went through, I carried fear in my body constantly. Loud sounds would send me under a table. A humanitarian worker introduced me to art therapy — I painted what I couldn't say. The colours helped me process what words couldn't reach.", outcome: "Studying fine arts; sharing her work internationally." },
  { name: "Elijah", age: 14, topic: "ADHD & School", location: "Atlanta, USA", story: "School felt like being asked to sit still in a tornado. I was labelled 'disruptive' and 'lazy' my whole life. When I was finally diagnosed with ADHD at 13, I almost cried with relief — I wasn't broken, my brain just worked differently. With the right support I'm now one of the top students in creative writing.", outcome: "Writing a graphic novel about a superhero with ADHD." },
  { name: "Emma", age: 16, topic: "Social Anxiety", location: "London, UK", story: "I'd rehearse conversations in my head for hours before having them. I turned down every party invitation for two years. CBT therapy helped me challenge the catastrophic thoughts one by one. The first time I went to a social event and stayed for two hours I texted my therapist immediately.", outcome: "Has a group of five close friends she sees weekly." },
  { name: "Eshe", age: 17, topic: "Racial Identity & Belonging", location: "Mombasa, Kenya", story: "I went to a school where I always felt 'too African' for some kids and 'not African enough' for others. I couldn't find where I fit. A creative writing class became my refuge. I wrote about my grandmother's stories, my neighbourhood sounds, the smell of coconut rice. Writing helped me own my identity.", outcome: "Published a short story collection at 17." },
  { name: "Ethan", age: 15, topic: "Loneliness", location: "Sydney, Australia", story: "I was surrounded by people but felt invisible. I moved schools twice and never found my people. I joined an online gaming community and made a friend in another country. That friendship reminded me connection exists — I just had to look in different places.", outcome: "Now volunteers at a youth loneliness helpline." },
  { name: "Faith", age: 16, topic: "Body Image", location: "Lagos, Nigeria", story: "Being called 'too big' since childhood left me hating mirrors. I wore baggy clothes in summer heat. A wellness programme at school introduced me to body-neutral thinking — focusing on what my body can do, not what it looks like. I ran my first 5K this year and cried at the finish line.", outcome: "Training for a 10K run." },
  { name: "Farida", age: 17, topic: "Depression & Faith", location: "Nairobi, Kenya", story: "Depression made me feel distant from my faith, which scared me even more. I felt like I was failing at being Muslim. A counselor who understood both mental health and faith helped me see they weren't in conflict — that seeking help was an act of trust in God's plan.", outcome: "Active in her mosque's youth mental health initiative." },
  { name: "Fatima", age: 15, topic: "Grief & Loss", location: "Casablanca, Morocco", story: "My grandmother raised me. When she passed, I stopped speaking for three weeks. My family thought I was being dramatic. I wasn't — I was shattered. A school psychologist validated my grief in a way my family couldn't. Naming the loss, being allowed to be sad, began my healing.", outcome: "Writes letters to her grandmother in her journal every week." },
  { name: "Felix", age: 16, topic: "Anger & Trauma", location: "Kampala, Uganda", story: "I punched walls. I got suspended twice. Everyone saw the anger but nobody asked what was underneath it. Underneath was fear — fear that I was unlovable after what happened to me as a child. Therapy helped me trace the anger back to its source and work through it safely.", outcome: "Studying psychology and plans to work with at-risk youth." },
  { name: "Gabrielle", age: 18, topic: "OCD", location: "Paris, France", story: "I spent hours checking locks, counting steps, repeating phrases. I thought I was going crazy. When I learned it was OCD I was relieved and terrified at once. ERP therapy was hard — facing my fears deliberately — but it worked. I now leave the house without checking the lock more than once.", outcome: "Studying neuroscience at university." },
  { name: "Gracelyn", age: 16, topic: "Depression", location: "Nebraska, USA", story: "I was a cheerleader. Nobody guessed I was depressed. I didn't fit the image in my head of what depression looked like, so I dismissed my own pain for too long. When I finally got help, the therapist helped me reconnect with what brought me joy — my puppy, my team, my future.", outcome: "Became an advocate for teen mental health awareness." },
  { name: "Hannah", age: 15, topic: "Panic Attacks", location: "Berlin, Germany", story: "My first panic attack happened in a maths test. I thought I was dying. After that I feared the fear itself. My doctor explained what was happening in my body during panic and that took away some of its power. Knowing it couldn't kill me helped me ride through the waves instead of drowning.", outcome: "Has gone six months without a full panic attack." },
  { name: "Hassan", age: 17, topic: "Poverty & Stress", location: "Mombasa, Kenya", story: "Worrying about whether we'd eat that week made studying feel pointless. I carried shame about being poor every day. A teacher who grew up poor herself pulled me aside and told me her story. She helped me access a bursary that changed my entire trajectory.", outcome: "First in his family to finish secondary school." },
  { name: "Imani", age: 16, topic: "Self-Worth", location: "Dar es Salaam, Tanzania", story: "I believed I was a burden to everyone around me. I apologised for existing. Therapy helped me trace this belief back to specific moments and challenge them. I learned the difference between feeling like a burden and being one — they are not the same thing.", outcome: "Training as a peer counselor." },
  { name: "Isabella", age: 17, topic: "Relationship Abuse", location: "São Paulo, Brazil", story: "My first boyfriend controlled what I wore and who I spoke to. I thought that was love. When I finally told a friend she said 'that is not what love looks like.' Those words broke through something. I left. It was scary and the best decision I ever made.", outcome: "Speaks at schools about healthy relationships." },
  { name: "Isaiah", age: 15, topic: "Violence & Safety", location: "Chicago, USA", story: "I've heard gunshots from my bedroom. Two friends were hurt last year. That kind of fear lives in your body. I found boxing — not to fight, but to release. The gym became the safest place I knew. My coach is the most stable adult I have.", outcome: "Competes regionally; applying for an arts scholarship." },
  { name: "Isla", age: 16, topic: "Eating & Body Image", location: "Edinburgh, Scotland", story: "I counted every calorie from age 13. Meals became maths. My hair started falling out before anyone intervened. Recovery meant learning that food is not the enemy — restriction was. I still have hard days, but they are fewer and I know how to ask for help.", outcome: "Learning to bake and enjoying it." },
  { name: "Jade", age: 17, topic: "Anxiety & School", location: "Wellington, New Zealand", story: "Before exams I'd convince myself I would fail, humiliate my family, ruin my future — from a single test. Cognitive behavioural therapy helped me see how catastrophically I was thinking. I still get nervous but I can talk myself down now instead of spiralling.", outcome: "Starting university this year." },
  { name: "James", age: 14, topic: "Autism & Isolation", location: "Manchester, UK", story: "Social rules felt like instructions written in a language I couldn't read. I spent every break time alone. A support group for neurodivergent teens changed everything — I found people who understood why eye contact is hard, why noise is painful, why I need routine.", outcome: "Passionate about coding; has an internship lined up." },
  { name: "Jasmine", age: 18, topic: "Depression & Medication", location: "Toronto, Canada", story: "Accepting medication felt like admitting defeat at first. Then I realised I'd never tell someone with diabetes not to take insulin. Mental illness is physical too. Medication helped level the ground so therapy could work. I'm the most functional I've ever been.", outcome: "First-year social work student." },
  { name: "Javier", age: 16, topic: "Immigration & Identity", location: "Madrid, Spain", story: "My family moved from Colombia when I was 10. I felt Spanish at school and Colombian at home — belonging fully to neither world. Writing stories about both helped me see that holding two cultures isn't a weakness; it's a superpower.", outcome: "Blogs in both Spanish and English." },
  { name: "Jerome", age: 17, topic: "Masculinity & Mental Health", location: "Accra, Ghana", story: "Boys weren't supposed to cry where I grew up. I bottled everything. By 16 the bottle was full and leaking. A male teacher who was open about his own therapy made it safe for me to try. Therapy saved my life — I say that plainly.", outcome: "Advocate for boys' mental health." },
  { name: "Jessica", age: 15, topic: "Perfectionism", location: "Singapore", story: "I cried over an A-minus. I made myself sick before school performances. My parents didn't push me — I pushed myself hardest. A psychologist helped me understand that my value wasn't tied to performance, and that I had been my own harshest critic my whole life.", outcome: "Took up pottery — a hobby where imperfection is the point." },
  { name: "Jordan", age: 16, topic: "Gender Identity", location: "Vancouver, Canada", story: "I didn't have the words for how I felt about my gender until I was 14. Finding those words — and finding a community online who used the same words — was like finally being able to see clearly. My school counselor helped me navigate a conversation with my parents.", outcome: "Active in LGBTQ+ youth advocacy." },
  { name: "Joshua", age: 17, topic: "Suicidal Thoughts", location: "Nairobi, Kenya", story: "I had a plan. I didn't tell anyone for months. Eventually I told one person — a cousin — and he stayed with me that entire night. He didn't know what to say and that was okay. In the morning he helped me call a helpline. I got support. I am still here and I'm glad.", outcome: "Training to become a crisis counsellor." },
  { name: "Julia", age: 15, topic: "Anxiety & Friendships", location: "Buenos Aires, Argentina", story: "I was terrified my friends secretly hated me. I'd read into every message and silence. The anxiety poisoned friendships that were actually healthy. Therapy helped me see the pattern and test my assumptions against evidence. Most of the time, reality was kinder than my thoughts.", outcome: "Has a stable friendship group for the first time." },
  { name: "Kai", age: 16, topic: "Non-binary Identity", location: "Amsterdam, Netherlands", story: "There was no word for me in my family's vocabulary. I found community online first, then in person. The more I was seen, the less I needed others' approval to feel real. My parents are learning slowly — they love me even as they struggle to understand.", outcome: "Peer support volunteer for questioning youth." },
  { name: "Kemi", age: 17, topic: "Toxic Friendships", location: "Ibadan, Nigeria", story: "My friendship group made me feel small to keep me close. Every compliment had a sting. I didn't recognise it as toxic until a new friend showed me what genuine care looked like by contrast. Leaving the group was painful and absolutely necessary.", outcome: "Happier with two close friends than she ever was with twelve." },
  { name: "Kevin", age: 14, topic: "Dyslexia & School", location: "Accra, Ghana", story: "I was told I was lazy and stupid for years. Reading felt like drowning in symbols. When I was assessed for dyslexia at 13, my teacher broke down — she realised how much she had misjudged me. With the right tools I now read for pleasure.", outcome: "Working on his first novel." },
  { name: "Kiri", age: 17, topic: "Indigenous Identity & Trauma", location: "Auckland, New Zealand", story: "I grew up disconnected from my Māori heritage because of intergenerational trauma. Reconnecting with culture through kapa haka gave me roots when I felt like I was floating. Understanding colonialism's impact on my family helped me stop blaming myself for the pain I carried.", outcome: "Teaching young children te reo Māori." },
  { name: "Kole", age: 17, topic: "Bullying & LGBTQ+", location: "Florida, USA", story: "Middle school was survival. I was bullied for being gay before I'd even told anyone. I learned to put on a performance of who I wasn't. High school I decided to stop hiding. I started an LGBTQ+ club, became the first male cheerleader, and found my people.", outcome: "Mental health advocate and cheerleading captain." },
  { name: "Laila", age: 16, topic: "Anxiety & Religion", location: "Cairo, Egypt", story: "My anxiety made me question my faith, and questioning my faith made my anxiety worse — a loop I couldn't escape. A counselor who understood both helped me see that doubt and faith can coexist, and that mental health care is not un-Islamic.", outcome: "Studying psychology to help others in similar situations." },
  { name: "Lena", age: 15, topic: "Parental Mental Illness", location: "Stockholm, Sweden", story: "My mum had severe depression. Sometimes I was the one looking after her. I grew up faster than I should have. A support group for children of parents with mental illness gave me back my childhood in a way — I realised I wasn't alone, and I wasn't responsible.", outcome: "Passionate about carers' rights for young people." },
  { name: "Leo", age: 17, topic: "Addiction & Recovery", location: "Dublin, Ireland", story: "Alcohol was how I coped with everything from age 15. I was good at hiding it. A physical health scare at 17 was the wake-up call. Rehab was the hardest and best thing I've done. Every day sober is a choice I'm proud of.", outcome: "Two years sober; speaks at youth schools about addiction." },
  { name: "Lexi", age: 15, topic: "Trauma & PTSD", location: "Cape Town, South Africa", story: "I witnessed something I cannot name here. For a year after I couldn't sleep, couldn't focus, relived it constantly. Trauma therapy helped me process it without having to relive it in detail. I learned the memory doesn't have to run my life.", outcome: "Back in school, doing well." },
  { name: "Lila", age: 16, topic: "Depression & Creativity", location: "Paris, France", story: "My depression made everything grey. I stopped painting — the thing I loved most. My therapist suggested I paint even when I didn't feel like it — not to make good art, but to make any art. That one suggestion slowly brought colour back into my days.", outcome: "Sells her art online." },
  { name: "Lina", age: 17, topic: "Chronic Illness & Mental Health", location: "Lisbon, Portugal", story: "Living with a chronic illness since I was 12 meant constant pain, hospital visits, and missing out. Depression followed. Therapy helped me grieve what I'd lost while building a life I loved within my limits. I can't change my body, but I've changed my relationship with it.", outcome: "Runs a blog for teens with chronic illness." },
  { name: "Lucas", age: 14, topic: "Anxiety & Sport", location: "Buenos Aires, Argentina", story: "I was a talented footballer but threw up before every match from anxiety. Coaches pushed me through it rather than addressing it. When I finally saw a sports psychologist, I learned visualisation and breathing techniques that changed everything.", outcome: "Playing at academy level." },
  { name: "Lucy", age: 18, topic: "Burnout", location: "Hong Kong", story: "I was student president, top of every class, in three clubs. I was also completely hollow inside. Burnout hit me like a wall. Taking a gap year felt like failure until I realised it was the most courageous thing I'd ever done.", outcome: "Starting university next year, with boundaries in place." },
  { name: "Luna", age: 15, topic: "Anxiety & New School", location: "Mexico City, Mexico", story: "Starting secondary school in a new city felt like jumping into deep water with no lifejacket. I didn't speak for the first two weeks. A kind librarian who let me sit quietly with her every lunch made school survivable. Small kindnesses matter enormously.", outcome: "Has a best friend she met in that library." },
  { name: "Maddie", age: 17, topic: "Depression & Substance Use", location: "Oregon, USA", story: "I dealt with depression by using substances from age 15. When my grandfather died the spiral deepened. Rehab and a sober support group helped me rebuild. I still have depression but I have real tools now — not substances that only made it worse.", outcome: "More than a year in recovery; dreams of becoming a nurse." },
  { name: "Maya", age: 16, topic: "Anxiety & Therapy", location: "New York, USA", story: "I saw a therapist for a year before I trusted her enough to say the real things. CBT helped me understand that my brain was lying to me — that the disaster I imagined almost never happened. Learning to question my thoughts rather than believe them was life-changing.", outcome: "Runs a mental health Instagram for teens." },
  { name: "Melissa", age: 18, topic: "Access to Care", location: "Texas, USA", story: "Growing up in an immigrant community, mental health was never spoken about. The stigma and the lack of accessible services meant I suffered in silence for years. I now advocate for culturally competent mental health care and for removing systemic barriers.", outcome: "Studying public health policy." },
  { name: "Mia", age: 15, topic: "Family Divorce", location: "Rome, Italy", story: "When my parents divorced I became the family mediator without anyone asking me to. I carried everyone's pain. A school counselor helped me see that it wasn't my job to hold the family together. I was allowed to be the child.", outcome: "Has started setting healthy emotional boundaries." },
  { name: "Michael", age: 16, topic: "Learning Difficulties & Self-Esteem", location: "Lagos, Nigeria", story: "I struggled to read out loud. Other kids laughed. I started hating school and then hating myself. A literacy specialist worked with me for a year and I discovered I wasn't unintelligent — I just learned differently. That distinction rebuilt my self-esteem.", outcome: "Strong reader now; mentors other students." },
  { name: "Mira", age: 17, topic: "Bipolar Disorder", location: "Mumbai, India", story: "My mood swings were so extreme that I thought I was just broken. Diagnosis at 16 was scary but also a relief. With medication, therapy and sleep routines I've built a stable life. I tell people: bipolar is manageable — it just takes the right support.", outcome: "Peer mentor for teens with mood disorders." },
  { name: "Mohamed", age: 16, topic: "Racism & Mental Health", location: "Birmingham, UK", story: "Experiencing racism daily wore me down in ways I didn't have language for. I internalised some of it — questioning my own worth. A youth worker who looked like me and understood my experience showed me that my anger was valid and that I deserved better.", outcome: "Active in anti-racism youth work." },
  { name: "Nadia", age: 17, topic: "Eating Disorder Recovery", location: "Warsaw, Poland", story: "My eating disorder convinced me I was being disciplined. I was actually disappearing. Inpatient treatment was the hardest thing I've ever done. Recovery means I can now sit with a meal and not hate myself. That is everything.", outcome: "Three years in recovery; training as a nutritional counsellor." },
  { name: "Nala", age: 15, topic: "Bullying & Self-Image", location: "Lusaka, Zambia", story: "Being teased for my dark skin made me wish I looked different. Colourism hurt in ways I couldn't articulate. An auntie who celebrated her own dark skin helped me see my beauty differently. I started photographing women who looked like me.", outcome: "Photography exhibition shown at a local gallery." },
  { name: "Nathan", age: 17, topic: "Anxiety & Sports Pressure", location: "Pretoria, South Africa", story: "Rugby was my identity and my prison. My worth was entirely tied to performance. When I got injured, I didn't know who I was without the sport. Therapy helped me find an identity beyond rugby — I discovered I loved poetry, of all things.", outcome: "Back playing, but poetry remains part of his life." },
  { name: "Nia", age: 16, topic: "Depression & Black Community Stigma", location: "Birmingham, UK", story: "In my community, mental illness wasn't real — you just needed to pray harder. I hid my depression for three years. When I finally told my mum, she surprised me. She cried and said she'd felt the same as a teenager and never told anyone. We found a therapist together.", outcome: "Mother and daughter both in therapy and closer than ever." },
  { name: "Nicolas", age: 15, topic: "Abandonment & Attachment", location: "Bogotá, Colombia", story: "My father left when I was eight. I spent years trying to earn people's love by being perfect and helpful. Therapy helped me understand that my father's choices said nothing about my worth. I'm learning to receive love I don't have to perform for.", outcome: "Building secure friendships for the first time." },
  { name: "Noah", age: 18, topic: "Autism & College Transition", location: "Boston, USA", story: "Transitioning to university was overwhelming in ways I couldn't explain to neurotypical peers. Everything changed at once — schedule, sensory environment, social rules. I found a disability support group and an autism-specific therapist. Structure saved me.", outcome: "Thriving in computer science; leading an autism awareness club." },
  { name: "Olivia", age: 16, topic: "Anxiety & Social Media", location: "London, UK", story: "Comparing myself to filtered, curated versions of people online left me constantly feeling inadequate. I deleted TikTok for three months as an experiment. The silence was uncomfortable then liberating. I use it differently now — with intention and time limits.", outcome: "Studies the psychology of social media use." },
  { name: "Omar", age: 17, topic: "Trauma & Masculinity", location: "Amman, Jordan", story: "Cultural expectations meant I couldn't speak about what I'd been through. Men in my family didn't do therapy. I found a male counselor through an anonymous online platform. The anonymity gave me a door I could actually walk through.", outcome: "Speaks openly about mental health in his community now." },
  { name: "Priya", age: 15, topic: "Academic Pressure & Anxiety", location: "Chennai, India", story: "My parents sacrificed everything for my education and I felt every rupee of that sacrifice on my chest. I developed migraines and sleep problems from stress. A school counselor helped me have an honest conversation with my parents — who didn't know the toll it was taking.", outcome: "Parents adjusted expectations; migraines gone." },
  { name: "Rachel", age: 17, topic: "Depression & Medication Journey", location: "Cape Town, South Africa", story: "Finding the right medication took two years and several trials. Each change was hard. I wanted to give up. My psychiatrist was patient and kept reminding me we were finding the combination that worked for my specific brain. We found it. It made therapy actually work.", outcome: "Stable for two years; passionate about mental health access." },
  { name: "Rahul", age: 16, topic: "Loneliness & Moving", location: "Bangalore, India", story: "We moved cities four times in five years. I stopped trying to make friends because goodbye hurt too much. I developed a rich inner world through books and music, which helped but also isolated me. Therapy helped me take the risk of connection again.", outcome: "Has three close friends in current city." },
  { name: "Riley", age: 15, topic: "Gender Dysphoria", location: "Portland, USA", story: "My body felt like a costume that didn't fit. I couldn't explain it to anyone. Finding language — gender dysphoria — and a supportive therapist changed everything. I'm not fully where I want to be yet but I'm on a path that feels like mine.", outcome: "Supported by affirming family and school." },
  { name: "Rose", age: 17, topic: "Anxiety & Physical Health", location: "Nairobi, Kenya", story: "My anxiety showed up as physical symptoms — chest tightness, stomach pain, dizziness. Doctors found nothing wrong physically. A referral to a psychologist connected the dots. Learning that anxiety is physical helped me take it seriously and seek proper support.", outcome: "Physical symptoms almost completely gone after therapy." },
  { name: "Roxy", age: 16, topic: "Toxic Relationship", location: "Auckland, New Zealand", story: "My first relationship was controlling and I didn't see it. My partner read my messages, decided who my friends were, monitored my location. I thought they were just protective. A friend printed a list of healthy vs unhealthy relationship signs and left it on my desk. I read it and cried.", outcome: "Left the relationship; in a healthy one now." },
  { name: "Ryan", age: 17, topic: "Depression & Sport", location: "Dublin, Ireland", story: "I was told sport would fix my depression. Exercise helps but it's not a cure. When I finally got therapy people were surprised — I seemed so confident, so athletic. That's the thing about depression: it doesn't look one way.", outcome: "Combines sport with therapy; doing well." },
  { name: "Sadie", age: 14, topic: "Anxiety & New School", location: "Toronto, Canada", story: "I made myself sick trying to fit in at a new school. I changed my accent, my clothes, my taste in music. The effort was exhausting. Eventually I stopped performing and just showed up as myself. I found one person who liked that version, and that was enough.", outcome: "Has found her friend group." },
  { name: "Samuel", age: 18, topic: "Poverty & Mental Health", location: "Kisumu, Kenya", story: "Growing up poor wasn't just about money — it was the constant shame, the hypervigilance, the fear that one problem would collapse everything. A social worker helped me access mental health support when I didn't believe I deserved it. I did.", outcome: "First in family to attend university." },
  { name: "Sara", age: 16, topic: "Chronic Anxiety", location: "Oslo, Norway", story: "I worried about everything — catastrophic thinking about small things. Lists helped me cope but also fed the anxiety. CBT therapy helped me sit with uncertainty instead of always trying to control it. Living with some uncertainty is okay. The sky has not fallen yet.", outcome: "Planning a solo travel trip — something anxiety used to make impossible." },
  { name: "Sarah", age: 17, topic: "Depression & Finding Purpose", location: "Johannesburg, South Africa", story: "I didn't see the point of anything for almost a year. Nothing brought me joy. Therapy helped me start very small — one thing a day that was just for me. Slowly the things I used to love came back. They didn't come back all at once, but they came back.", outcome: "Studying environmental science — a passion she rediscovered." },
  { name: "Sasha", age: 15, topic: "Trauma & Resilience", location: "Kyiv, Ukraine", story: "Living through war changes how your brain feels safe. I have nightmares. But I also have hope — because I've seen what humans can endure and still show up for each other. My community is my medicine.", outcome: "Learning multiple languages; plans to work in international aid." },
  { name: "Selena", age: 16, topic: "Eating Disorder & Recovery", location: "Los Angeles, USA", story: "Orthorexia — obsessive 'clean eating' — hid behind health language but was as destructive as any eating disorder. I didn't realise I was sick because it seemed virtuous. A nutritional therapist helped me reconnect with intuitive eating and challenge the rules I'd built.", outcome: "Eating without rules for the first time in years." },
  { name: "Simone", age: 17, topic: "Depression & Black Girl Magic", location: "Atlanta, USA", story: "I was told Black girls are strong and don't need help. That narrative nearly killed me. I needed help. I deserved help. Therapy with a Black therapist who understood my world was transformative — I didn't have to explain my cultural context. I could just heal.", outcome: "Created a mental health resource list specifically for Black teens." },
  { name: "Sofia", age: 15, topic: "Family Pressure & Identity", location: "Milan, Italy", story: "My family had my entire life planned. I didn't fit the plan. Every deviation was a disappointment. Therapy gave me language for the conflict between love and autonomy. I love my family and I'm building my own life — both things are true.", outcome: "Studying art against family wishes; winning awards." },
  { name: "Sophie", age: 18, topic: "Anxiety & University", location: "Melbourne, Australia", story: "University anxiety was so intense in first year I almost dropped out. I was too ashamed to access disability support until a flatmate normalised it by sharing her own experience. Knowing support existed and using it made the difference between leaving and thriving.", outcome: "Graduating with honours." },
  { name: "Stella", age: 16, topic: "Sleep & Mental Health", location: "Amsterdam, Netherlands", story: "I slept 4 hours a night for a year. I thought I was fine. Sleep deprivation masked my depression and made my anxiety worse. A sleep specialist and changes to my phone use at night transformed my mental health more than anything else.", outcome: "Sleeping 8 hours; mood dramatically improved." },
  { name: "Tariq", age: 17, topic: "Depression & Sport", location: "Riyadh, Saudi Arabia", story: "Athletics was my outlet but also my trap — I used exercise to punish myself when I felt low. A sports psychologist noticed the pattern and helped me find a healthier relationship with physical activity. Moving my body for joy, not punishment, changed everything.", outcome: "Still competing, now training sustainably." },
  { name: "Temi", age: 15, topic: "Academic Anxiety & Parents", location: "Abuja, Nigeria", story: "I changed my report card once. The shame of that has stayed with me longer than the grades themselves. I told my mum eventually — as an adult — and she said she wished I'd told her then. She wouldn't have reacted the way I feared. The fear was bigger than the reality.", outcome: "Stronger relationship with her mum now." },
  { name: "Thomas", age: 17, topic: "Anxiety & Driving Test", location: "Bristol, UK", story: "I failed my driving test seven times because of anxiety, not skill. My examiner once said 'you can clearly drive, something else is happening.' That observation led me to anxiety treatment. I passed on attempt eight. The celebration was not about driving.", outcome: "Uses the experience to talk to anxious peers about shame." },
  { name: "Tina", age: 16, topic: "Depression & Creativity", location: "Manila, Philippines", story: "Depression stole my voice. I used to sing every day; for two years I couldn't. Therapy helped me grieve that loss and start again — slowly, privately, without pressure to perform. The voice came back different, deeper somehow.", outcome: "Performing again, on her own terms." },
  { name: "Tomás", age: 18, topic: "Grief & Resilience", location: "Lisbon, Portugal", story: "My best friend died by suicide when we were 16. The guilt and grief were unbearable. Survivor guilt support groups helped me understand I couldn't have prevented it. I carry him with me. I speak about suicide prevention because of him.", outcome: "Volunteer with a suicide prevention organisation." },
  { name: "Uma", age: 16, topic: "Anxiety & Cultural Expectations", location: "Hyderabad, India", story: "Being the eldest daughter meant being the example — always capable, always composed. The performance of competence hid real anxiety. My younger sister noticed first. She didn't say anything — she just started sitting next to me without being asked. That quiet companionship broke something open.", outcome: "Closer to her sister than anyone else." },
  { name: "Valentina", age: 17, topic: "Trauma & Healing", location: "Buenos Aires, Argentina", story: "I experienced sexual harassment at 15 and told nobody for a year. The silence was its own trauma. When I finally told a trusted teacher she took it seriously, believed me, and helped me access support. Being believed was the beginning of healing.", outcome: "Advocates for students' safety in schools." },
  { name: "Victor", age: 16, topic: "Loneliness & Online Community", location: "Lagos, Nigeria", story: "I had no friends I could be real with. My online community knew me better than anyone in my physical life. When I shared something vulnerable there and was met with kindness, I cried. That kindness showed me what connection could feel like — and motivated me to seek it offline too.", outcome: "Has a small group of real friends offline now." },
  { name: "Vivian", age: 17, topic: "Depression & Academic Success", location: "Seoul, South Korea", story: "Top grades and deep depression coexisted in me for three years. Nobody thought to look because my marks were good. I eventually broke down in front of a teacher. She said 'I've been worried about you' — and that sentence, that she had noticed, meant everything.", outcome: "Now checks in on high-achieving peers who might be struggling." },
  { name: "William", age: 15, topic: "Anxiety & New School", location: "Sydney, Australia", story: "I transferred schools mid-year. Social hierarchies were already set. I spent three months watching from the outside. A teacher assigned me as project partner to someone who became my closest friend. Sometimes the best things happen by accident.", outcome: "Integrated fully; plays in the school band." },
  { name: "Yasmin", age: 17, topic: "Anxiety & Family Expectations", location: "Kuala Lumpur, Malaysia", story: "The pressure to represent my family perfectly in a new country was suffocating. I developed anxiety attacks in Year 11. My counselor helped me see that I was trying to carry generations of hope on my teenage shoulders. I put some of it down and breathed.", outcome: "Earning her own success, at her own pace." },
  { name: "Yusuf", age: 16, topic: "Trauma & Football", location: "Mogadishu, Somalia", story: "Football was the one constant when everything around me changed. I used it to avoid thinking about the violence I'd witnessed. Eventually I couldn't run from the memories. A counselor at a sports NGO helped me process trauma using sport as the entry point.", outcome: "Playing for a regional youth team; studying for exams." },
  { name: "Zara", age: 15, topic: "Anxiety & Sleep", location: "Dubai, UAE", story: "Racing thoughts kept me awake until 3am every night. I was exhausted but wired. A CBT therapist introduced me to sleep hygiene practices and cognitive restructuring for night-time worry. My first week of proper sleep felt like waking up in a different, better life.", outcome: "Sleeps well; anxiety significantly reduced." },
  { name: "Zoe", age: 17, topic: "Depression & Friendship", location: "Cape Town, South Africa", story: "Depression made me push everyone away. I was convinced they'd leave eventually anyway — so I made them leave first. A therapist helped me see the self-fulfilling prophecy I'd created. I started letting one friend back in. Then another. Then another.", outcome: "Has rebuilt her social world slowly and sustainably." },
  { name: "Zuri", age: 14, topic: "Body Image & Social Media", location: "Nairobi, Kenya", story: "I compared my body to influencers online from age 11. By 13 I was restricting food and hiding it from my family. A school nurse noticed my weight loss and connected me with a nutritionist and counselor. I'm learning that my body doesn't need to look like a filter.", outcome: "Unfollowed every account that made her feel small." },
];

function initPeerStories() {
  if (storiesInitialized) return;
  storiesInitialized = true;

  const container = document.getElementById('stories-container');
  const alphabetNav = document.getElementById('alphabet-nav');
  const searchInput = document.getElementById('stories-search');

  const sorted = [...PEER_STORIES].sort((a, b) => a.name.localeCompare(b.name));

  function renderStories(list) {
    if (list.length === 0) {
      container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:40px;">No stories found. Try a different search.</p>';
      return;
    }
    // Group by first letter
    const groups = {};
    list.forEach(s => {
      const letter = s.name[0].toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(s);
    });

    container.innerHTML = Object.keys(groups).sort().map(letter => `
      <div class="story-letter-group" id="letter-${letter}">
        <div class="story-letter-header">${letter}</div>
        <div class="stories-grid">
          ${groups[letter].map(s => `
            <div class="story-card">
              <div class="story-card-header">
                <div class="story-avatar">${s.name[0]}</div>
                <div>
                  <div class="story-name">${s.name}, ${s.age}</div>
                  <div class="story-location"><i class="fas fa-map-marker-alt"></i> ${s.location}</div>
                </div>
                <span class="story-topic-badge">${s.topic}</span>
              </div>
              <p class="story-text">${s.story}</p>
              <div class="story-outcome"><i class="fas fa-star"></i> ${s.outcome}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function buildAlphabet(list) {
    const letters = [...new Set(list.map(s => s.name[0].toUpperCase()))].sort();
    alphabetNav.innerHTML = letters.map(l => `<a class="alpha-btn" href="#letter-${l}" onclick="event.preventDefault();document.getElementById('letter-${l}')?.scrollIntoView({behavior:'smooth',block:'start'})">${l}</a>`).join('');
  }

  renderStories(sorted);
  buildAlphabet(sorted);

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    const filtered = sorted.filter(s => s.name.toLowerCase().includes(q) || s.topic.toLowerCase().includes(q) || s.location.toLowerCase().includes(q) || s.story.toLowerCase().includes(q));
    renderStories(filtered);
    buildAlphabet(filtered);
  });
}

/* ============================================================
   MOOD TRACKER
   ============================================================ */
let moodInitialized = false;
let selectedMood = null;
let selectedTags = [];

const MOOD_TIPS = {
  5: { emoji: '😄', label: 'Amazing', color: '#6EE7B7', tips: ['Savour this feeling — write down what made today great.', 'Reach out to someone you care about and share your joy.', 'Use this energy to tackle something you\'ve been putting off.', 'Express gratitude — it extends positive emotions.'] },
  4: { emoji: '🙂', label: 'Good', color: '#A78BFA', tips: ['Good days build momentum — keep going.', 'Reflect on what contributed to feeling good today.', 'A short walk can help maintain this positive energy.', 'Check in on a friend who might need a lift.'] },
  3: { emoji: '😐', label: 'Okay', color: '#FCD34D', tips: ['Neutral is okay — not every day needs to be extraordinary.', 'Try one small enjoyable activity to add some colour to your day.', 'Check your basics: water, food, rest.', 'Sometimes okay is exactly enough.'] },
  2: { emoji: '😔', label: 'Low', color: '#FB7185', tips: ['Low days are temporary, even when they don\'t feel it.', 'Be gentle with yourself — reduce unnecessary demands today.', 'Reach out to one person, even just to say hello.', 'Focus on one small thing you can control right now.', 'Rest is productive. Lying down is not giving up.'] },
  1: { emoji: '😢', label: 'Struggling', color: '#F87171', tips: ['You are not alone and this will not always feel this way.', 'Please consider talking to someone you trust today.', 'If you feel unsafe, reach out to a crisis line immediately.', 'Basic care first: a glass of water, a slow breath.', 'Your struggle is valid. Reaching out is brave.'], crisis: true },
};

function initMoodTracker() {
  if (moodInitialized) return;
  moodInitialized = true;

  const emojiRow = document.getElementById('mood-emoji-row');
  const labelDisplay = document.getElementById('mood-label-display');
  const noteSection = document.getElementById('mood-note-section');
  const tipSection = document.getElementById('mood-tip-section');
  const saveMoodBtn = document.getElementById('save-mood-btn');
  const clearHistoryBtn = document.getElementById('clear-mood-history');

  emojiRow?.querySelectorAll('.mood-emoji-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      emojiRow.querySelectorAll('.mood-emoji-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedMood = parseInt(btn.dataset.mood);
      const info = MOOD_TIPS[selectedMood];
      labelDisplay.innerHTML = `<span style="color:${info.color}">${info.emoji} ${info.label}</span>`;
      labelDisplay.style.display = 'block';
      noteSection.style.display = 'block';
      renderMoodTip(selectedMood);
    });
  });

  document.querySelectorAll('.mood-tag-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('selected');
      const tag = btn.dataset.tag;
      if (btn.classList.contains('selected')) {
        if (!selectedTags.includes(tag)) selectedTags.push(tag);
      } else {
        selectedTags = selectedTags.filter(t => t !== tag);
      }
    });
  });

  saveMoodBtn?.addEventListener('click', () => {
    if (!selectedMood) { showToast('Please select a mood first', 'error'); return; }
    const note = document.getElementById('mood-note')?.value.trim();
    const entry = {
      mood: selectedMood,
      label: MOOD_TIPS[selectedMood].label,
      emoji: MOOD_TIPS[selectedMood].emoji,
      tags: [...selectedTags],
      note,
      date: new Date().toISOString(),
      dateLabel: new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    };
    const history = JSON.parse(localStorage.getItem('tuNuMoodHistory') || '[]');
    history.unshift(entry);
    localStorage.setItem('tuNuMoodHistory', JSON.stringify(history.slice(0, 90)));
    showToast('Mood saved! 💛', 'success');
    // Reset
    selectedMood = null; selectedTags = [];
    emojiRow.querySelectorAll('.mood-emoji-btn').forEach(b => b.classList.remove('selected'));
    document.querySelectorAll('.mood-tag-btn').forEach(b => b.classList.remove('selected'));
    labelDisplay.style.display = 'none';
    noteSection.style.display = 'none';
    if (document.getElementById('mood-note')) document.getElementById('mood-note').value = '';
    renderMoodLog();
    renderMoodChart();
  });

  clearHistoryBtn?.addEventListener('click', () => {
    if (!confirm('Clear all mood history?')) return;
    localStorage.removeItem('tuNuMoodHistory');
    renderMoodLog();
    renderMoodChart();
    showToast('Mood history cleared', 'info');
  });

  renderMoodLog();
  renderMoodChart();
}

function renderMoodTip(mood) {
  const tipSection = document.getElementById('mood-tip-section');
  if (!tipSection) return;
  const info = MOOD_TIPS[mood];
  const crisisNote = info.crisis ? `<div class="mood-crisis-note"><i class="fas fa-heart"></i> If you're in crisis, please reach out: Kenya 0800 723 253 | International: befrienders.org</div>` : '';
  tipSection.style.display = 'block';
  tipSection.innerHTML = `
    <div class="mood-tip-header" style="border-left-color:${info.color}">
      <h4><i class="fas fa-lightbulb"></i> Tips for when you're feeling ${info.label.toLowerCase()}</h4>
    </div>
    <ul class="mood-tip-list">
      ${info.tips.map(t => `<li><i class="fas fa-check-circle" style="color:${info.color}"></i> ${t}</li>`).join('')}
    </ul>
    ${crisisNote}
  `;
}

function renderMoodLog() {
  const list = document.getElementById('mood-log-list');
  if (!list) return;
  const history = JSON.parse(localStorage.getItem('tuNuMoodHistory') || '[]');
  if (history.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px 0;">No mood entries yet. Log your first mood above!</p>';
    return;
  }
  list.innerHTML = history.slice(0, 14).map(e => `
    <div class="mood-log-item">
      <span class="mood-log-emoji">${e.emoji}</span>
      <div class="mood-log-info">
        <span class="mood-log-label">${e.label}</span>
        <span class="mood-log-date">${e.dateLabel}</span>
        ${e.tags?.length ? `<div class="mood-log-tags">${e.tags.map(t => `<span class="mood-log-tag">${t}</span>`).join('')}</div>` : ''}
        ${e.note ? `<div class="mood-log-note">"${e.note}"</div>` : ''}
      </div>
    </div>
  `).join('');
}

function renderMoodChart() {
  const canvas = document.getElementById('mood-chart');
  if (!canvas) return;
  const history = JSON.parse(localStorage.getItem('tuNuMoodHistory') || '[]');
  const last7 = history.slice(0, 7).reverse();
  const ctx = canvas.getContext('2d');
  const W = canvas.parentElement.offsetWidth || 500;
  canvas.width = W;
  ctx.clearRect(0, 0, W, canvas.height);
  const H = canvas.height;
  const pad = { top: 20, bottom: 40, left: 40, right: 20 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;

  if (last7.length === 0) {
    ctx.fillStyle = 'rgba(248,244,238,0.3)';
    ctx.font = '14px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Log moods to see your chart here', W / 2, H / 2);
    return;
  }

  const colors = { 5: '#6EE7B7', 4: '#A78BFA', 3: '#FCD34D', 2: '#FB7185', 1: '#F87171' };

  // Y gridlines
  for (let i = 1; i <= 5; i++) {
    const y = pad.top + chartH - ((i - 1) / 4) * chartH;
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
    ctx.fillStyle = 'rgba(248,244,238,0.35)';
    ctx.font = '11px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(i, pad.left - 6, y + 4);
  }

  const step = chartW / Math.max(last7.length - 1, 1);
  const points = last7.map((e, i) => ({
    x: pad.left + i * step,
    y: pad.top + chartH - ((e.mood - 1) / 4) * chartH,
    mood: e.mood,
    label: e.dateLabel,
  }));

  // Line
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(245,158,11,0.7)';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  points.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.stroke();

  // Points
  points.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = colors[p.mood] || '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(248,244,238,0.55)';
    ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
    const shortLabel = p.label ? p.label.split(',')[0] : '';
    ctx.fillText(shortLabel, p.x, H - 6);
  });
}

/* ============================================================
   GUIDED JOURNAL
   ============================================================ */
let gjInitialized = false;
const GJ_PROMPTS = [
  { category: '🌤 Morning Reflection', text: 'What is one thing you\'re looking forward to today, no matter how small?' },
  { category: '💙 Emotions', text: 'Describe a feeling you\'ve been carrying around this week. Give it a colour, a shape, a texture.' },
  { category: '🌱 Growth', text: 'What is one thing you\'ve learned about yourself in the last month?' },
  { category: '💪 Strength', text: 'Write about a moment when you did something that surprised you with your own courage.' },
  { category: '🤝 Connection', text: 'Who in your life makes you feel most like yourself? What do they do that creates that feeling?' },
  { category: '😔 Hard Days', text: 'What does a hard day look like for you? And what — even something tiny — helps?' },
  { category: '🎯 Goals', text: 'If fear wasn\'t a factor, what would you try or change in the next three months?' },
  { category: '🧠 Thoughts', text: 'What is a thought that keeps coming back to you? What might it be trying to tell you?' },
  { category: '💛 Gratitude', text: 'Name three things from today — however small — that you\'re genuinely grateful for.' },
  { category: '🌊 Letting Go', text: 'What is something you wish you could let go of? Write it out — all of it.' },
  { category: '🔮 Future Self', text: 'Write a letter from your future self (5 years from now) to you today. What would they say?' },
  { category: '🌸 Self-Compassion', text: 'Write the kindest possible thing to yourself as if you were writing to your best friend going through exactly what you\'re going through.' },
  { category: '🌙 Evening Reflection', text: 'What was the hardest moment of today, and what got you through it?' },
  { category: '🎨 Creativity', text: 'If your current emotional state were a piece of music, what would it sound like? Describe it.' },
  { category: '🏡 Belonging', text: 'Where do you feel most like yourself? Describe that place and why it feels safe.' },
  { category: '⚡ Energy', text: 'What drains your energy? What fills it back up? Are you getting enough of the second thing?' },
  { category: '🔑 Identity', text: 'List ten things that make you uniquely you — not achievements, just parts of your character and way of being.' },
  { category: '📖 Story', text: 'Write the story of a challenge you\'ve already overcome. Include the ending.' },
  { category: '🌍 Values', text: 'What three values matter most to you? Are you living in alignment with them right now?' },
  { category: '🤍 Forgiveness', text: 'Is there something you need to forgive yourself for? Write yourself a letter of forgiveness.' },
  { category: '💬 Unsent', text: 'Write a message to someone you haven\'t been able to say something to. You won\'t send it — just say it.' },
  { category: '🌺 Joy', text: 'When did you last feel pure, uncomplicated joy? Describe the moment in as much detail as you can.' },
  { category: '🧩 Patterns', text: 'What patterns do you notice in how you respond to stress or challenge?' },
  { category: '🌟 Proud', text: 'What are you most proud of about yourself right now, even if no one else knows about it?' },
  { category: '🛤 Path', text: 'If your life were a journey, where are you right now? What\'s the terrain like? What\'s ahead?' },
];

let currentPromptIndex = -1;

function initGuidedJournal() {
  if (gjInitialized) return;
  gjInitialized = true;

  const textarea = document.getElementById('gj-textarea');
  const wordCount = document.getElementById('gj-word-count');
  const saveBtn = document.getElementById('gj-save-btn');
  const clearBtn = document.getElementById('gj-clear-btn');
  const newPromptBtn = document.getElementById('gj-new-prompt-btn');
  const saveStatus = document.getElementById('gj-save-status');

  // Load today's prompt (deterministic by day)
  const dayIndex = Math.floor(Date.now() / 86400000) % GJ_PROMPTS.length;
  currentPromptIndex = dayIndex;
  setPrompt(dayIndex);

  newPromptBtn?.addEventListener('click', () => {
    currentPromptIndex = (currentPromptIndex + 1) % GJ_PROMPTS.length;
    setPrompt(currentPromptIndex);
    textarea.value = '';
    if (wordCount) wordCount.textContent = '0 words';
  });

  textarea?.addEventListener('input', () => {
    const words = textarea.value.trim() ? textarea.value.trim().split(/\s+/).length : 0;
    if (wordCount) wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
  });

  saveBtn?.addEventListener('click', () => {
    const text = textarea?.value.trim();
    if (!text) { showToast('Write something first!', 'error'); return; }
    const prompt = GJ_PROMPTS[currentPromptIndex];
    const entries = JSON.parse(localStorage.getItem('tuNuGuidedJournal') || '[]');
    entries.unshift({
      id: Date.now(),
      prompt: prompt.text,
      category: prompt.category,
      text,
      date: new Date().toISOString(),
      dateLabel: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    });
    localStorage.setItem('tuNuGuidedJournal', JSON.stringify(entries.slice(0, 50)));
    if (saveStatus) { saveStatus.textContent = '✓ Entry saved!'; saveStatus.style.color = 'var(--sage)'; setTimeout(() => { saveStatus.textContent = ''; }, 3000); }
    textarea.value = '';
    if (wordCount) wordCount.textContent = '0 words';
    showToast('Journal entry saved! 💛', 'success');
    renderGJEntries();
  });

  clearBtn?.addEventListener('click', () => {
    if (textarea) { textarea.value = ''; if (wordCount) wordCount.textContent = '0 words'; }
  });

  renderGJEntries();
}

function setPrompt(index) {
  const prompt = GJ_PROMPTS[index];
  const categoryEl = document.getElementById('gj-prompt-category');
  const textEl = document.getElementById('gj-prompt-text');
  if (categoryEl) categoryEl.textContent = prompt.category;
  if (textEl) textEl.textContent = prompt.text;
}

function renderGJEntries() {
  const list = document.getElementById('gj-entries-list');
  if (!list) return;
  const entries = JSON.parse(localStorage.getItem('tuNuGuidedJournal') || '[]');
  if (entries.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px 0;">No entries yet. Write your first one above!</p>';
    return;
  }
  list.innerHTML = entries.map(e => `
    <div class="gj-entry-item">
      <div class="gj-entry-header">
        <span class="gj-entry-category">${e.category}</span>
        <span class="gj-entry-date">${e.dateLabel}</span>
        <button class="gj-delete-btn" onclick="deleteGJEntry(${e.id})" title="Delete"><i class="fas fa-trash-alt"></i></button>
      </div>
      <div class="gj-entry-prompt">"${e.prompt}"</div>
      <div class="gj-entry-text">${e.text.replace(/\n/g, '<br>')}</div>
    </div>
  `).join('');
}

function deleteGJEntry(id) {
  if (!confirm('Delete this entry?')) return;
  const entries = JSON.parse(localStorage.getItem('tuNuGuidedJournal') || '[]').filter(e => e.id !== id);
  localStorage.setItem('tuNuGuidedJournal', JSON.stringify(entries));
  renderGJEntries();
  showToast('Entry deleted', 'info');
}

/* ============================================================
   TUNU AI ASSISTANT
   ============================================================ */
let aiConversation = [];

function initAIAssistant() {
  const modal = document.getElementById('ai-modal');
  if (!modal) return;

  // Open from nav/sidebar
  document.getElementById('nav-ai-btn')?.addEventListener('click', (e) => { e.preventDefault(); openModal('ai-modal'); });
  document.getElementById('sidebar-ai-btn')?.addEventListener('click', (e) => { e.preventDefault(); openModal('ai-modal'); });
  document.getElementById('close-ai-modal')?.addEventListener('click', () => closeModal('ai-modal'));

  const input = document.getElementById('ai-input');
  const sendBtn = document.getElementById('ai-send-btn');
  const chatContainer = document.getElementById('ai-chat-container');

  // Auto-grow textarea
  input?.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  });

  // Send on Enter (Shift+Enter = newline)
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAIMessage(); }
  });
  sendBtn?.addEventListener('click', sendAIMessage);

  async function sendAIMessage() {
    const text = input?.value.trim();
    if (!text) return;
    appendAIMessage(text, 'user');
    input.value = '';
    input.style.height = 'auto';
    aiConversation.push({ role: 'user', content: text });

    // Typing indicator
    const typingId = 'ai-typing-' + Date.now();
    appendTypingIndicator(typingId);

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are TUNU AI, a warm, empathetic, and non-judgmental mental health companion for young people. 
Your role is to:
- Listen actively and validate feelings
- Provide supportive, compassionate responses
- Offer gentle coping strategies when appropriate
- Encourage professional help when needed (without being alarmist)
- Never diagnose or replace professional mental health care
- Keep responses concise and conversational (2-4 sentences usually)
- Use warm, caring language appropriate for teens and young adults
- If someone expresses immediate crisis or danger, provide crisis line info: Kenya: 0800 723 253, US: 988, UK: 116 123
Always respond in a warm, human tone. Never be clinical or robotic.`,
          messages: aiConversation
        })
      });
      removeTypingIndicator(typingId);
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const reply = data.content?.map(b => b.text || '').join('') || "I'm here for you. Could you tell me more?";
      aiConversation.push({ role: 'assistant', content: reply });
      appendAIMessage(reply, 'bot');
    } catch (err) {
      removeTypingIndicator(typingId);
      appendAIMessage("I'm here with you 💛 Something went wrong on my end. Please try again in a moment.", 'bot');
    }
  }

  function appendAIMessage(text, role) {
    const div = document.createElement('div');
    div.className = `ai-message ai-${role}`;
    if (role === 'bot') {
      div.innerHTML = `<div class="ai-avatar"><i class="fas fa-heart"></i></div><div class="ai-bubble">${text.replace(/\n/g, '<br>')}</div>`;
    } else {
      div.innerHTML = `<div class="ai-bubble">${text.replace(/\n/g, '<br>')}</div>`;
    }
    chatContainer?.appendChild(div);
    chatContainer?.scrollTo({ top: chatContainer.scrollHeight, behavior: 'smooth' });
  }

  function appendTypingIndicator(id) {
    const div = document.createElement('div');
    div.className = 'ai-message ai-bot';
    div.id = id;
    div.innerHTML = `<div class="ai-avatar"><i class="fas fa-heart"></i></div><div class="ai-bubble ai-typing"><span></span><span></span><span></span></div>`;
    chatContainer?.appendChild(div);
    chatContainer?.scrollTo({ top: chatContainer.scrollHeight, behavior: 'smooth' });
  }

  function removeTypingIndicator(id) {
    document.getElementById(id)?.remove();
  }
}

/* ============================================================
   REVIEWS
   ============================================================ */
function initReviews() {
  const modal = document.getElementById('reviews-modal');
  if (!modal) return;

  document.getElementById('sidebar-reviews-btn')?.addEventListener('click', (e) => { e.preventDefault(); openModal('reviews-modal'); renderReviews(); });
  document.getElementById('close-reviews-modal')?.addEventListener('click', () => {
    closeModal('reviews-modal');
    showCommentsPanel(null);
  });

  // Star selector
  let selectedStars = 0;
  const starSelector = document.getElementById('star-selector');
  starSelector?.querySelectorAll('i').forEach(star => {
    star.addEventListener('mouseover', () => highlightStars(+star.dataset.star));
    star.addEventListener('mouseout', () => highlightStars(selectedStars));
    star.addEventListener('click', () => { selectedStars = +star.dataset.star; highlightStars(selectedStars); });
  });

  function highlightStars(n) {
    starSelector?.querySelectorAll('i').forEach((s, i) => {
      s.style.color = i < n ? 'var(--warm-amber)' : 'var(--text-muted)';
    });
  }
  highlightStars(0);

  // Submit / update review
  const submitBtn = document.getElementById('review-submit-btn');
  const cancelEditBtn = document.getElementById('review-cancel-edit-btn');
  submitBtn?.addEventListener('click', () => {
    const editId = document.getElementById('review-edit-id').value;
    const text = document.getElementById('review-text').value.trim();
    if (!text) { showToast('Please write something first!', 'error'); return; }
    if (selectedStars === 0) { showToast('Please select a star rating!', 'error'); return; }

    const reviews = getReviews();
    const username = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'Anonymous';
    const avatar = localStorage.getItem('profilePhoto') || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

    if (editId) {
      const idx = reviews.findIndex(r => r.id === +editId);
      if (idx !== -1) {
        reviews[idx].text = text;
        reviews[idx].stars = selectedStars;
        reviews[idx].edited = true;
      }
      resetReviewForm();
      showToast('Review updated! 💛', 'success');
    } else {
      reviews.unshift({ id: Date.now(), username, avatar, stars: selectedStars, text, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), comments: [] });
      showToast('Review posted! Thank you 💛', 'success');
    }
    saveReviews(reviews);
    renderReviews();
    resetReviewForm();
  });

  cancelEditBtn?.addEventListener('click', resetReviewForm);

  function resetReviewForm() {
    document.getElementById('review-text').value = '';
    document.getElementById('review-edit-id').value = '';
    document.getElementById('review-form-title').textContent = 'Write a Review';
    document.getElementById('review-submit-label').textContent = 'Post Review';
    cancelEditBtn.style.display = 'none';
    selectedStars = 0;
    highlightStars(0);
  }

  // Comments panel
  document.getElementById('close-comments-panel')?.addEventListener('click', () => showCommentsPanel(null));
  document.getElementById('comment-submit-btn')?.addEventListener('click', submitComment);
  document.getElementById('comment-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitComment(); });

  let activeReviewId = null;

  function submitComment() {
    const input = document.getElementById('comment-input');
    const text = input?.value.trim();
    if (!text || !activeReviewId) return;
    const reviews = getReviews();
    const idx = reviews.findIndex(r => r.id === activeReviewId);
    if (idx === -1) return;
    const username = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'Anonymous';
    reviews[idx].comments = reviews[idx].comments || [];
    reviews[idx].comments.push({ id: Date.now(), username, text, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) });
    saveReviews(reviews);
    input.value = '';
    renderComments(activeReviewId);
    renderReviews();
  }

  window._editReview = function(id) {
    const reviews = getReviews();
    const r = reviews.find(rv => rv.id === id);
    if (!r) return;
    const currentUser = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'Anonymous';
    if (r.username !== currentUser) { showToast("You can only edit your own reviews.", 'error'); return; }
    document.getElementById('review-text').value = r.text;
    document.getElementById('review-edit-id').value = r.id;
    document.getElementById('review-form-title').textContent = 'Edit Your Review';
    document.getElementById('review-submit-label').textContent = 'Save Changes';
    document.getElementById('review-cancel-edit-btn').style.display = 'inline-flex';
    selectedStars = r.stars; highlightStars(selectedStars);
    document.getElementById('review-write-section').scrollIntoView({ behavior: 'smooth' });
  };

  window._deleteReview = function(id) {
    const currentUser = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'Anonymous';
    const reviews = getReviews();
    const r = reviews.find(rv => rv.id === id);
    if (!r) return;
    if (r.username !== currentUser) { showToast("You can only delete your own reviews.", 'error'); return; }
    if (!confirm('Delete this review?')) return;
    saveReviews(reviews.filter(rv => rv.id !== id));
    renderReviews();
    showToast('Review deleted.', 'info');
  };

  window._openComments = function(id) {
    activeReviewId = id;
    showCommentsPanel(id);
    renderComments(id);
  };

  function showCommentsPanel(id) {
    const panel = document.getElementById('comments-panel');
    if (!panel) return;
    panel.style.display = id ? 'flex' : 'none';
  }

  function renderComments(reviewId) {
    const list = document.getElementById('comments-list');
    if (!list) return;
    const reviews = getReviews();
    const r = reviews.find(rv => rv.id === reviewId);
    const comments = r?.comments || [];
    const currentUser = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'Anonymous';
    document.getElementById('comments-panel-title').textContent = `Comments (${comments.length})`;
    if (comments.length === 0) {
      list.innerHTML = '<p class="no-comments">No comments yet. Be the first! 💛</p>';
      return;
    }
    list.innerHTML = comments.map(c => `
      <div class="comment-item">
        <div class="comment-meta">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${c.username}" class="comment-avatar" alt="">
          <strong>${c.username}</strong>
          <span class="comment-date">${c.date}</span>
          ${c.username === currentUser ? `<button class="comment-delete-btn" onclick="window._deleteComment(${reviewId}, ${c.id})" title="Delete"><i class="fas fa-times"></i></button>` : ''}
        </div>
        <p class="comment-text">${c.text}</p>
      </div>
    `).join('');
  }

  window._deleteComment = function(reviewId, commentId) {
    const reviews = getReviews();
    const idx = reviews.findIndex(r => r.id === reviewId);
    if (idx === -1) return;
    reviews[idx].comments = (reviews[idx].comments || []).filter(c => c.id !== commentId);
    saveReviews(reviews);
    renderComments(reviewId);
    renderReviews();
    showToast('Comment deleted.', 'info');
  };

  renderReviews();
}

function getReviews() {
  return JSON.parse(localStorage.getItem('tuNuReviews') || '[]');
}

function saveReviews(reviews) {
  localStorage.setItem('tuNuReviews', JSON.stringify(reviews));
}

function renderReviews() {
  const list = document.getElementById('reviews-list');
  if (!list) return;
  const reviews = getReviews();
  const currentUser = localStorage.getItem('profileUsername') || localStorage.getItem('username') || 'Anonymous';

  if (reviews.length === 0) {
    list.innerHTML = '<div class="no-reviews"><i class="fas fa-star"></i><p>No reviews yet. Be the first to share your experience!</p></div>';
    return;
  }

  list.innerHTML = reviews.map(r => {
    const isOwn = r.username === currentUser;
    const stars = Array.from({ length: 5 }, (_, i) => `<i class="fas fa-star" style="color:${i < r.stars ? 'var(--warm-amber)' : 'var(--text-muted)'};font-size:13px;"></i>`).join('');
    const commentCount = (r.comments || []).length;
    return `
      <div class="review-card ${isOwn ? 'review-own' : ''}">
        <div class="review-header">
          <img src="${r.avatar}" class="review-avatar" alt="${r.username}">
          <div class="review-meta">
            <strong class="review-username">${r.username} ${isOwn ? '<span class="own-badge">You</span>' : ''}</strong>
            <div class="review-stars">${stars}</div>
          </div>
          <span class="review-date">${r.date}${r.edited ? ' <em>(edited)</em>' : ''}</span>
        </div>
        <p class="review-body">${r.text}</p>
        <div class="review-actions">
          <button class="review-action-btn" onclick="window._openComments(${r.id})"><i class="fas fa-comment"></i> ${commentCount} Comment${commentCount !== 1 ? 's' : ''}</button>
          ${isOwn ? `<button class="review-action-btn edit-action" onclick="window._editReview(${r.id})"><i class="fas fa-pen"></i> Edit</button>` : ''}
          ${isOwn ? `<button class="review-action-btn delete-action" onclick="window._deleteReview(${r.id})"><i class="fas fa-trash"></i> Delete</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  syncNavAvatar();
  handleLogout();
  initNavbar();
  initSidebar();
  initLogin();
  initSignup();
  initProfile();
  initJournal();
  initSignInDetails();
  initDashboardCards();
  initAIAssistant();
  initReviews();
});
