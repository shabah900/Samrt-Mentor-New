/**
 * Smart Mentor - Shared Dynamic Navbar & Footer
 */
(function() {
  function renderNavbar() {
    const navPlaceholder = document.getElementById('navbar-container');
    if (!navPlaceholder) return;

    const studentId = SmartMentorAPI.getStudentId();
    const storedName = SmartMentorAPI.getStudentName();
    let displayName = storedName ? SmartMentorAPI.getLastName(storedName) : '';

    const currentPath = window.location.pathname.toLowerCase();
    const isCurrent = (page) => currentPath.endsWith(page.toLowerCase()) ? 'text-emerald-700 font-bold bg-emerald-50 md:bg-transparent md:text-emerald-600' : 'text-slate-600 hover:text-emerald-600';

    navPlaceholder.innerHTML = `
      <nav class="glass-nav border-b border-slate-200/80 sticky top-0 z-40 transition-all shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-20">
            <!-- Logo & Brand -->
            <a href="index.html" class="flex items-center space-x-3 group">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform overflow-hidden">
                <img src="assets/smart mentor logo-01.png" alt="Smart Mentor" class="w-full h-full object-contain p-1" onerror="this.onerror=null; this.src='assets/smart mentor logo-01.svg';">
              </div>
              <div class="flex flex-col">
                <span class="text-2xl font-black tracking-tight text-slate-800 brand-font group-hover:text-emerald-600 transition-colors">
                  Smart<span class="text-emerald-600">Mentor</span>
                </span>
                <span class="text-[10px] uppercase tracking-widest font-bold text-emerald-600/80 -mt-1">
                  Peer Learning
                </span>
              </div>
            </a>

            <!-- Desktop Links -->
            <div class="hidden md:flex items-center space-x-8 font-medium text-sm">
              <a href="index.html" class="${isCurrent('index.html')} transition-colors">Home</a>
              <a href="findTutor.html" class="${isCurrent('findtutor.html')} transition-colors">Find Mentors</a>
              <a href="about.html" class="${isCurrent('about.html')} transition-colors">About</a>
              <a href="admin.html" class="${isCurrent('admin.html')} transition-colors flex items-center gap-1.5 text-slate-500 hover:text-emerald-600">
                <i class="fa-solid fa-shield-halved text-xs"></i> Admin
              </a>
            </div>

            <!-- Desktop Auth Controls -->
            <div class="hidden md:flex items-center space-x-4" id="nav-auth-desktop">
              ${studentId ? `
                <div class="flex items-center space-x-3 bg-emerald-50/80 border border-emerald-200/60 rounded-full pl-3 pr-2 py-1.5">
                  <a href="userInfo.html" class="flex items-center space-x-2 text-slate-700 hover:text-emerald-700 transition">
                    <div class="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                      <i class="fa-solid fa-user"></i>
                    </div>
                    <span class="text-sm font-semibold" id="nav-user-greeting">Hi, ${displayName || 'User'}</span>
                  </a>
                  <button id="nav-logout-btn" class="text-xs bg-white text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 px-3 py-1.5 rounded-full font-semibold shadow-sm transition">
                    <i class="fa-solid fa-arrow-right-from-bracket mr-1"></i>Logout
                  </button>
                </div>
              ` : `
                <a href="login.html" class="text-sm font-semibold text-slate-700 hover:text-emerald-600 px-4 py-2 transition">
                  Sign In
                </a>
                <a href="signup.html" class="text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 px-5 py-2.5 rounded-xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:shadow-emerald-500/35 transition transform hover:-translate-y-0.5">
                  Get Started
                </a>
              `}
            </div>

            <!-- Mobile Hamburger Toggle -->
            <div class="md:hidden flex items-center">
              <button id="mobile-menu-btn" aria-label="Toggle menu" class="p-2.5 rounded-xl text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 focus:outline-none">
                <i class="fa-solid fa-bars text-xl" id="menu-icon"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Mobile Menu -->
        <div id="mobile-menu" class="hidden md:hidden border-t border-slate-100 bg-white/95 px-6 pt-3 pb-6 space-y-3 shadow-xl">
          <a href="index.html" class="block py-2.5 px-3 rounded-lg ${isCurrent('index.html')} font-medium">Home</a>
          <a href="findTutor.html" class="block py-2.5 px-3 rounded-lg ${isCurrent('findtutor.html')} font-medium">Find Mentors</a>
          <a href="about.html" class="block py-2.5 px-3 rounded-lg ${isCurrent('about.html')} font-medium">About</a>
          <a href="admin.html" class="block py-2.5 px-3 rounded-lg ${isCurrent('admin.html')} font-medium">Admin Portal</a>
          <div class="pt-4 border-t border-slate-100 flex flex-col space-y-2.5">
            ${studentId ? `
              <a href="userInfo.html" class="flex items-center justify-between py-2.5 px-4 rounded-xl bg-emerald-50 text-emerald-800 font-semibold">
                <span class="flex items-center gap-2"><i class="fa-solid fa-user-circle"></i> Profile (<span id="mobile-greeting">${displayName || 'User'}</span>)</span>
                <i class="fa-solid fa-chevron-right text-xs"></i>
              </a>
              <button id="mobile-logout-btn" class="w-full text-center py-2.5 px-4 rounded-xl bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100 transition">
                Logout
              </button>
            ` : `
              <a href="login.html" class="block text-center py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50">Sign In</a>
              <a href="signup.html" class="block text-center py-2.5 px-4 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shadow-sm">Get Started</a>
            `}
          </div>
        </div>
      </nav>
    `;

    // Attach mobile menu toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
        if (mobileMenu.classList.contains('hidden')) {
          menuIcon.classList.replace('fa-xmark', 'fa-bars');
        } else {
          menuIcon.classList.replace('fa-bars', 'fa-xmark');
        }
      });
    }

    // Attach logout listeners
    const handleLogout = () => {
      SmartMentorAPI.clearSession();
      SmartMentorAPI.showToast('You have been logged out.', 'info');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 500);
    };

    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    const mobileLogoutBtn = document.getElementById('mobile-logout-btn');
    if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', handleLogout);

    // If authenticated, asynchronously ensure the greeting has the fresh last name from backend
    if (studentId) {
      SmartMentorAPI.getUsers().then(users => {
        if (Array.isArray(users)) {
          const user = users.find(u => String(u.studentId) === String(studentId));
          if (user && user.name) {
            const lastName = SmartMentorAPI.getLastName(user.name);
            SmartMentorAPI.setSession(user.studentId, user.name);
            const desktopGreeting = document.getElementById('nav-user-greeting');
            if (desktopGreeting) desktopGreeting.textContent = `Hi, ${lastName}`;
            const mobileGreeting = document.getElementById('mobile-greeting');
            if (mobileGreeting) mobileGreeting.textContent = lastName;
          }
        }
      }).catch(err => {
        // Backend might be offline or still starting, keep cached name
        console.warn('Could not sync user profile for navbar greeting:', err);
      });
    }
  }

  function renderFooter() {
    const footerPlaceholder = document.getElementById('footer-container');
    if (!footerPlaceholder) return;

    footerPlaceholder.innerHTML = `
      <footer class="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <!-- Brand -->
            <div class="md:col-span-1 space-y-4">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white">
                  <i class="fa-solid fa-graduation-cap text-lg"></i>
                </div>
                <span class="text-2xl font-black tracking-tight text-white brand-font">
                  Smart<span class="text-emerald-400">Mentor</span>
                </span>
              </div>
              <p class="text-sm text-slate-400 leading-relaxed">
                Empowering university students through direct senior-peer mentorship, shared knowledge, and academic collaboration.
              </p>
              <div class="flex items-center space-x-3 pt-2 text-slate-400">
                <a href="#" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition"><i class="fa-brands fa-github"></i></a>
                <a href="#" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition"><i class="fa-brands fa-linkedin-in"></i></a>
                <a href="#" class="w-9 h-9 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition"><i class="fa-brands fa-discord"></i></a>
              </div>
            </div>

            <!-- Quick Links -->
            <div>
              <h4 class="text-white font-bold text-sm tracking-wider uppercase mb-4">Platform</h4>
              <ul class="space-y-2.5 text-sm">
                <li><a href="index.html" class="hover:text-emerald-400 transition">Home</a></li>
                <li><a href="findTutor.html" class="hover:text-emerald-400 transition">Find a Mentor</a></li>
                <li><a href="signup.html" class="hover:text-emerald-400 transition">Become a Mentor</a></li>
                <li><a href="about.html" class="hover:text-emerald-400 transition">About Us</a></li>
              </ul>
            </div>

            <!-- Departments -->
            <div>
              <h4 class="text-white font-bold text-sm tracking-wider uppercase mb-4">Departments</h4>
              <ul class="space-y-2.5 text-sm">
                <li><a href="findTutor.html?dept=CSE" class="hover:text-emerald-400 transition">Computer Science (CSE)</a></li>
                <li><a href="findTutor.html?dept=EEE" class="hover:text-emerald-400 transition">Electrical & Electronic (EEE)</a></li>
                <li><a href="findTutor.html?dept=NFE" class="hover:text-emerald-400 transition">Nutrition & Food (NFE)</a></li>
                <li><a href="findTutor.html?dept=BBA" class="hover:text-emerald-400 transition">Business Admin (BBA)</a></li>
              </ul>
            </div>

            <!-- Help & Admin -->
            <div>
              <h4 class="text-white font-bold text-sm tracking-wider uppercase mb-4">Administration</h4>
              <ul class="space-y-2.5 text-sm">
                <li><a href="admin.html" class="hover:text-emerald-400 transition flex items-center gap-1.5"><i class="fa-solid fa-lock text-xs"></i> Admin Portal</a></li>
                <li><a href="userInfo.html" class="hover:text-emerald-400 transition">User Dashboard</a></li>
                <li><a href="mailto:support@smartmentor.edu" class="hover:text-emerald-400 transition">support@smartmentor.edu</a></li>
                <li><span class="text-xs text-slate-500">API: http://localhost:8080</span></li>
              </ul>
            </div>
          </div>

          <div class="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
            <p>&copy; ${new Date().getFullYear()} Smart Mentor Project. Built for academic excellence.</p>
            <p class="mt-2 sm:mt-0">Connecting Seniors & Juniors across all faculties.</p>
          </div>
        </div>
      </footer>
    `;
  }

  // Initialize on DOM load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      renderNavbar();
      renderFooter();
    });
  } else {
    renderNavbar();
    renderFooter();
  }
})();
