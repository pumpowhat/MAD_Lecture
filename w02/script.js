/* ===================================================================
   MAD Course Interactive Engine - script.js
   Manages Theme, Progress, Search, Lifecycle Simulator, Quizzes & Labs
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initReadingProgressBar();
  initSidebar();
  initSearch();
  initCodeCopy();
  initThinkFirstAccordions();
  initSolutionToggles();
  initQuizzes();
  initProgressTracking();
  initLifecycleSimulator();
  initIntentBuilder();
});

/* --------------------------------------------------
   1. Theme Management (Light / Dark Mode)
   -------------------------------------------------- */
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('mad_theme') || 
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  setTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    });
  }

  // Keyboard shortcut 'T' to toggle theme
  window.addEventListener('keydown', (e) => {
    if ((e.key === 't' || e.key === 'T') && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    }
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('mad_theme', theme);
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === 'dark' 
      ? `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>` 
      : `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`;
    themeToggleBtn.setAttribute('title', theme === 'dark' ? 'Chuyển sang Giao diện Sáng (T)' : 'Chuyển sang Giao diện Tối (T)');
  }
}

/* --------------------------------------------------
   2. Reading Progress Bar (Scroll Tracker)
   -------------------------------------------------- */
function initReadingProgressBar() {
  const progressBar = document.getElementById('readingProgressBar');
  if (!progressBar) return;

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }, { passive: true });
}

/* --------------------------------------------------
   3. Sidebar Navigation & Active Highlighting
   -------------------------------------------------- */
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const menuBtn = document.getElementById('menuToggleBtn');
  const navLinks = document.querySelectorAll('.nav-item-link');

  // Mobile drawer toggle
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !menuBtn.contains(e.target) && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
      }
    });
  }

  // Active section highlighting on scroll
  const sections = Array.from(document.querySelectorAll('section[id], article[id], div[id].lab-card'));
  
  function updateActiveLink() {
    const scrollPos = window.scrollY + 120;
    let currentId = '';

    for (let i = sections.length - 1; i >= 0; i--) {
      const section = sections[i];
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
        break;
      }
    }

    if (currentId) {
      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${currentId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  // Close sidebar on link click on mobile
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 860 && sidebar) {
        sidebar.classList.remove('open');
      }
    });
  });
}

/* --------------------------------------------------
   4. Search Engine & Modal
   -------------------------------------------------- */
function initSearch() {
  const searchTrigger = document.getElementById('searchTrigger');
  const searchModalOverlay = document.getElementById('searchModalOverlay');
  const searchInput = document.getElementById('searchModalInput');
  const searchResults = document.getElementById('searchResults');

  // Build searchable index from content
  const searchableElements = document.querySelectorAll('.lesson-card, .lab-card, .quiz-card, .cheatsheet-card, .chapter-header');
  const searchIndex = [];

  searchableElements.forEach(el => {
    const titleEl = el.querySelector('.lesson-title, .lab-title, .quiz-question, .cheatsheet-title, .chapter-title');
    const id = el.id || el.closest('[id]')?.id;
    if (titleEl && id) {
      const title = titleEl.textContent.trim();
      const text = el.textContent.trim().replace(/\s+/g, ' ').slice(0, 300);
      searchIndex.push({ id, title, text });
    }
  });

  function openSearch() {
    if (!searchModalOverlay) return;
    searchModalOverlay.classList.add('active');
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
      renderSearchResults('');
    }
  }

  function closeSearch() {
    if (!searchModalOverlay) return;
    searchModalOverlay.classList.remove('active');
  }

  if (searchTrigger) {
    searchTrigger.addEventListener('click', openSearch);
  }

  // Keyboard shortcut Ctrl+K or / to open search
  window.addEventListener('keydown', (e) => {
    if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k')) && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape' && searchModalOverlay?.classList.contains('active')) {
      closeSearch();
    }
  });

  if (searchModalOverlay) {
    searchModalOverlay.addEventListener('click', (e) => {
      if (e.target === searchModalOverlay) {
        closeSearch();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderSearchResults(e.target.value.trim().toLowerCase());
    });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    if (!query) {
      searchResults.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-dim); font-size: 0.9rem;">Nhập từ khóa để tìm kiếm bài học, lab, lifecycle, intent, fragment...</div>`;
      return;
    }

    const matches = searchIndex.filter(item => 
      item.title.toLowerCase().includes(query) || item.text.toLowerCase().includes(query)
    ).slice(0, 8);

    if (matches.length === 0) {
      searchResults.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-dim); font-size: 0.9rem;">Không tìm thấy nội dung phù hợp với "<strong>${escapeHtml(query)}</strong>"</div>`;
      return;
    }

    searchResults.innerHTML = matches.map(m => `
      <a href="#${m.id}" class="search-result-item" onclick="document.getElementById('searchModalOverlay').classList.remove('active')">
        <div class="search-result-title">${escapeHtml(m.title)}</div>
        <div class="search-result-snippet">${escapeHtml(m.text.slice(0, 120))}...</div>
      </a>
    `).join('');
  }
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/* --------------------------------------------------
   5. Code Copy Button
   -------------------------------------------------- */
