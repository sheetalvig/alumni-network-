// app.js - Frontend Logic and UI Binding for BMSIT&M Alumni Network

// Global Constants for Survey Onboarding
const INTEREST_CATEGORIES = [
  { name: "Artificial Intelligence", icon: "fa-solid fa-robot" },
  { name: "Machine Learning", icon: "fa-solid fa-brain" },
  { name: "Data Science", icon: "fa-solid fa-database" },
  { name: "Software Development", icon: "fa-solid fa-code" },
  { name: "Web Development", icon: "fa-solid fa-laptop-code" },
  { name: "Mobile App Development", icon: "fa-solid fa-mobile-screen" },
  { name: "Cloud Computing", icon: "fa-solid fa-cloud" },
  { name: "Cyber Security", icon: "fa-solid fa-shield-halved" },
  { name: "Core Engineering", icon: "fa-solid fa-gears" },
  { name: "Electronics & IoT", icon: "fa-solid fa-microchip" },
  { name: "Product Management", icon: "fa-solid fa-briefcase" },
  { name: "Other", icon: "fa-solid fa-ellipsis" }
];

const SKILLS_LIST = [
  "Python", "Java", "C++", "JavaScript", "SQL", "R", "TensorFlow", "PyTorch", "Power BI", "AWS", "Docker", "Excel", "MATLAB", "Other"
];

// Application State
let activeUser = null;
let currentSubView = "student-dash";
let currentSurveyStep = 1;
let selectedSurveyInterests = [];
let selectedSurveySkills = [];
let currentChatThreadUserId = null;
let activeMessageTab = "all";
let activeJobTab = "All";

// Mock Live Notifications Database (Loaded from/to localStorage)
let notifications = [
  { id: "notif_1", text: "Pooja N accepted your connection request.", read: false, time: "10m ago" },
  { id: "notif_2", text: "New job posted: Software Engineer at Infosys.", read: false, time: "2h ago" },
  { id: "notif_3", text: "Suhas Reddy sent you a new message.", read: true, time: "1d ago" }
];

// Page Initializer
document.addEventListener("DOMContentLoaded", () => {
  // Check if session user exists
  activeUser = db.getActiveUser();
  
  // Safety check: if activeUser is corrupted (e.g. has no role), reset it
  if (activeUser && !activeUser.role) {
    db.setActiveUser(null);
    activeUser = null;
  }

  // Render Survey Onboarding Checkboxes
  renderSurveyOptions();
  
  // Initialize notifications in localStorage if missing
  if (!localStorage.getItem("agy_notifications")) {
    localStorage.setItem("agy_notifications", JSON.stringify(notifications));
  }
  
  if (activeUser) {
    setupSessionDashboard();
  } else {
    switchView("landing");
  }

  // Setup OTP Auto-advance
  setupOtpInputAutoAdvance();
});

// ==========================================================================
// VIEW NAVIGATION (ROUTING)
// ==========================================================================

function switchView(viewName) {
  document.querySelectorAll(".view-container").forEach(el => el.classList.add("hidden"));
  
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove("hidden");
  
  // Developer switch helper bar state
  const devButtons = {
    "landing": "btn-dev-guest",
    "student-login": "btn-dev-guest",
    "alumni-login": "btn-dev-guest",
    "admin-login": "btn-dev-guest",
    "survey": "btn-dev-student"
  };
  
  document.querySelectorAll(".dev-switch-btn").forEach(btn => btn.classList.remove("active", "active-admin"));
  if (viewName === "dashboard-shell") {
    if (activeUser.role === "student") {
      document.getElementById("btn-dev-student").classList.add("active");
    } else if (activeUser.role === "alumni") {
      document.getElementById("btn-dev-alumni").classList.add("active");
    } else if (activeUser.role === "admin") {
      document.getElementById("btn-dev-admin").classList.add("active-admin");
    }
  } else {
    const btnId = devButtons[viewName] || "btn-dev-guest";
    const el = document.getElementById(btnId);
    if (el) el.classList.add("active");
  }
  
  window.scrollTo(0, 0);
}

function showSubView(subViewName) {
  currentSubView = subViewName;
  
  document.querySelectorAll(".subview-container").forEach(el => el.classList.add("hidden"));
  
  const target = document.getElementById(`subview-${subViewName}`);
  if (target) target.classList.remove("hidden");
  
  document.querySelectorAll(".sidebar-item").forEach(item => item.classList.remove("active"));
  
  const sidebarMappings = {
    "student-dash": "side-stud-dash",
    "discover-alumni": activeUser && activeUser.role === "alumni" ? "side-alum-network" : "side-stud-discover",
    "my-connections": "side-stud-connections",
    "messages": activeUser && activeUser.role === "alumni" ? "side-alum-messages" : "side-stud-messages",
    "saved-profiles": "side-stud-saved",
    "jobs": activeUser && activeUser.role === "alumni" ? "side-alum-jobs" : (activeUser && activeUser.role === "admin" ? "side-admin-jobs" : "side-stud-jobs"),
    "mentorship-requests": "side-stud-requests",
    "alumni-dash": "side-alum-dash",
    "alumni-requests": "side-alum-requests",
    "admin-dash": "side-admin-dash",
    "admin-verify": "side-admin-verify"
  };
  
  const activeSidebarId = sidebarMappings[subViewName];
  if (activeSidebarId) {
    const element = document.getElementById(activeSidebarId);
    if (element) element.classList.add("active");
  }
  
  // Close open dropdowns on page switch
  closeDropdowns();
  
  renderSubViewData(subViewName);
}

function renderSubViewData(subViewName) {
  if (subViewName === "student-dash") {
    renderStudentDashboard();
  } else if (subViewName === "discover-alumni") {
    renderAlumniGrid(db.getUsers().filter(u => u.role === "alumni" && u.verified));
  } else if (subViewName === "my-connections") {
    renderConnections();
  } else if (subViewName === "saved-profiles") {
    renderSavedProfiles();
  } else if (subViewName === "mentorship-requests") {
    renderStudentRequests();
  } else if (subViewName === "messages") {
    renderMessageCenter();
  } else if (subViewName === "jobs") {
    renderJobsFeed();
  } else if (subViewName === "alumni-dash") {
    renderAlumniDashboard();
  } else if (subViewName === "alumni-requests") {
    renderAlumniRequestsCenter();
  } else if (subViewName === "admin-dash") {
    renderAdminDashboard();
  } else if (subViewName === "admin-verify") {
    renderAdminVerificationQueue();
  }
}

// ==========================================================================
// SESSION MANAGEMENT (LOGIN/LOGOUT)
// ==========================================================================

function handleStudentLogin(e) {
  if (e) e.preventDefault();
  let emailInput = document.getElementById("student-email").value.trim().toLowerCase();
  
  // Auto-append domain if they just enter their username
  if (!emailInput.includes("@")) {
    emailInput = emailInput + "@bmsit.in";
  }
  
  if (!emailInput.endsWith("@bmsit.in")) {
    alert("Invalid institutional email ID! Please use an official email ending with @bmsit.in");
    return;
  }
  
  let users = db.getUsers();
  let student = users.find(u => u.email === emailInput && u.role === "student");
  
  if (!student) {
    const studentName = emailInput.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
    student = {
      id: "stud_" + Date.now(),
      role: "student",
      name: studentName,
      email: emailInput,
      department: "CSE",
      batch: "3rd Year",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      skills: [],
      interests: [],
      goals: "Not Sure Yet",
      domains: [],
      surveyCompleted: false,
      savedAlumni: [],
      bio: "Student at BMSIT&M."
    };
    users.push(student);
    db.saveUsers(users);
    db.addActivity(`New student ${studentName} registered on the platform`);
  }
  
  db.setActiveUser(student);
  activeUser = student;
  
  if (!student.surveyCompleted) {
    currentSurveyStep = 1;
    selectedSurveyInterests = [];
    selectedSurveySkills = [];
    
    // Reset checkbox state in DOM
    document.querySelectorAll("input[name='interest-tag']").forEach(i => i.checked = false);
    document.querySelectorAll("input[name='skill-tag']").forEach(i => i.checked = false);
    
    updateSurveyWizardUI();
    switchView("survey");
  } else {
    setupSessionDashboard();
  }
}

function handleAlumniLoginSendOTP(e) {
  if (e) e.preventDefault();
  const usnVal = document.getElementById("alumni-usn").value.trim().toUpperCase();
  const phoneVal = document.getElementById("alumni-phone").value.trim();
  
  const users = db.getUsers();
  const alumnus = users.find(u => u.usn === usnVal && u.role === "alumni");
  
  if (!alumnus) {
    alert("USN is not registered in the database. Contact admin@bmsit.in to register.");
    return;
  }
  
  document.getElementById("otp-phone-display").innerText = `+91 ******${phoneVal.slice(-4)}`;
  window.tempAlumniLoginId = alumnus.id;
  
  // Clear OTP boxes
  document.querySelectorAll(".otp-box").forEach(box => box.value = "");
  
  document.getElementById("modal-otp").classList.remove("hidden");
  setTimeout(() => {
    const firstBox = document.querySelector(".otp-box");
    if (firstBox) firstBox.focus();
  }, 100);
}

function verifyOtpAndLogin() {
  const alumnusId = window.tempAlumniLoginId;
  const alumnus = db.getUsers().find(u => u.id === alumnusId);
  
  if (alumnus) {
    db.setActiveUser(alumnus);
    activeUser = alumnus;
    document.getElementById("modal-otp").classList.add("hidden");
    setupSessionDashboard();
  }
}