function initCodeCopy() {
  document.querySelectorAll('.copy-code-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const wrapper = btn.closest('.code-wrapper');
      const code = wrapper ? wrapper.querySelector('pre code, pre') : null;
      if (!code) return;

      navigator.clipboard.writeText(code.textContent).then(() => {
        const originalHtml = btn.innerHTML;
        btn.innerHTML = `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg> Copied!`;
        btn.style.borderColor = 'var(--success)';
        btn.style.color = 'var(--success)';

        setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.style.borderColor = '';
          btn.style.color = '';
        }, 2000);
      });
    });
  });
}

/* --------------------------------------------------
   6. Active Learning: Think First & Reveal Blocks
   -------------------------------------------------- */
function initThinkFirstAccordions() {
  document.querySelectorAll('.reveal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const content = document.getElementById(targetId);
      if (!content) return;

      const isExpanded = content.classList.contains('active');
      if (isExpanded) {
        content.classList.remove('active');
        btn.innerHTML = btn.innerHTML.replace('Ẩn', 'Xem');
      } else {
        content.classList.add('active');
        btn.innerHTML = btn.innerHTML.replace('Xem', 'Ẩn');
      }
    });
  });
}

/* --------------------------------------------------
   7. Interactive Labs: Show Solution Toggles
   -------------------------------------------------- */
function initSolutionToggles() {
  document.querySelectorAll('.solution-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      if (!body) return;

      const isOpen = body.classList.contains('open');
      if (isOpen) {
        body.classList.remove('open');
        btn.innerHTML = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg> Xem Giải Pháp Chi Tiết & Giải Thích Code`;
      } else {
        body.classList.add('open');
        btn.innerHTML = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg> Thu Gọn Giải Pháp`;
      }
    });
  });
}

/* --------------------------------------------------
   8. Interactive Quizzes Engine
   -------------------------------------------------- */