function handleAdminLogin(e) {
  if (e) e.preventDefault();
  const passcode = document.getElementById("admin-passcode").value;
  if (passcode === "admin123") {
    const adminUser = {
      id: "admin_user",
      role: "admin",
      name: "Admin Moderator",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150"
    };
    db.setActiveUser(adminUser);
    activeUser = adminUser;
    setupSessionDashboard();
  } else {
    alert("Invalid administrative passcode!");
  }
}

function handleLogout() {
  db.setActiveUser(null);
  activeUser = null;
  switchView("landing");
}

function setupSessionDashboard() {
  if (!activeUser) return;
  
  switchView("dashboard-shell");
  
  // Update header profile display
  updateHeaderProfileDisplay();
  
  // Render corresponding sidebar menu
  document.getElementById("menu-student").classList.add("hidden");
  document.getElementById("menu-alumni").classList.add("hidden");
  document.getElementById("menu-admin").classList.add("hidden");
  
  if (activeUser.role === "student") {
    document.getElementById("menu-student").classList.remove("hidden");
    document.getElementById("hdr-welcome-title").innerText = `Welcome back, ${activeUser.name}! 👋`;
    document.getElementById("hdr-welcome-subtitle").innerText = "Here's what's happening in your network today.";
    document.getElementById("sidebar-uni-name").innerText = "BMS INSTITUTE OF";
    document.getElementById("sidebar-uni-sub").innerText = "TECHNOLOGY & MANAGEMENT";
    showSubView("student-dash");
  } else if (activeUser.role === "alumni") {
    document.getElementById("menu-alumni").classList.remove("hidden");
    document.getElementById("hdr-welcome-title").innerText = `Welcome back, ${activeUser.name}!`;
    document.getElementById("hdr-welcome-subtitle").innerText = "Thank you for supporting BMSIT&M students and networking.";
    document.getElementById("sidebar-uni-name").innerText = "BMS INSTITUTE OF";
    document.getElementById("sidebar-uni-sub").innerText = "TECHNOLOGY & MANAGEMENT";
    
    const pendingCount = db.getRequests().filter(r => r.receiverId === activeUser.id && r.status === "pending").length;
    document.getElementById("alum-req-badge").innerText = pendingCount;
    
    showSubView("alumni-dash");
  } else if (activeUser.role === "admin") {
    document.getElementById("menu-admin").classList.remove("hidden");
    document.getElementById("hdr-welcome-title").innerText = `Admin Control Center`;
    document.getElementById("hdr-welcome-subtitle").innerText = "Manage user credentials, check audits, and view graphs.";
    document.getElementById("sidebar-uni-name").innerText = "BMSIT ADMIN PANEL";
    document.getElementById("sidebar-uni-sub").innerText = "Control Panel";
    
    const pendingVerify = db.getUsers().filter(u => u.role === "alumni" && !u.verified).length;
    document.getElementById("admin-verify-badge").innerText = pendingVerify;
    
    showSubView("admin-dash");
  }
  
  // Render notification badge counter in header
  updateNotificationsBadge();
}

function updateHeaderProfileDisplay() {
  document.getElementById("hdr-user-avatar").src = activeUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150";
  document.getElementById("hdr-user-name").innerText = activeUser.name;
  
  if (activeUser.role === "student") {
    document.getElementById("hdr-user-role").innerText = `${activeUser.department} • ${activeUser.batch}`;
  } else if (activeUser.role === "alumni") {
    document.getElementById("hdr-user-role").innerText = `${activeUser.title} at ${activeUser.company}`;
  } else {
    document.getElementById("hdr-user-role").innerText = "Super Admin";
  }
}

// ==========================================================================
// NOTIFICATIONS DROPDOWN MODULE
// ==========================================================================

function updateNotificationsBadge() {
  const notifs = JSON.parse(localStorage.getItem("agy_notifications")) || [];
  const unreadCount = notifs.filter(n => !n.read).length;
  
  const badge = document.querySelector(".header-icon-btn .btn-dot-indicator");
  if (badge) {
    badge.style.display = unreadCount > 0 ? "block" : "none";
  }
}

function toggleNotificationsDropdown() {
  const existing = document.getElementById("notif-dropdown");
  if (existing) {
    existing.remove();
    return;
  }
  
  closeDropdowns();
  
  // Build and insert dropdown
  const notifs = JSON.parse(localStorage.getItem("agy_notifications")) || [];
  
  const dropdown = document.createElement("div");
  dropdown.id = "notif-dropdown";
  dropdown.className = "dropdown-menu";
  dropdown.style.position = "absolute";
  dropdown.style.right = "80px";
  dropdown.style.top = "70px";
  dropdown.style.width = "300px";
  dropdown.style.backgroundColor = "#ffffff";
  dropdown.style.border = "1px solid var(--border-color)";
  dropdown.style.borderRadius = "var(--radius-md)";
  dropdown.style.boxShadow = "var(--shadow-lg)";
  dropdown.style.zIndex = "1000";
  
  let listItems = notifs.map(n => `
    <div class="dropdown-item ${!n.read ? 'unread-item' : ''}" onclick="markNotificationRead('${n.id}')" style="padding:12px 16px; border-bottom:1px solid #f1f5f9; cursor:pointer; font-size:12px; display:flex; flex-direction:column; gap:4px;">
      <span style="font-weight:${!n.read ? '600' : '400'}; color:var(--text-primary);">${n.text}</span>
      <span style="font-size:10px; color:var(--text-light);">${n.time}</span>
    </div>
  `).join("");
  
  if (notifs.length === 0) {
    listItems = `<div style="padding:20px; text-align:center; color:var(--text-secondary); font-size:12.5px;">No notifications.</div>`;
  }
  
  dropdown.innerHTML = `
    <div style="padding:12px 16px; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;">
      <strong style="font-size:13.5px;">Notifications</strong>
      <a href="#" onclick="clearAllNotifications(); return false;" style="font-size:11px; color:var(--primary-color); font-weight:600;">Clear All</a>
    </div>
    <div style="max-height:280px; overflow-y:auto;">
      ${listItems}
    </div>
  `;
  
  document.querySelector(".main-viewport").appendChild(dropdown);
}

function markNotificationRead(id) {
  let notifs = JSON.parse(localStorage.getItem("agy_notifications")) || [];
  const n = notifs.find(item => item.id === id);
  if (n) {
    n.read = true;
    localStorage.setItem("agy_notifications", JSON.stringify(notifs));
  }
  updateNotificationsBadge();
  const dropdown = document.getElementById("notif-dropdown");
  if (dropdown) dropdown.remove();
}

function clearAllNotifications() {
  localStorage.setItem("agy_notifications", JSON.stringify([]));
  updateNotificationsBadge();
  const dropdown = document.getElementById("notif-dropdown");
  if (dropdown) dropdown.remove();
}

function addNotification(text) {
  let notifs = JSON.parse(localStorage.getItem("agy_notifications")) || [];
  notifs.unshift({
    id: "notif_" + Date.now(),
    text,
    read: false,
    time: "Just now"
  });
  localStorage.setItem("agy_notifications", JSON.stringify(notifs));
  updateNotificationsBadge();
}

function closeDropdowns() {
  const notifD = document.getElementById("notif-dropdown");
  if (notifD) notifD.remove();
  const profileD = document.getElementById("profile-dropdown");
  if (profileD) profileD.remove();
}


// ==========================================================================
// PROFILE ADJUSTMENTS EDITOR
// ==========================================================================

function openProfileEditorModal() {
  if (!activeUser || activeUser.role === 'admin') return;
  
  const existing = document.getElementById("modal-profile-edit");
  if (existing) existing.remove();
  
  const modal = document.createElement("div");
  modal.id = "modal-profile-edit";
  modal.className = "modal-overlay";
  
  const skillsInputVal = activeUser.skills ? activeUser.skills.join(", ") : "";
  const interestsHTML = INTEREST_CATEGORIES.map(cat => {
    const checked = activeUser.interests && activeUser.interests.includes(cat.name) ? "checked" : "";
    return `
      <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; cursor:pointer;">
        <input type="checkbox" name="edit-interest-checkbox" value="${cat.name}" ${checked}>
        <span>${cat.name}</span>
      </label>
    `;
  }).join("");

  modal.innerHTML = `
    <div class="modal-container" style="max-width:550px;">
      <div class="modal-header">
        <h3>Edit Profile Adjustments</h3>
        <button class="modal-close-btn" onclick="closeProfileEditorModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body" style="display:flex; flex-direction:column; gap:14px; max-height:480px; overflow-y:auto;">
        <div class="form-group">
          <label>Display Name</label>
          <input type="text" id="edit-profile-name" class="filter-select" value="${activeUser.name}" required>
        </div>
        
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:14px;">
          <div class="form-group">
            <label>${activeUser.role === 'student' ? 'Department' : 'Company'}</label>
            <input type="text" id="edit-profile-dept-company" class="filter-select" value="${activeUser.role === 'student' ? activeUser.department : activeUser.company}" required>
          </div>
          <div class="form-group">
            <label>${activeUser.role === 'student' ? 'Academic Batch' : 'Professional Title'}</label>
            <input type="text" id="edit-profile-batch-title" class="filter-select" value="${activeUser.role === 'student' ? activeUser.batch : activeUser.title}" required>
          </div>
        </div>

        <div class="form-group">
          <label>Bio / Overview</label>
          <textarea id="edit-profile-bio" class="filter-select" style="height:60px; resize:none;">${activeUser.bio || ''}</textarea>
        </div>

        <div class="form-group">
          <label>Skills (Comma-separated)</label>
          <input type="text" id="edit-profile-skills" class="filter-select" value="${skillsInputVal}" placeholder="e.g. Python, SQL, Java">
        </div>

        <div class="form-group">
          <label>Interests / Specialized Domains</label>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; border:1px solid var(--border-color); padding:10px; border-radius:var(--radius-sm); background:#fafafd;">
            ${interestsHTML}
          </div>
        </div>
        
        <div class="form-group">
          <label>Profile Avatar URL</label>
          <input type="text" id="edit-profile-avatar" class="filter-select" value="${activeUser.avatar || ''}">
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-outline" onclick="closeProfileEditorModal()">Cancel</button>
        <button class="btn-primary" onclick="saveProfileAdjustments()">Save Adjustments</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

function closeProfileEditorModal() {
  const modal = document.getElementById("modal-profile-edit");
  if (modal) modal.remove();
}

function saveProfileAdjustments() {
  const name = document.getElementById("edit-profile-name").value.trim();
  const deptCompany = document.getElementById("edit-profile-dept-company").value.trim();
  const batchTitle = document.getElementById("edit-profile-batch-title").value.trim();
  const bio = document.getElementById("edit-profile-bio").value.trim();
  const skills = document.getElementById("edit-profile-skills").value.split(",").map(s => s.trim()).filter(s => s.length > 0);
  const avatar = document.getElementById("edit-profile-avatar").value.trim();
  
  // Collect checked interests
  const interests = [];
  document.querySelectorAll("input[name='edit-interest-checkbox']:checked").forEach(cb => {
    interests.push(cb.value);
  });
  
  if (!name) {
    alert("Display Name cannot be empty!");
    return;
  }
  
  // Save into database
  const users = db.getUsers();
  const u = users.find(item => item.id === activeUser.id);
  if (u) {
    u.name = name;
    u.bio = bio;
    u.skills = skills;
    u.interests = interests;
    if (avatar) u.avatar = avatar;
    
    if (activeUser.role === 'student') {
      u.department = deptCompany;
      u.batch = batchTitle;
    } else {
      u.company = deptCompany;
      u.title = batchTitle;
    }
    
    db.saveUsers(users);
    activeUser = u;
    db.setActiveUser(u);
    
    addNotification("Your profile adjustments have been updated successfully.");
    closeProfileEditorModal();
    
    // Refresh GUI dashboard elements
    setupSessionDashboard();
    renderSubViewData(currentSubView);
  }
}


// ==========================================================================
// SURVEY WIZARD LOGIC (FIXED NAVIGATION BUG)
// ==========================================================================

function renderSurveyOptions() {
  const interestsGrid = document.getElementById("survey-interests-grid");
  if (interestsGrid) {
    interestsGrid.innerHTML = INTEREST_CATEGORIES.map(cat => `
      <label class="tag-checkbox">
        <input type="checkbox" name="interest-tag" value="${cat.name}" onchange="toggleSurveyTag('interest', '${cat.name}')">
        <div class="tag-box-content">
          <i class="${cat.icon}"></i>
          <span>${cat.name}</span>
          <div class="tag-check-indicator"></div>
        </div>
      </label>
    `).join("");
  }

  const skillsGrid = document.getElementById("survey-skills-grid");
  if (skillsGrid) {
    skillsGrid.innerHTML = SKILLS_LIST.map(skill => `
      <label class="tag-checkbox">
        <input type="checkbox" name="skill-tag" value="${skill}" onchange="toggleSurveyTag('skill', '${skill}')">
        <div class="tag-box-content">
          <i class="fa-solid fa-circle-nodes"></i>
          <span>${skill}</span>
          <div class="tag-check-indicator"></div>
        </div>
      </label>
    `).join("");
  }
}

function toggleSurveyTag(type, val) {
  if (type === "interest") {
    const idx = selectedSurveyInterests.indexOf(val);
    if (idx > -1) selectedSurveyInterests.splice(idx, 1);
    else selectedSurveyInterests.push(val);
  } else {
    const idx = selectedSurveySkills.indexOf(val);
    if (idx > -1) selectedSurveySkills.splice(idx, 1);
    else selectedSurveySkills.push(val);
  }
}

// Fix recursive loop bug by decoupling next button trigger
function navigateSurveyStep(dir) {
  const nextStep = currentSurveyStep + dir;
  if (nextStep < 1 || nextStep > 4) return;
  
  if (dir === 1 && currentSurveyStep === 1 && selectedSurveyInterests.length === 0) {
    alert("Please select at least one area of interest to proceed!");
    return;
  }
  if (dir === 1 && currentSurveyStep === 2 && selectedSurveySkills.length === 0) {
    alert("Please select at least one skill to proceed!");
    return;
  }
  
  // Hide current panel step
  document.getElementById(`survey-step-${currentSurveyStep}`).classList.add("hidden");
  document.getElementById(`survey-step-indicator-${currentSurveyStep}`).classList.remove("active");
  if (dir === 1) {
    document.getElementById(`survey-step-indicator-${currentSurveyStep}`).classList.add("completed");
  }
  
  currentSurveyStep = nextStep;
  
  // Show new step panel
  document.getElementById(`survey-step-${currentSurveyStep}`).classList.remove("hidden");
  document.getElementById(`survey-step-indicator-${currentSurveyStep}`).classList.add("active");
  document.getElementById(`survey-step-indicator-${currentSurveyStep}`).classList.remove("completed");
  
  // Toggles back button visibility
  document.getElementById("btn-survey-prev").classList.toggle("hidden", currentSurveyStep === 1);
  document.getElementById("btn-survey-skip").classList.toggle("hidden", currentSurveyStep > 1);
  
  const nextBtn = document.getElementById("btn-survey-next");
  if (currentSurveyStep === 4) {
    nextBtn.innerHTML = `<i class="fa-solid fa-circle-check"></i> Submit Survey`;
    renderSurveyReview();
  } else {
    nextBtn.innerHTML = `Next <i class="fa-solid fa-arrow-right"></i>`;
  }
  
  updateSurveyWizardUI();
}

// Global scope mapping for button clicks (prevents recursion)
window.moveSurveyStep = (dir) => {
  if (dir === 1 && currentSurveyStep === 4) {
    submitSurvey();
  } else {
    navigateSurveyStep(dir);
  }
};

function updateSurveyWizardUI() {
  document.getElementById("survey-step-text").innerText = `Step ${currentSurveyStep} of 4`;
  const pct = currentSurveyStep * 25;
  document.getElementById("survey-progress-fill").style.width = `${pct}%`;
  document.querySelector(".survey-progress-info span").innerText = `${pct}% Completed`;
}

function renderSurveyReview() {
  document.getElementById("survey-review-interests").innerText = selectedSurveyInterests.join(", ") || "None";
  document.getElementById("survey-review-skills").innerText = selectedSurveySkills.join(", ") || "None";
  
  const goal = document.querySelector('input[name="career-goal"]:checked').value;
  document.getElementById("survey-review-goal").innerText = goal;
  
  const domain = document.getElementById("survey-domain-select").value;
  document.getElementById("survey-review-domain").innerText = domain;
}

function skipSurvey() {
  db.saveSurvey(activeUser.id, {
    interests: ["Artificial Intelligence", "Software Development"],
    skills: ["Python", "JavaScript"],
    goals: "Job / Employment",
    domains: ["Artificial Intelligence"]
  });
  setupSessionDashboard();
}

function submitSurvey() {
  const goal = document.querySelector('input[name="career-goal"]:checked').value;
  const domain = document.getElementById("survey-domain-select").value;
  
  db.saveSurvey(activeUser.id, {
    interests: selectedSurveyInterests,
    skills: selectedSurveySkills,
    goals: goal,
    domains: [domain]
  });
  
  addNotification("Welcome! Your interest survey is complete. Recommendations have been customized.");
  setupSessionDashboard();
}


// ==========================================================================
// STUDENT DASHBOARD LOGIC (RECOMMENDATION ALGORITHM)
// ==========================================================================

function calculateMatchingScore(student, alumni) {
  let score = 0;
  if (!student.domains || !student.interests || !student.skills) return 0;
  
  student.domains.forEach(d => {
    if (alumni.domains && alumni.domains.includes(d)) score += 10;
  });
  student.interests.forEach(i => {
    if (alumni.domains && alumni.domains.includes(i)) score += 5;
  });
  student.skills.forEach(s => {
    const match = alumni.skills && alumni.skills.some(as => as.toLowerCase() === s.toLowerCase() || as.toLowerCase().includes(s.toLowerCase()));
    if (match) score += 3;
  });
  return score;
}

function renderStudentDashboard() {
  const users = db.getUsers();
  const alumniList = users.filter(u => u.role === "alumni" && u.verified);
  const requests = db.getRequests();
  
  const scoredAlumni = alumniList.map(alumni => {
    const score = calculateMatchingScore(activeUser, alumni);
    return { alumni, score };
  });
  
  scoredAlumni.sort((a, b) => b.score - a.score);
  
  const carousel = document.getElementById("recommended-alumni-carousel");
  if (carousel) {
    const topMatches = scoredAlumni.slice(0, 3);
    
    if (topMatches.length === 0) {
      carousel.innerHTML = `<div style="grid-column: span 3; text-align:center; padding: 20px; color: var(--text-secondary);">No verified alumni found.</div>`;
    } else {
      carousel.innerHTML = topMatches.map(({ alumni, score }) => {
        const req = requests.find(r => 
          (r.senderId === activeUser.id && r.receiverId === alumni.id) ||
          (r.senderId === alumni.id && r.receiverId === activeUser.id)
        );
        
        let actionButtons = "";
        if (!req) {
          actionButtons = `
            <button class="btn-outline" onclick="openAlumniProfileModal('${alumni.id}')">View Profile</button>
            <button class="btn-primary" onclick="sendMentorshipRequest('${alumni.id}', 'student-dash')">Connect</button>
          `;
        } else if (req.status === "pending") {
          actionButtons = `<div class="connection-status-lbl"><i class="fa-solid fa-clock"></i> Pending Approval</div>`;
        } else if (req.status === "accepted") {
          actionButtons = `
            <button class="btn-outline" onclick="openAlumniProfileModal('${alumni.id}')">View Profile</button>
            <button class="btn-primary" onclick="openChatThread('${alumni.id}')"><i class="fa-solid fa-envelope"></i> Message</button>
          `;
        }
        
        const isSaved = activeUser.savedAlumni && activeUser.savedAlumni.includes(alumni.id);
        
        return `
          <div class="alumni-card">
            <button class="bookmark-btn ${isSaved ? 'active' : ''}" onclick="toggleSaveAlumni('${alumni.id}', 'student-dash')">
              <i class="fa-${isSaved ? 'solid' : 'regular'} fa-bookmark"></i>
            </button>
            <div class="alumni-card-header">
              <img src="${alumni.avatar}" alt="${alumni.name}" class="alumni-avatar">
              <div class="alumni-title-info">
                <h3>${alumni.name}</h3>
                <p>${alumni.title} at ${alumni.company}</p>
              </div>
            </div>
            <div class="alumni-meta">
              <span>BMSIT, ${alumni.batch}</span>
              <span>•</span>
              <span>${alumni.department} Department</span>
            </div>
            <div class="alumni-skills-row">
              ${alumni.skills.map(s => `<span class="skill-pill">${s}</span>`).join("")}
            </div>
            <div class="alumni-location-avail">
              <span><i class="fa-solid fa-location-dot"></i> ${alumni.location}</span>
              <div class="availability-indicator">${alumni.availability}</div>
            </div>
            <div class="alumni-card-actions">
              ${actionButtons}
            </div>
          </div>
        `;
      }).join("");
    }
  }

  // Update counters
  document.getElementById("stat-stud-matches-count").innerText = scoredAlumni.filter(a => a.score > 0).length || scoredAlumni.length;
  
  const connectionsCount = requests.filter(r => (r.senderId === activeUser.id || r.receiverId === activeUser.id) && r.status === "accepted").length;
  document.getElementById("stat-stud-conn-count").innerText = connectionsCount;
  document.getElementById("stat-stud-msg-count").innerText = 3; 
  document.getElementById("stud-msg-badge").innerText = 3;
  document.getElementById("stat-stud-opp-count").innerText = db.getPosts().length;
  document.getElementById("stud-jobs-badge").innerText = db.getPosts().length;

  // Render events
  const eventsList = document.getElementById("sidebar-events-list");
  if (eventsList) {
    const events = db.getEvents();
    eventsList.innerHTML = events.map(evt => {
      const dateSplit = evt.date.split(" ");
      const month = dateSplit[0].substring(0, 3).toUpperCase();
      const day = dateSplit[1].replace(",", "");
      
      return `
        <div class="event-item">
          <div class="event-calendar-badge">
            <span>${day}</span>
            ${month}
          </div>
          <div class="event-item-info">
            <h4>${evt.title}</h4>
            <p>${evt.time} • ${evt.category}</p>
          </div>
        </div>
      `;
    }).join("");
  }

  // Render recent jobs
  const oppsList = document.getElementById("sidebar-opps-list");
  if (oppsList) {
    const posts = db.getPosts().slice(0, 3);
    oppsList.innerHTML = posts.map(p => `
      <div class="sidebar-opp-item">
        <img src="${p.logo}" alt="${p.company}" class="sidebar-opp-logo">
        <div class="sidebar-opp-info">
          <h4>${p.title}</h4>
          <p>${p.company} • ${p.location}</p>
        </div>
      </div>
    `).join("");
  }
}

function toggleSaveAlumni(alumniId, viewContext) {
  db.toggleSaveAlumni(activeUser.id, alumniId);
  activeUser = db.getActiveUser();
  
  addNotification(`Alumni profile saved/removed successfully.`);
  renderSubViewData(currentSubView);
}

function sendMentorshipRequest(alumniId, context) {
  db.sendRequest(activeUser.id, alumniId);
  
  const receiver = db.getUsers().find(u => u.id === alumniId);
  addNotification(`Connection request sent to ${receiver.name}.`);
  renderSubViewData(currentSubView);
}


// ==========================================================================
// DISCOVER ALUMNI (SEARCH & FILTER GRID)
// ==========================================================================

function handleAlumniSearchFilter() {
  const query = document.getElementById("alumni-search-input").value.trim().toLowerCase();
  const deptFilter = document.getElementById("alumni-filter-dept").value;
  const domainFilter = document.getElementById("alumni-filter-domain").value;
  
  let alumniList = db.getUsers().filter(u => u.role === "alumni" && u.verified);
  
  if (query) {
    alumniList = alumniList.filter(u => 
      u.name.toLowerCase().includes(query) ||
      u.company.toLowerCase().includes(query) ||
      u.title.toLowerCase().includes(query) ||
      u.skills.some(s => s.toLowerCase().includes(query))
    );
  }
  
  if (deptFilter) {
    alumniList = alumniList.filter(u => u.department === deptFilter);
  }
  
  if (domainFilter) {
    alumniList = alumniList.filter(u => u.domains.includes(domainFilter));
  }
  
  document.getElementById("discover-alumni-count-lbl").innerText = `Alumni Results (${alumniList.length})`;
  renderAlumniGrid(alumniList);
}

function filterDiscoverByInterest(interest) {
  showSubView("discover-alumni");
  document.getElementById("alumni-filter-domain").value = interest;
  handleAlumniSearchFilter();
}

function renderAlumniGrid(alumniList) {
  const grid = document.getElementById("alumni-grid-container");
  if (!grid) return;
  
  const requests = db.getRequests();
  
  if (alumniList.length === 0) {
    grid.innerHTML = `<div style="grid-column: span 3; text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px;">No matching alumni found. Try adjusting your filters.</div>`;
    return;
  }
  
  grid.innerHTML = alumniList.map(alumni => {
    const req = requests.find(r => 
      (r.senderId === activeUser.id && r.receiverId === alumni.id) ||
      (r.senderId === alumni.id && r.receiverId === activeUser.id)
    );
    
    let actionButtons = "";
    if (activeUser.role === "admin") {
      actionButtons = `<button class="btn-outline btn-block" style="grid-column:span 2;" onclick="alert('Moderator audit profile log.')">Audit Logs</button>`;
    } else if (activeUser.role === "alumni") {
      const areConnected = req && req.status === "accepted";
      if (areConnected) {
        actionButtons = `<button class="btn-primary btn-block" style="grid-column:span 2;" onclick="openChatThread('${alumni.id}')"><i class="fa-solid fa-envelope"></i> Message Alumnus</button>`;
      } else {
        actionButtons = `
          <button class="btn-outline" onclick="openAlumniProfileModal('${alumni.id}')">View Profile</button>
          <button class="btn-primary" onclick="sendMentorshipRequest('${alumni.id}', 'discover')">Connect</button>
        `;
      }
    } else {
      if (!req) {
        actionButtons = `
          <button class="btn-outline" onclick="openAlumniProfileModal('${alumni.id}')">View Profile</button>
          <button class="btn-primary" onclick="sendMentorshipRequest('${alumni.id}', 'discover')">Connect</button>
        `;
      } else if (req.status === "pending") {
        actionButtons = `<div class="connection-status-lbl"><i class="fa-solid fa-clock"></i> Pending Approval</div>`;
      } else if (req.status === "accepted") {
        actionButtons = `
          <button class="btn-outline" onclick="openAlumniProfileModal('${alumni.id}')">View Profile</button>
          <button class="btn-primary" onclick="openChatThread('${alumni.id}')"><i class="fa-solid fa-envelope"></i> Message</button>
        `;
      }
    }
    
    const isSaved = activeUser.savedAlumni && activeUser.savedAlumni.includes(alumni.id);
    const saveButtonHTML = activeUser.role === 'student' ? `
      <button class="bookmark-btn ${isSaved ? 'active' : ''}" onclick="toggleSaveAlumni('${alumni.id}', 'discover')">
        <i class="fa-${isSaved ? 'solid' : 'regular'} fa-bookmark"></i>
      </button>
    ` : '';
    
    return `
      <div class="alumni-card">
        ${saveButtonHTML}
        <div class="alumni-card-header">
          <img src="${alumni.avatar}" alt="${alumni.name}" class="alumni-avatar">
          <div class="alumni-title-info">
            <h3>${alumni.name}</h3>
            <p>${alumni.title} at ${alumni.company}</p>
          </div>
        </div>
        <div class="alumni-meta">
          <span>BMSIT, ${alumni.batch}</span>
          <span>•</span>
          <span>${alumni.department} Department</span>
        </div>
        <div class="alumni-skills-row">
          ${alumni.skills.map(s => `<span class="skill-pill">${s}</span>`).join("")}
        </div>
        <div class="alumni-location-avail">
          <span><i class="fa-solid fa-location-dot"></i> ${alumni.location}</span>
          <div class="availability-indicator">${alumni.availability}</div>
        </div>
        <div class="alumni-card-actions">
          ${actionButtons}
        </div>
      </div>
    `;
  }).join("");
}

function renderConnections() {
  const container = document.getElementById("connections-grid-container");
  if (!container) return;
  
  const requests = db.getRequests();
  const users = db.getUsers();
  
  const connectedIds = requests
    .filter(r => r.status === "accepted" && (r.senderId === activeUser.id || r.receiverId === activeUser.id))
    .map(r => r.senderId === activeUser.id ? r.receiverId : r.senderId);
    
  const connectedUsers = users.filter(u => connectedIds.includes(u.id));
  
  if (connectedUsers.length === 0) {
    container.innerHTML = `<div style="grid-column: span 3; text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px; width: 100%;">You don't have any connections yet.</div>`;
    return;
  }
  
  container.innerHTML = connectedUsers.map(u => `
    <div class="alumni-card">
      <div class="alumni-card-header">
        <img src="${u.avatar}" alt="${u.name}" class="alumni-avatar">
        <div class="alumni-title-info">
          <h3>${u.name}</h3>
          <p>${u.role === 'student' ? `${u.department} Student (${u.batch})` : `${u.title} at ${u.company}`}</p>
        </div>
      </div>
      <div class="alumni-location-avail" style="border-top:none; padding-top:0;">
        <span><i class="fa-solid fa-envelope"></i> ${u.email}</span>
        <span style="color:var(--success-color); font-weight:600;"><i class="fa-solid fa-circle" style="font-size:8px;"></i> Connected</span>
      </div>
      <button class="btn-primary btn-block" onclick="openChatThread('${u.id}')">
        <i class="fa-solid fa-envelope"></i> Open Messages
      </button>
    </div>
  `).join("");
}