function initQuizzes() {
  document.querySelectorAll('.quiz-card').forEach(card => {
    const options = card.querySelectorAll('.quiz-option');
    const submitBtn = card.querySelector('.quiz-submit-btn');
    const feedback = card.querySelector('.quiz-feedback');
    const correctIdx = parseInt(card.getAttribute('data-correct'), 10);
    const explanation = card.getAttribute('data-explanation') || '';
    let selectedIdx = -1;

    options.forEach((opt, idx) => {
      opt.addEventListener('click', () => {
        if (submitBtn.disabled && feedback.style.display === 'block') return; // already submitted
        options.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedIdx = idx;
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (selectedIdx === -1) {
          alert('Vui lòng chọn một phương án trước khi kiểm tra!');
          return;
        }

        const isCorrect = selectedIdx === correctIdx;
        options.forEach((opt, idx) => {
          if (idx === correctIdx) {
            opt.classList.add('correct');
          } else if (idx === selectedIdx && !isCorrect) {
            opt.classList.add('incorrect');
          }
        });

        feedback.className = `quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        feedback.innerHTML = `
          <strong>${isCorrect ? '🎉 Chính xác!' : '❌ Chưa chính xác!'}</strong><br>
          ${explanation}
        `;
        feedback.style.display = 'block';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.6';

        // Save quiz score
        recordQuizResult(card.id, isCorrect);
      });
    }
  });
}

function recordQuizResult(quizId, isCorrect) {
  if (!quizId) return;
  const quizScores = JSON.parse(localStorage.getItem('mad_quiz_scores') || '{}');
  quizScores[quizId] = isCorrect;
  localStorage.setItem('mad_quiz_scores', JSON.stringify(quizScores));
  updateOverallProgress();
}

/* --------------------------------------------------
   9. Learning Progress Tracking
   -------------------------------------------------- */
function initProgressTracking() {
  const checkboxes = document.querySelectorAll('.task-checkbox');
  const savedTasks = JSON.parse(localStorage.getItem('mad_completed_tasks') || '[]');

  checkboxes.forEach(cb => {
    const taskId = cb.getAttribute('data-task-id');
    if (taskId && savedTasks.includes(taskId)) {
      cb.checked = true;
    }

    cb.addEventListener('change', () => {
      const currentTasks = JSON.parse(localStorage.getItem('mad_completed_tasks') || '[]');
      if (cb.checked) {
        if (!currentTasks.includes(taskId)) currentTasks.push(taskId);
      } else {
        const idx = currentTasks.indexOf(taskId);
        if (idx !== -1) currentTasks.splice(idx, 1);
      }
      localStorage.setItem('mad_completed_tasks', JSON.stringify(currentTasks));
      updateOverallProgress();
    });
  });

  updateOverallProgress();
}

function updateOverallProgress() {
  const checkboxes = document.querySelectorAll('.task-checkbox');
  const totalTasks = checkboxes.length;
  const completedTasks = document.querySelectorAll('.task-checkbox:checked').length;

  const totalQuizzes = document.querySelectorAll('.quiz-card').length;
  const quizScores = JSON.parse(localStorage.getItem('mad_quiz_scores') || '{}');
  const completedQuizzes = Object.values(quizScores).filter(Boolean).length;

  const totalItems = totalTasks + totalQuizzes;
  const completedItems = completedTasks + completedQuizzes;

  const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const pillText = document.getElementById('progressPillText');
  const pillFill = document.getElementById('progressPillFill');

  if (pillText) {
    pillText.textContent = `${percentage}% Hoàn thành`;
  }
  if (pillFill) {
    pillFill.style.width = `${percentage}%`;
  }
}

/* --------------------------------------------------
   10. Interactive Activity Lifecycle Simulator
   -------------------------------------------------- */
function initLifecycleSimulator() {
  const stateBadge = document.getElementById('simCurrentState');
  const processBadge = document.getElementById('simProcessState');
  const killBadge = document.getElementById('simKillLikelihood');
  const logPanel = document.getElementById('simLogPanel');
  const clearBtn = document.getElementById('simClearLogBtn');

  if (!stateBadge || !logPanel) return;

  let currentState = 'DESTROYED'; // Initial state

  function updateDisplay(state, process, killProb) {
    currentState = state;
    stateBadge.textContent = state;
    stateBadge.className = `sim-current-badge ${state.toLowerCase()}`;

    if (processBadge) processBadge.textContent = process;
    if (killBadge) {
      killBadge.textContent = killProb;
      killBadge.style.color = killProb === 'Least (An toàn)' ? 'var(--success)' : (killProb === 'More (Nguy cơ)' ? 'var(--warning)' : 'var(--danger)');
    }
  }

  function addLog(msg, type = 'sys') {
    const time = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    const entry = document.createElement('div');
    entry.className = `sim-log-entry ${type}`;
    entry.textContent = `[${time}] ${msg}`;
    logPanel.appendChild(entry);
    logPanel.scrollTop = logPanel.scrollHeight;
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      logPanel.innerHTML = '';
      addLog('Đã xóa log mô phỏng.', 'sys');
    });
  }

  // Button actions
  const btnLaunch = document.getElementById('simBtnLaunch');
  const btnHome = document.getElementById('simBtnHome');
  const btnReturn = document.getElementById('simBtnReturn');
  const btnCallDialog = document.getElementById('simBtnCallDialog');
  const btnCallAccept = document.getElementById('simBtnCallAccept');
  const btnCallEnd = document.getElementById('simBtnCallEnd');
  const btnRotate = document.getElementById('simBtnRotate');
  const btnFinish = document.getElementById('simBtnFinish');
  const btnKill = document.getElementById('simBtnKill');

  // Launch App
  btnLaunch?.addEventListener('click', () => {
    if (currentState === 'RESUMED') {
      addLog('Cảnh báo: Activity hiện tại đang ở trạng thái RESUMED!', 'sys');
      return;
    }
    addLog('--- [User Launches App] ---', 'sys');
    addLog('System starts process -> Dalvik/ART boots VM', 'sys');
    addLog('Activity.onCreate(savedInstanceState: null)', 'create');
    addLog('Activity.onStart() -> Activity becomes visible', 'start');
    addLog('Activity.onResume() -> Activity gains user focus (Interactive)', 'resume');
    updateDisplay('RESUMED', 'Foreground Process', 'Least (An toàn)');
  });

  // Home Button
  btnHome?.addEventListener('click', () => {
    if (currentState !== 'RESUMED') {
      addLog('Cảnh báo: Activity không ở trạng thái RESUMED để nhấn Home!', 'sys');
      return;
    }
    addLog('--- [User Presses HOME Button] ---', 'sys');
    addLog('Activity.onPause() -> Lost focus, pause lightweight animations', 'pause');
    addLog('Activity.onStop() -> Hidden completely, placed in Activity Back Stack', 'stop');
    updateDisplay('STOPPED', 'Background Process (LRU cache)', 'Most (Dễ bị Kill)');
  });

  // Return to App
  btnReturn?.addEventListener('click', () => {
    if (currentState !== 'STOPPED') {
      addLog('Cảnh báo: Activity phải ở trạng thái STOPPED mới kích hoạt onRestart()!', 'sys');
      return;
    }
    addLog('--- [User Returns to App from Launcher/Recents] ---', 'sys');
    addLog('Activity.onRestart() -> Preparing to reappear', 'create');
    addLog('Activity.onStart() -> Visible again', 'start');
    addLog('Activity.onResume() -> Regains user focus', 'resume');
    updateDisplay('RESUMED', 'Foreground Process', 'Least (An toàn)');
  });

  // Incoming Phone Call Dialog (Partial Overlay)
  btnCallDialog?.addEventListener('click', () => {
    if (currentState !== 'RESUMED') {
      addLog('Cảnh báo: Phải ở RESUMED để nhận cuộc gọi overlay!', 'sys');
      return;
    }
    addLog('--- [Incoming Call Banner/Dialog appears] ---', 'sys');
    addLog('Activity.onPause() -> Activity partially obscured but still visible!', 'pause');
    updateDisplay('PAUSED', 'Visible Process', 'More (Nguy cơ)');
  });

  // Accept Call (Full Screen)
  btnCallAccept?.addEventListener('click', () => {
    if (currentState !== 'PAUSED') {
      addLog('Cảnh báo: Cuộc gọi phải đang hiển thị dialog trước khi toàn màn hình!', 'sys');
      return;
    }
    addLog('--- [User Accepts Call -> Fullscreen Dialer launched] ---', 'sys');
    addLog('Activity.onStop() -> Activity completely covered by Phone App', 'stop');
    updateDisplay('STOPPED', 'Background Process', 'Most (Dễ bị Kill)');
  });

  // End Call & Return
  btnCallEnd?.addEventListener('click', () => {
    if (currentState === 'PAUSED') {
      addLog('--- [User Dismisses Call Dialog] ---', 'sys');
      addLog('Activity.onResume() -> Regains focus immediately', 'resume');
      updateDisplay('RESUMED', 'Foreground Process', 'Least (An toàn)');
    } else if (currentState === 'STOPPED') {
      addLog('--- [Call Ends -> Returning to Activity] ---', 'sys');
      addLog('Activity.onRestart()', 'create');
      addLog('Activity.onStart()', 'start');
      addLog('Activity.onResume()', 'resume');
      updateDisplay('RESUMED', 'Foreground Process', 'Least (An toàn)');
    }
  });

  // Device Rotation (Configuration Change)
  btnRotate?.addEventListener('click', () => {
    if (currentState !== 'RESUMED') {
      addLog('Cảnh báo: Hãy kích hoạt app ở trạng thái RESUMED trước khi xoay!', 'sys');
      return;
    }
    addLog('--- [Device Rotated (Configuration Change)] ---', 'sys');
    addLog('1. Activity.onPause()', 'pause');
    addLog('2. Activity.onStop()', 'stop');
    addLog('3. Activity.onDestroy() -> Activity INSTANCE DESTROYED!', 'destroy');
    addLog('4. Android OS reloads resources for new configuration', 'sys');
    addLog('5. Activity.onCreate(savedInstanceState: Bundle)', 'create');
    addLog('6. Activity.onStart()', 'start');
    addLog('7. Activity.onResume() -> UI rebuilt with new orientation!', 'resume');
    updateDisplay('RESUMED', 'Foreground Process', 'Least (An toàn)');
  });

  // Exit App (finish())
  btnFinish?.addEventListener('click', () => {
    if (currentState !== 'RESUMED' && currentState !== 'PAUSED') {
      addLog('Cảnh báo: Activity không active để gọi finish()!', 'sys');
      return;
    }
    addLog('--- [Code executes: finish()] ---', 'sys');
    addLog('Activity.onPause()', 'pause');
    addLog('Activity.onStop()', 'stop');
    addLog('Activity.onDestroy() -> Removed from Back Stack', 'destroy');
    updateDisplay('DESTROYED', 'Empty Process', 'Destroyed');
  });

  // OS Low-Memory Kill
  btnKill?.addEventListener('click', () => {
    if (currentState !== 'STOPPED') {
      addLog('Cảnh báo: Hệ điều hành (LMK) chỉ kill tiến trình nền khi STOPPED!', 'sys');
      return;
    }
    addLog('--- [System Low-Memory Killer (LMK) terminates process] ---', 'destroy');
    addLog('Linux process SIGKILL sent! Process memory reclaimed.', 'destroy');
    addLog('NOTE: onDestroy() IS NOT CALLED! Only onSaveInstanceState was saved.', 'sys');
    updateDisplay('KILLED', 'Dead Process', 'Killed by OS');
  });
}

/* --------------------------------------------------
   11. Interactive Intent Builder Widget
   -------------------------------------------------- */
function initIntentBuilder() {
  const intentType = document.getElementById('intentTypeSelect');
  const intentAction = document.getElementById('intentActionSelect');
  const intentUri = document.getElementById('intentUriInput');
  const intentExtraKey = document.getElementById('intentExtraKey');
  const intentExtraVal = document.getElementById('intentExtraVal');
  const outputCode = document.getElementById('intentCodeOutput');
  const outputExplanation = document.getElementById('intentExplanationOutput');

  if (!intentType || !outputCode) return;

  function updateIntentPreview() {
    const type = intentType.value;
    const action = intentAction ? intentAction.value : 'ACTION_VIEW';
    const uri = intentUri ? intentUri.value.trim() : '';
    const key = intentExtraKey ? intentExtraKey.value.trim() : '';
    const val = intentExtraVal ? intentExtraVal.value.trim() : '';

    let code = '';
    let explanation = '';

    if (type === 'explicit') {
      code = `// Khởi chạy Activity cụ thể trong cùng ứng dụng
val intent = Intent(this, SecondActivity::class.java)`;
      if (key && val) {
        code += `\nintent.putExtra("${key}", "${val}")`;
      }
      code += `\nstartActivity(intent)`;
      explanation = `<strong>Explicit Intent (Tường minh):</strong> Chỉ định đích danh lớp <code>SecondActivity::class.java</code>. Hệ điều hành Android sẽ khởi tạo trực tiếp instance của Activity này mà không cần thông qua quá trình lọc (Intent Resolution).`;
    } else {
      code = `// Khởi chạy ứng dụng bên ngoài thông qua Implicit Intent\n`;
      if (action === 'ACTION_SEND') {
        code += `val intent = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "${val || 'Xin chào từ Android App!'}")
}
// Dùng Intent Chooser để đảm bảo người dùng luôn có hộp thoại chọn app
val chooser = Intent.createChooser(intent, "Chia sẻ nội dung qua...")
if (intent.resolveActivity(packageManager) != null) {
    startActivity(chooser)
}`;
        explanation = `<strong>Implicit Intent (Không tường minh) - ACTION_SEND:</strong> Không chỉ định tên ứng dụng cụ thể. Android sẽ quét toàn bộ các ứng dụng đã cài đặt có thẻ <code>&lt;intent-filter&gt;</code> khai báo nhận <code>ACTION_SEND</code> và kiểu MIME <code>text/plain</code> (ví dụ: Zalo, Gmail, Messenger, Messages).`;
      } else if (action === 'ACTION_VIEW') {
        const sampleUri = uri || 'https://hcmus.edu.vn';
        code += `val webpageUri = Uri.parse("${sampleUri}")
val intent = Intent(Intent.ACTION_VIEW, webpageUri)
startActivity(intent)`;
        explanation = `<strong>Implicit Intent - ACTION_VIEW:</strong> Mở dữ liệu theo URI <code>${sampleUri}</code>. Nếu là giao thức <code>http://</code> hoặc <code>https://</code>, Android kích hoạt Trình duyệt web (Chrome). Nếu là <code>content://contacts/people</code>, hệ thống kích hoạt ứng dụng Danh bạ (Contacts).`;
      } else if (action === 'ACTION_DIAL') {
        const samplePhone = uri || 'tel:0901234567';
        code += `val dialUri = Uri.parse("${samplePhone}")
val intent = Intent(Intent.ACTION_DIAL, dialUri)
startActivity(intent)`;
        explanation = `<strong>Implicit Intent - ACTION_DIAL:</strong> Mở bàn phím quay số điện thoại với số <code>${samplePhone}</code> được điền sẵn. Lưu ý: <code>ACTION_DIAL</code> KHÔNG yêu cầu cấp quyền nguy hiểm trong khi <code>ACTION_CALL</code> sẽ thực hiện cuộc gọi ngay và bắt buộc phải có quyền <code>CALL_PHONE</code>.`;
      }
    }

    outputCode.textContent = code;
    if (outputExplanation) outputExplanation.innerHTML = explanation;
  }

  [intentType, intentAction, intentUri, intentExtraKey, intentExtraVal].forEach(el => {
    if (el) el.addEventListener('input', updateIntentPreview);
  });

  updateIntentPreview();
}