function renderSavedProfiles() {
  const container = document.getElementById("saved-grid-container");
  if (!container) return;
  
  const users = db.getUsers();
  const savedIds = activeUser.savedAlumni || [];
  const savedAlumni = users.filter(u => savedIds.includes(u.id));
  
  if (savedAlumni.length === 0) {
    container.innerHTML = `<div style="grid-column: span 3; text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px; width: 100%;">You haven't bookmarked any profiles yet.</div>`;
    return;
  }
  
  renderAlumniGrid(savedAlumni);
}

function renderStudentRequests() {
  const container = document.getElementById("student-requests-list-container");
  if (!container) return;
  
  const requests = db.getRequests().filter(r => r.senderId === activeUser.id);
  const users = db.getUsers();
  
  if (requests.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px;">No sent requests found.</div>`;
    return;
  }
  
  container.innerHTML = requests.map(req => {
    const receiver = users.find(u => u.id === req.receiverId);
    let statusBadge = "";
    if (req.status === "pending") statusBadge = `<span class="admin-badge-status pending"><i class="fa-solid fa-clock"></i> Pending Approval</span>`;
    else if (req.status === "accepted") statusBadge = `<span class="admin-badge-status approved"><i class="fa-solid fa-circle-check"></i> Accepted</span>`;
    else statusBadge = `<span class="admin-badge-status" style="background-color:#fee2e2; color:var(--danger-color);"><i class="fa-solid fa-circle-xmark"></i> Declined</span>`;
    
    return `
      <div class="alumni-req-card">
        <div class="alumni-req-student-info">
          <img src="${receiver.avatar}" alt="${receiver.name}" class="alumni-req-student-avatar">
          <div class="alumni-req-student-text">
            <h3>${receiver.name}</h3>
            <p>${receiver.title} at ${receiver.company} • ${receiver.department} Batch ${receiver.batch}</p>
          </div>
        </div>
        <div>
          ${statusBadge}
        </div>
      </div>
    `;
  }).join("");
}


// ==========================================================================
// REAL-TIME MESSAGING MODULE
// ==========================================================================

function handleMessageSearch() {
  const query = document.getElementById("msg-search-input").value.trim().toLowerCase();
  renderMessageThreadsList(query);
}

function setMessageTab(tab) {
  activeMessageTab = tab;
  document.querySelectorAll(".conv-tab-btn").forEach(btn => btn.classList.remove("active"));
  document.getElementById(`conv-tab-${tab}`).classList.add("active");
  renderMessageThreadsList();
}

function renderMessageCenter() {
  setMessageTab("all");
  
  if (window.tempOpenThreadUserId) {
    openChatThread(window.tempOpenThreadUserId);
    window.tempOpenThreadUserId = null;
  } else {
    document.getElementById("chat-empty-view").classList.remove("hidden");
    document.getElementById("chat-active-view").classList.add("hidden");
  }
}

function renderMessageThreadsList(searchQuery = "") {
  const threadsContainer = document.getElementById("conv-threads-container");
  if (!threadsContainer) return;
  
  const messages = db.getMessages();
  const users = db.getUsers();
  const requests = db.getRequests();
  
  const connectedIds = requests
    .filter(r => r.status === "accepted" && (r.senderId === activeUser.id || r.receiverId === activeUser.id))
    .map(r => r.senderId === activeUser.id ? r.receiverId : r.senderId);
    
  let activeChats = users.filter(u => connectedIds.includes(u.id));
  
  if (searchQuery) {
    activeChats = activeChats.filter(u => u.name.toLowerCase().includes(searchQuery));
  }
  
  if (activeMessageTab === "unread") {
    activeChats = activeChats.filter(u => ["suhas_alum", "pooja_alum"].includes(u.id));
  } else if (activeMessageTab === "mentors") {
    activeChats = activeChats.filter(u => u.role === "alumni");
  }
  
  if (activeChats.length === 0) {
    threadsContainer.innerHTML = `<div style="text-align:center; padding: 20px; color: var(--text-secondary); font-size:12px;">No threads found.</div>`;
    return;
  }
  
  threadsContainer.innerHTML = activeChats.map(u => {
    const threadMsgs = messages.filter(m => 
      (m.senderId === activeUser.id && m.receiverId === u.id) ||
      (m.senderId === u.id && m.receiverId === activeUser.id)
    );
    threadMsgs.sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
    const lastMsg = threadMsgs[threadMsgs.length - 1];
    
    let textSnippet = "No messages yet.";
    let timeLabel = "";
    if (lastMsg) {
      textSnippet = lastMsg.fileAttachment ? `📎 Attached: ${lastMsg.fileAttachment.name}` : lastMsg.text;
      const date = new Date(lastMsg.timestamp);
      timeLabel = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    const isUnread = ["suhas_alum", "pooja_alum"].includes(u.id) && activeUser.role === "student" && currentChatThreadUserId !== u.id;
    const badgeHTML = isUnread ? `<span class="conv-thread-badge">${u.id === "suhas_alum" ? 2 : 1}</span>` : "";
    
    return `
      <div class="conv-thread-item ${currentChatThreadUserId === u.id ? 'active' : ''} ${isUnread ? 'unread' : ''}" onclick="openChatThread('${u.id}')">
        <div class="conv-avatar-wrapper">
          <img src="${u.avatar}" alt="${u.name}" class="conv-avatar">
          <span class="status-dot online"></span>
        </div>
        <div class="conv-thread-body">
          <div class="conv-thread-meta">
            <span class="conv-thread-name">${u.name}</span>
            <span class="conv-thread-time">${timeLabel}</span>
          </div>
          <div class="conv-thread-snippet">${textSnippet}</div>
        </div>
        ${badgeHTML}
      </div>
    `;
  }).join("");
}

function openChatThread(userId) {
  currentChatThreadUserId = userId;
  
  if (currentSubView !== "messages") {
    window.tempOpenThreadUserId = userId;
    showSubView("messages");
    return;
  }
  
  document.getElementById("chat-empty-view").classList.add("hidden");
  document.getElementById("chat-active-view").classList.remove("hidden");
  
  const targetUser = db.getUsers().find(u => u.id === userId);
  
  document.getElementById("chat-active-avatar").src = targetUser.avatar;
  document.getElementById("chat-active-name").innerText = targetUser.name;
  document.getElementById("chat-active-status").innerText = targetUser.role === 'student' ? 
    `${targetUser.department} Student • ${targetUser.batch} • Online` : 
    `${targetUser.title} at ${targetUser.company} • BMSIT, ${targetUser.batch} • Online`;
    
  renderMessageThreadsList();
  renderActiveChatMessages();
}

function renderActiveChatMessages() {
  const container = document.getElementById("chat-bubbles-container");
  if (!container) return;
  
  const messages = db.getMessages().filter(m => 
    (m.senderId === activeUser.id && m.receiverId === currentChatThreadUserId) ||
    (m.senderId === currentChatThreadUserId && m.receiverId === activeUser.id)
  );
  
  messages.sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
  const targetUser = db.getUsers().find(u => u.id === currentChatThreadUserId);
  
  if (messages.length === 0) {
    container.innerHTML = `<div style="text-align:center; color:var(--text-light); font-size:12.5px; margin-top:20px;">Start your conversation with ${targetUser.name}.</div>`;
    return;
  }
  
  container.innerHTML = `
    <div class="chat-day-divider">
      <div class="chat-day-badge">Today</div>
    </div>
  ` + messages.map(m => {
    const isSent = m.senderId === activeUser.id;
    const time = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const avatar = isSent ? activeUser.avatar : targetUser.avatar;
    
    let contentHTML = "";
    if (m.fileAttachment) {
      contentHTML = `
        <div class="chat-attachment-box">
          <i class="fa-solid fa-file-pdf chat-attachment-icon"></i>
          <div class="chat-attachment-details">
            <span class="chat-attachment-name">${m.fileAttachment.name}</span>
            <span class="chat-attachment-size">${m.fileAttachment.size} • ${m.fileAttachment.type}</span>
          </div>
          <button class="chat-attachment-download-btn" onclick="alert('Downloading roadmap document...')">
            <i class="fa-solid fa-circle-down"></i>
          </button>
        </div>
      `;
    } else {
      contentHTML = `<div class="chat-bubble-text">${m.text}</div>`;
    }
    
    return `
      <div class="chat-bubble-wrapper ${isSent ? 'sent' : 'received'}">
        <img src="${avatar}" alt="" class="chat-bubble-avatar">
        <div class="chat-bubble-content">
          ${contentHTML}
          <span class="chat-bubble-time">${time}</span>
        </div>
      </div>
    `;
  }).join("");
  
  container.scrollTop = container.scrollHeight;
}

function sendActiveChatMessage() {
  const input = document.getElementById("chat-input-field");
  const text = input.value.trim();
  if (!text || !currentChatThreadUserId) return;
  
  db.sendMessage(activeUser.id, currentChatThreadUserId, text);
  input.value = "";
  
  renderActiveChatMessages();
  renderMessageThreadsList();
  
  if (activeUser.role === "student" && currentChatThreadUserId === "suhas_alum") {
    simulateSuhasAutoResponse();
  }
}

function simulateSuhasAutoResponse() {
  setTimeout(() => {
    db.sendMessage("suhas_alum", activeUser.id, "Sounds great! Feel free to ask any specific doubts you have regarding projects or cracking placements. I will help as much as I can! 🚀");
    addNotification("Suhas Reddy sent you a new message.");
    if (currentChatThreadUserId === "suhas_alum") {
      renderActiveChatMessages();
      renderMessageThreadsList();
    }
  }, 2000);
}

function triggerFileAttachment() {
  if (!currentChatThreadUserId) return;
  const fileName = prompt("Enter simulated PDF document name to attach:", "Resume_Draft_CSBS.pdf");
  if (fileName) {
    db.sendMessage(activeUser.id, currentChatThreadUserId, "", {
      name: fileName,
      size: "820 KB",
      type: "PDF"
    });
    renderActiveChatMessages();
    renderMessageThreadsList();
  }
}


// ==========================================================================
// JOB OPPORTUNITIES MODULE
// ==========================================================================

function filterJobs(tab) {
  activeJobTab = tab;
  document.querySelectorAll(".job-tab-btn").forEach(btn => {
    btn.classList.remove("active");
    if (btn.innerText.includes(tab) || (tab === "All" && btn.innerText.includes("All Jobs"))) {
      btn.classList.add("active");
    }
  });
  renderJobsFeed();
}

function renderJobsFeed() {
  const container = document.getElementById("jobs-list-container");
  if (!container) return;
  
  let posts = db.getPosts();
  
  if (activeJobTab === "Full Time") {
    posts = posts.filter(p => p.type === "Full Time");
  } else if (activeJobTab === "Internship") {
    posts = posts.filter(p => p.type === "Internship");
  } else if (activeJobTab === "Remote") {
    posts = posts.filter(p => p.type.toLowerCase().includes("remote") || p.location.toLowerCase().includes("remote"));
  }
  
  if (posts.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px;">No matching job postings found.</div>`;
    return;
  }
  
  if (!window.appliedJobsList) window.appliedJobsList = [];
  
  container.innerHTML = posts.map(job => {
    const hasApplied = window.appliedJobsList.includes(job.id);
    const applyButton = hasApplied ? 
      `<button class="btn-applied">Applied <i class="fa-solid fa-circle-check"></i></button>` : 
      `<button class="btn-apply" onclick="applyForJobSim('${job.id}')">Apply Now</button>`;
      
    return `
      <div class="job-card">
        <button class="job-bookmark-btn"><i class="fa-regular fa-bookmark"></i></button>
        <div class="job-card-header">
          <img src="${job.logo || 'https://logo.clearbit.com/github.com'}" alt="${job.company}" class="job-company-logo">
          <div class="job-header-info">
            <h3>${job.title}</h3>
            <span class="job-company-name">${job.company}</span>
          </div>
        </div>
        <div class="job-details-row">
          <div class="job-detail-item"><i class="fa-solid fa-location-dot"></i> ${job.location}</div>
          <div class="job-detail-item"><i class="fa-solid fa-briefcase"></i> ${job.type}</div>
          <div class="job-detail-item"><i class="fa-solid fa-graduation-cap"></i> ${job.experience}</div>
        </div>
        <div class="job-skills-row">
          ${job.skills.map(s => `<span class="job-skill-pill">${s}</span>`).join("")}
        </div>
        <div class="job-description-text">
          ${job.description}
        </div>
        <div class="job-card-footer">
          <span class="job-posted-time">Posted ${job.postedDate} • ${job.appliedCount + (hasApplied ? 1 : 0)} applicants</span>
          ${applyButton}
        </div>
      </div>
    `;
  }).join("");
  
  const jobsCounter = document.getElementById("admin-stat-jobs-cnt");
  if (jobsCounter) jobsCounter.innerText = db.getPosts().length;
}

function applyForJobSim(jobId) {
  if (!window.appliedJobsList) window.appliedJobsList = [];
  window.appliedJobsList.push(jobId);
  alert("Applied successfully! Your profile has been shared with the alumnus.");
  addNotification(`You applied for the job listing: ${db.getPosts().find(p => p.id === jobId).title}`);
  renderJobsFeed();
}

function applyJobSidebarFilters() {
  const type = document.getElementById("filter-job-type").value;
  const exp = document.getElementById("filter-job-exp").value;
  const loc = document.getElementById("filter-job-loc").value;
  const skill = document.getElementById("filter-job-skill").value;
  
  let posts = db.getPosts();
  if (type) posts = posts.filter(p => p.type === type);
  if (exp) posts = posts.filter(p => p.experience === exp);
  if (loc) posts = posts.filter(p => p.location === loc);
  if (skill) posts = posts.filter(p => p.skills.some(s => s.toLowerCase().includes(skill.toLowerCase())));
  
  const container = document.getElementById("jobs-list-container");
  if (posts.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px;">No matching job postings found.</div>`;
    return;
  }
  
  if (!window.appliedJobsList) window.appliedJobsList = [];
  container.innerHTML = posts.map(job => {
    const hasApplied = window.appliedJobsList.includes(job.id);
    return `
      <div class="job-card">
        <button class="job-bookmark-btn"><i class="fa-regular fa-bookmark"></i></button>
        <div class="job-card-header">
          <img src="${job.logo}" alt="${job.company}" class="job-company-logo">
          <div class="job-header-info">
            <h3>${job.title}</h3>
            <span class="job-company-name">${job.company}</span>
          </div>
        </div>
        <div class="job-details-row">
          <div class="job-detail-item"><i class="fa-solid fa-location-dot"></i> ${job.location}</div>
          <div class="job-detail-item"><i class="fa-solid fa-briefcase"></i> ${job.type}</div>
          <div class="job-detail-item"><i class="fa-solid fa-graduation-cap"></i> ${job.experience}</div>
        </div>
        <div class="job-skills-row">
          ${job.skills.map(s => `<span class="job-skill-pill">${s}</span>`).join("")}
        </div>
        <div class="job-description-text">
          ${job.description}
        </div>
        <div class="job-card-footer">
          <span class="job-posted-time">Posted ${job.postedDate} • ${job.appliedCount + (hasApplied ? 1 : 0)} applicants</span>
          ${hasApplied ? `<button class="btn-applied">Applied <i class="fa-solid fa-circle-check"></i></button>` : `<button class="btn-apply" onclick="applyForJobSim('${job.id}')">Apply Now</button>`}
        </div>
      </div>
    `;
  }).join("");
}

function resetJobFilters() {
  document.getElementById("filter-job-type").value = "";
  document.getElementById("filter-job-exp").value = "";
  document.getElementById("filter-job-loc").value = "";
  document.getElementById("filter-job-skill").value = "";
  renderJobsFeed();
}

function openPostJobModal() {
  document.getElementById("modal-post-job").classList.remove("hidden");
}

function closePostJobModal() {
  document.getElementById("modal-post-job").classList.add("hidden");
}

function handlePostJobSubmit(e) {
  if (e) e.preventDefault();
  
  const title = document.getElementById("post-job-title").value.trim();
  const company = document.getElementById("post-job-company").value.trim();
  const type = document.getElementById("post-job-type").value;
  const exp = document.getElementById("post-job-exp").value;
  const loc = document.getElementById("post-job-loc").value;
  const skills = document.getElementById("post-job-skills").value.split(",").map(s => s.trim());
  const desc = document.getElementById("post-job-desc").value.trim();
  
  db.addPost({
    title,
    company,
    logo: `https://logo.clearbit.com/${company.toLowerCase().replace(/\s+/g, '')}.com`,
    type,
    experience: exp,
    location: loc,
    skills,
    description: desc,
    postedBy: activeUser.id
  });
  
  addNotification(`You successfully posted a new job opening: ${title} at ${company}.`);
  closePostJobModal();
  document.getElementById("post-job-form").reset();
  renderSubViewData(currentSubView);
}


// ==========================================================================
// ALUMNI DASHBOARD & REQUESTS CENTER
// ==========================================================================

function renderAlumniDashboard() {
  document.getElementById("alum-welcome-h1").innerText = `Welcome back, ${activeUser.name}!`;
  
  const users = db.getUsers();
  const students = users.filter(u => u.role === "student");
  const requests = db.getRequests();
  
  document.getElementById("stat-alum-students-count").innerText = students.length;
  
  const connectionsCount = requests.filter(r => (r.senderId === activeUser.id || r.receiverId === activeUser.id) && r.status === "accepted").length;
  document.getElementById("stat-alum-conn-count").innerText = connectionsCount;
  
  const incomingReqs = requests.filter(r => r.receiverId === activeUser.id && r.status === "pending");
  document.getElementById("stat-alum-requests-count").innerText = incomingReqs.length;
  document.getElementById("alum-req-badge").innerText = incomingReqs.length;
  
  const listContainer = document.getElementById("alumni-requests-container");
  if (listContainer) {
    if (incomingReqs.length === 0) {
      listContainer.innerHTML = `<div style="text-align:center; padding: 20px; color: var(--text-secondary); background: #ffffff; border-radius:12px;">No pending student mentorship requests.</div>`;
    } else {
      const topReqs = incomingReqs.slice(0, 3);
      listContainer.innerHTML = topReqs.map(req => {
        const student = users.find(u => u.id === req.senderId);
        return `
          <div class="alumni-req-card">
            <div class="alumni-req-student-info">
              <img src="${student.avatar}" alt="" class="alumni-req-student-avatar">
              <div class="alumni-req-student-text">
                <h3>${student.name}</h3>
                <p>${student.department} Department • Batch ${student.batch}</p>
                <div class="alumni-req-interests-row">
                  ${student.interests.map(i => `<span class="skill-pill" style="background-color:var(--primary-light); color:var(--primary-color);">${i}</span>`).join("")}
                </div>
              </div>
            </div>
            <div class="alumni-req-actions">
              <button class="btn-secondary" onclick="respondToMentorshipRequest('${req.id}', 'declined')"><i class="fa-solid fa-xmark"></i> Ignore</button>
              <button class="btn-primary" onclick="respondToMentorshipRequest('${req.id}', 'accepted')"><i class="fa-solid fa-check"></i> Accept</button>
            </div>
          </div>
        `;
      }).join("");
    }
  }
}

function renderAlumniRequestsCenter() {
  const container = document.getElementById("alumni-requests-full-list");
  if (!container) return;
  
  const requests = db.getRequests().filter(r => r.receiverId === activeUser.id && r.status === "pending");
  const users = db.getUsers();
  
  if (requests.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 40px; color: var(--text-secondary); background: #ffffff; border-radius:12px;">You have no pending requests at this moment.</div>`;
    return;
  }
  
  container.innerHTML = requests.map(req => {
    const student = users.find(u => u.id === req.senderId);
    return `
      <div class="alumni-req-card">
        <div class="alumni-req-student-info">
          <img src="${student.avatar}" alt="" class="alumni-req-student-avatar">
          <div class="alumni-req-student-text">
            <h3>${student.name} <span class="admin-badge-status pending" style="margin-left:8px;">Pending Verification</span></h3>
            <p>Email: ${student.email} • ${student.department} • Batch ${student.batch}</p>
            <p style="margin-top: 6px; font-size:12.5px; color:var(--text-secondary); font-style:italic;">"${student.bio}"</p>
            <div class="alumni-req-interests-row" style="margin-top:10px;">
              ${student.interests.map(i => `<span class="skill-pill">${i}</span>`).join("")}
            </div>
          </div>
        </div>
        <div class="alumni-req-actions">
          <button class="btn-outline" onclick="respondToMentorshipRequest('${req.id}', 'declined')"><i class="fa-solid fa-user-xmark"></i> Decline</button>
          <button class="btn-primary" onclick="respondToMentorshipRequest('${req.id}', 'accepted')"><i class="fa-solid fa-user-check"></i> Accept</button>
        </div>
      </div>
    `;
  }).join("");
}

function respondToMentorshipRequest(reqId, status) {
  db.updateRequestStatus(reqId, status);
  const req = db.getRequests().find(r => r.id === reqId);
  const student = db.getUsers().find(u => u.id === req.senderId);
  
  if (status === "accepted") {
    db.sendMessage(activeUser.id, req.senderId, "Thanks for connecting! I've accepted your mentorship request. Let me know how I can help you.");
    addNotification(`You accepted the mentorship request from student ${student.name}.`);
  } else {
    addNotification(`You declined the mentorship request from student ${student.name}.`);
  }
  
  renderSubViewData(currentSubView);
  
  const incomingReqs = db.getRequests().filter(r => r.receiverId === activeUser.id && r.status === "pending");
  document.getElementById("alum-req-badge").innerText = incomingReqs.length;
}


// ==========================================================================
// ADMIN DASHBOARD & USER VERIFICATIONS
// ==========================================================================

function renderAdminDashboard() {
  const users = db.getUsers();
  const alumni = users.filter(u => u.role === "alumni" && u.verified);
  const unverifiedAlumni = users.filter(u => u.role === "alumni" && !u.verified);
  const posts = db.getPosts();
  
  document.getElementById("admin-stat-verified-alumni-cnt").innerText = alumni.length;
  document.getElementById("admin-stat-jobs-cnt").innerText = posts.length;
  document.getElementById("admin-verify-badge").innerText = unverifiedAlumni.length;
  
  const miniList = document.getElementById("admin-mini-verify-list");
  if (miniList) {
    if (unverifiedAlumni.length === 0) {
      miniList.innerHTML = `<div style="text-align:center; padding:16px; color:var(--text-secondary); font-size:12.5px;">No pending verification requests.</div>`;
    } else {
      miniList.innerHTML = unverifiedAlumni.map(alum => `
        <div class="admin-verify-item">
          <div class="admin-verify-info">
            <img src="${alum.avatar}" alt="" class="admin-verify-avatar">
            <div class="admin-verify-text">
              <h4>${alum.name}</h4>
              <p>${alum.title} at ${alum.company} (USN: ${alum.usn})</p>
            </div>
          </div>
          <div class="admin-verify-actions">
            <button class="btn-verify-reject" onclick="respondToVerification('${alum.id}', false)"><i class="fa-solid fa-xmark"></i></button>
            <button class="btn-verify-approve" onclick="respondToVerification('${alum.id}', true)"><i class="fa-solid fa-check"></i></button>
          </div>
        </div>
      `).join("");
    }
  }

  const activityList = document.getElementById("admin-activity-log-list");
  if (activityList) {
    const acts = db.getActivity();
    activityList.innerHTML = acts.map(act => `
      <div class="admin-activity-item">
        <span class="admin-activity-dot"></span>
        <span>${act.text}</span>
        <span class="admin-activity-time">${act.time}</span>
      </div>
    `).join("");
  }
}

function renderAdminVerificationQueue() {
  const container = document.getElementById("admin-full-verification-list");
  if (!container) return;
  
  const unverifiedAlumni = db.getUsers().filter(u => u.role === "alumni" && !u.verified);
  
  if (unverifiedAlumni.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 40px; color: var(--text-secondary); background: var(--bg-main); border-radius:12px;">No pending verification requests.</div>`;
    return;
  }
  
  container.innerHTML = unverifiedAlumni.map(alum => `
    <div class="alumni-req-card">
      <div class="alumni-req-student-info">
        <img src="${alum.avatar}" alt="" class="alumni-req-student-avatar">
        <div class="alumni-req-student-text">
          <h3>${alum.name} <span class="admin-badge-status pending" style="margin-left:8px;">Pending Verification</span></h3>
          <p>Email: ${alum.email} • Mobile: ${alum.phone}</p>
          <p style="margin-top: 4px; font-weight:600;">VTU USN Academic Identifier: ${alum.usn} (${alum.department} Department, Graduating Batch ${alum.batch})</p>
          <p style="margin-top: 6px; font-size:12.5px; color:var(--text-secondary);">Employment: ${alum.title} at ${alum.company} (${alum.location})</p>
        </div>
      </div>
      <div class="alumni-req-actions">
        <button class="btn-outline" style="border-color:var(--danger-color); color:var(--danger-color);" onclick="respondToVerification('${alum.id}', false)"><i class="fa-solid fa-user-xmark"></i> Reject</button>
        <button class="btn-primary" style="background-color:var(--success-color);" onclick="respondToVerification('${alum.id}', true)"><i class="fa-solid fa-user-shield"></i> Approve</button>
      </div>
    </div>
  `).join("");
}

function respondToVerification(alumId, isApprove) {
  const users = db.getUsers();
  const index = users.findIndex(u => u.id === alumId);
  
  if (index > -1) {
    const name = users[index].name;
    if (isApprove) {
      users[index].verified = true;
      db.addActivity(`Admin approved and whitelisted Alumnus account: ${name}`);
      addNotification(`New alumnus ${name} has been verified and whitelisted.`);
    } else {
      db.addActivity(`Admin rejected and deleted suspicious Alumnus account: ${name}`);
      users.splice(index, 1);
    }
    db.saveUsers(users);
  }
  
  renderSubViewData(currentSubView);
  
  const pendingVerify = db.getUsers().filter(u => u.role === "alumni" && !u.verified).length;
  document.getElementById("admin-verify-badge").innerText = pendingVerify;
}

function handleBulkUpload() {
  const textarea = document.getElementById("admin-bulk-input");
  const text = textarea.value.trim();
  if (!text) {
    alert("Please input comma-separated student/alumni records!");
    return;
  }
  
  const lines = text.split("\n");
  let importCount = 0;
  const users = db.getUsers();
  
  lines.forEach(line => {
    const parts = line.split(",").map(p => p.trim());
    if (parts.length >= 4) {
      const name = parts[0];
      const credential = parts[1];
      const dept = parts[2];
      const batch = parts[3];
      
      const isAlumni = isNaN(credential.charAt(0)) === false || credential.includes("1BY");
      
      const exists = users.find(u => u.email === credential || u.usn === credential);
      if (!exists) {
        if (isAlumni) {
          users.push({
            id: "alum_bulk_" + Date.now() + importCount,
            role: "alumni",
            name,
            usn: credential,
            phone: "987654" + Math.floor(1000 + Math.random() * 9000),
            email: name.toLowerCase().replace(/\s+/g, '') + "@gmail.com",
            department: dept,
            batch,
            company: "TCS",
            title: "Software Developer",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
            skills: ["Java", "SQL"],
            domains: ["Software Development"],
            location: "Bengaluru, India",
            availability: "Open to Mentor",
            verified: true
          });
        } else {
          users.push({
            id: "stud_bulk_" + Date.now() + importCount,
            role: "student",
            name,
            email: credential.includes("@") ? credential : `${credential}@bmsit.in`,
            department: dept,
            batch,
            avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150",
            skills: [],
            interests: [],
            goals: "Not Sure Yet",
            domains: [],
            surveyCompleted: false,
            savedAlumni: []
          });
        }
        importCount++;
      }
    }
  });
  
  db.saveUsers(users);
  textarea.value = "";
  db.addActivity(`Admin bulk imported ${importCount} whitelisted accounts`);
  alert(`Imported ${importCount} whitelist accounts successfully!`);
  renderSubViewData(currentSubView);
}


// ==========================================================================
// MOCK OTP AUTO FOCUS UTILS
// ==========================================================================

function setupOtpInputAutoAdvance() {
  const container = document.querySelector("#modal-otp .modal-body");
  if (!container) return;
  
  // Set classes for OTP inputs
  const inputs = container.querySelectorAll("input");
  inputs.forEach((input, index) => {
    input.className = "filter-select otp-box";
    input.style.width = "50px";
    input.style.textAlign = "center";
    input.style.fontSize = "20px";
    input.style.fontWeight = "bold";
    
    input.addEventListener("input", (e) => {
      const val = e.target.value;
      if (val.length === 1 && index < inputs.length - 1) {
        inputs[index + 1].focus();
      }
    });
    
    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !e.target.value && index > 0) {
        inputs[index - 1].focus();
      }
    });
  });
}


// ==========================================================================
// PROTOTYPE CONSOLE (DEVELOPER CONVENIENCE SESSION SWITCHER)
// ==========================================================================

function devSwitchSession(role) {
  document.querySelectorAll(".dev-switch-btn").forEach(btn => btn.classList.remove("active", "active-admin"));
  
  if (role === "guest") {
    db.setActiveUser(null);
    activeUser = null;
    switchView("landing");
    document.getElementById("btn-dev-guest").classList.add("active");
  } else if (role === "student") {
    const studUser = db.getUsers().find(u => u.id === "ananya_stud");
    db.setActiveUser(studUser);
    activeUser = studUser;
    setupSessionDashboard();
  } else if (role === "alumni") {
    const alumUser = db.getUsers().find(u => u.id === "suhas_alum");
    db.setActiveUser(alumUser);
    activeUser = alumUser;
    setupSessionDashboard();
  } else if (role === "admin") {
    const adminUser = {
      id: "admin_user",
      role: "admin",
      name: "Admin Moderator",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150"
    };
    db.setActiveUser(adminUser);
    activeUser = adminUser;
    setupSessionDashboard();
  }
}

// ==========================================================================
// ALUMNI PROFILE DETAILS VIEW MODAL
// ==========================================================================

function openAlumniProfileModal(alumniId) {
  const alumni = db.getUsers().find(u => u.id === alumniId);
  if (!alumni) return;
  
  const requests = db.getRequests();
  const req = requests.find(r => 
    (r.senderId === activeUser.id && r.receiverId === alumni.id) ||
    (r.senderId === alumni.id && r.receiverId === activeUser.id)
  );
  
  let actionBtn = "";
  if (activeUser.role === "admin") {
    actionBtn = `<button class="btn-outline btn-block" style="grid-column:span 2;" onclick="alert('Moderator audit profile log.')">Audit Logs</button>`;
  } else if (activeUser.role === "student") {
    if (!req) {
      actionBtn = `<button class="btn-primary btn-block" onclick="sendMentorshipRequest('${alumni.id}', 'profile-modal'); closeAlumniProfileModal();">Connect with Alumni</button>`;
    } else if (req.status === "pending") {
      actionBtn = `<button class="btn-outline btn-block" disabled><i class="fa-solid fa-clock"></i> Pending Approval</button>`;
    } else if (req.status === "accepted") {
      actionBtn = `<button class="btn-primary btn-block" onclick="openChatThread('${alumni.id}'); closeAlumniProfileModal();"><i class="fa-solid fa-envelope"></i> Send Message</button>`;
    }
  } else if (activeUser.role === "alumni") {
    const areConnected = req && req.status === "accepted";
    if (areConnected) {
      actionBtn = `<button class="btn-primary btn-block" onclick="openChatThread('${alumni.id}'); closeAlumniProfileModal();"><i class="fa-solid fa-envelope"></i> Message Alumnus</button>`;
    } else {
      actionBtn = `<button class="btn-primary btn-block" onclick="sendMentorshipRequest('${alumni.id}', 'profile-modal'); closeAlumniProfileModal();">Connect</button>`;
    }
  }

  // Fetch jobs posted by this specific alumnus
  const alumniJobs = db.getPosts().filter(p => p.postedBy === alumni.id);
  let jobsHtml = "";
  if (alumniJobs.length > 0) {
    jobsHtml = `
      <div>
        <h4 style="font-size:13.5px; font-weight:600; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-briefcase" style="color:var(--primary-color); font-size:12px;"></i> Job Openings Posted
        </h4>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${alumniJobs.map(job => `
            <div style="border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px; background-color: #fafafd; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <h5 style="font-size:12px; font-weight:600; color:var(--text-primary);">${job.title}</h5>
                <p style="font-size:10.5px; color:var(--text-secondary); margin-top:2px;">${job.company} • ${job.location} • ${job.type}</p>
              </div>
              <button class="btn-primary" onclick="showSubView('jobs'); filterJobs('${job.type}'); closeAlumniProfileModal();" style="padding: 4px 10px; font-size:10.5px; line-height:1; height:auto;">View</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  } else {
    jobsHtml = `
      <div>
        <h4 style="font-size:13.5px; font-weight:600; margin-bottom:6px;">Job Openings Posted</h4>
        <p style="font-size:11.5px; color:var(--text-secondary); font-style:italic;">No active job postings from this alumnus.</p>
      </div>
    `;
  }

  // Remove existing modal if open
  const existing = document.getElementById("modal-alumni-profile");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "modal-alumni-profile";
  modal.className = "modal-overlay";
  
  modal.innerHTML = `
    <div class="modal-container" style="max-width:550px;">
      <div class="modal-header">
        <h3>Alumnus Profile Details</h3>
        <button class="modal-close-btn" onclick="closeAlumniProfileModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body" style="display:flex; flex-direction:column; gap:16px; max-height:460px; overflow-y:auto; padding:24px;">
        <div style="display:flex; gap:16px; align-items:center;">
          <img src="${alumni.avatar}" alt="" style="width:72px; height:72px; border-radius:var(--radius-full); object-fit:cover; border:3px solid var(--primary-light);">
          <div>
            <h2 style="font-size:18px; font-weight:700; display:flex; align-items:center; gap:6px;">
              ${alumni.name} 
              <i class="fa-solid fa-circle-check" style="color:var(--success-color); font-size:16px;" title="Verified Alumnus"></i>
            </h2>
            <p style="font-size:13.5px; color:var(--text-secondary); margin-top:2px;">${alumni.title} at <strong>${alumni.company}</strong></p>
            <p style="font-size:12px; color:var(--text-light); margin-top:4px;"><i class="fa-solid fa-location-dot"></i> ${alumni.location}</p>
          </div>
        </div>
        
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; background:var(--bg-main); padding:12px; border-radius:var(--radius-sm); font-size:12.5px;">
          <div><strong>Department:</strong> ${alumni.department}</div>
          <div><strong>VTU Graduation Batch:</strong> ${alumni.batch}</div>
          <div><strong>USN Identifier:</strong> ${alumni.usn}</div>
          <div><strong>Availability:</strong> <span style="color:var(--success-color); font-weight:600;">${alumni.availability}</span></div>
        </div>

        <div>
          <h4 style="font-size:13.5px; font-weight:600; margin-bottom:6px;">Biography & Mentorship Statement</h4>
          <p style="font-size:12.5px; color:var(--text-secondary); line-height:1.5;">${alumni.bio}</p>
        </div>

        <div>
          <h4 style="font-size:13.5px; font-weight:600; margin-bottom:6px;">Work Focus & Daily Responsibilities</h4>
          <p style="font-size:12.5px; color:var(--text-secondary); line-height:1.5;">${alumni.workDetails || 'Engaged in technical software engineering projects, system scaling, code optimization, and architectural reviews.'}</p>
        </div>

        <div>
          <h4 style="font-size:13.5px; font-weight:600; margin-bottom:6px;">Professional Skills</h4>
          <div class="alumni-skills-row" style="display:flex; flex-wrap:wrap; gap:6px;">
            ${alumni.skills.map(s => `<span class="skill-pill" style="background-color:var(--primary-light); color:var(--primary-color);">${s}</span>`).join("")}
          </div>
        </div>

        <div>
          <h4 style="font-size:13.5px; font-weight:600; margin-bottom:6px;">Mentorship Domains</h4>
          <div class="alumni-skills-row" style="display:flex; flex-wrap:wrap; gap:6px;">
            ${alumni.domains.map(d => `<span class="skill-pill" style="background-color:var(--bg-main); color:var(--text-secondary);">${d}</span>`).join("")}
          </div>
        </div>

        <!-- Render jobs posted section -->
        ${jobsHtml}
      </div>
      <div class="modal-footer" style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <button class="btn-outline" onclick="closeAlumniProfileModal()">Close</button>
        ${actionBtn}
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

function closeAlumniProfileModal() {
  const modal = document.getElementById("modal-alumni-profile");
  if (modal) modal.remove();
}
