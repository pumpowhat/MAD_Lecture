/* ===================================================================
   MAD Course Interactive Engine - Week 04-a: script.js
   List-Based Widgets, Adapters, HorizontalScrollView & Storage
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
  initListViewSimulator();
  initHScrollSimulator();
  initStudentDbSandbox();
});

/* --------------------------------------------------
   1. Theme Management (Light / Dark Mode)
   -------------------------------------------------- */
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('mad_w04a_theme') || 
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
    if ((e.key === 't' || e.key === 'T') && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    }
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('mad_w04a_theme', theme);
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === 'dark' 
      ? `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>` 
      : `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`;
    themeToggleBtn.setAttribute('title', theme === 'dark' ? 'Chuyển sang Giao diện Sáng (T)' : 'Chuyển sang Giao diện Tối (T)');
  }
}

/* --------------------------------------------------
   2. Reading Progress Bar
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
   3. Sidebar Navigation & Active Spy
   -------------------------------------------------- */
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const menuBtn = document.getElementById('menuToggleBtn');
  const navLinks = document.querySelectorAll('.nav-item-link');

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

  const sections = Array.from(document.querySelectorAll('section[id], article[id], div[id].lab-card, div[id].simulator-card'));
  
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

  const searchableElements = document.querySelectorAll('.lesson-card, .lab-card, .quiz-card, .cheatsheet-card, .chapter-header, .simulator-card');
  const searchIndex = [];

  searchableElements.forEach(el => {
    const titleEl = el.querySelector('.lesson-title, .lab-title, .quiz-question, .cheatsheet-title, .chapter-title, .simulator-title');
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
      searchResults.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-dim); font-size: 0.9rem;">Nhập từ khóa để tìm kiếm bài học, ListView, Adapter, HorizontalScrollView, File IO, Homework...</div>`;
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
  return String(text).replace(/[&<>"']/g, m => map[m]);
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
        btn.innerHTML = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg> Xem Giải Pháp Chi Tiết & Phân Tích Mã Nguồn`;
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
        if (submitBtn.disabled && feedback.style.display === 'block') return;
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

        recordQuizResult(card.id, isCorrect);
      });
    }
  });
}

function recordQuizResult(quizId, isCorrect) {
  if (!quizId) return;
  const quizScores = JSON.parse(localStorage.getItem('mad_w04a_quiz_scores') || '{}');
  quizScores[quizId] = isCorrect;
  localStorage.setItem('mad_w04a_quiz_scores', JSON.stringify(quizScores));
  updateOverallProgress();
}

/* --------------------------------------------------
   9. Learning Progress Tracking
   -------------------------------------------------- */
function initProgressTracking() {
  const checkboxes = document.querySelectorAll('.task-checkbox');
  const savedTasks = JSON.parse(localStorage.getItem('mad_w04a_completed_tasks') || '[]');

  checkboxes.forEach(cb => {
    const taskId = cb.getAttribute('data-task-id');
    if (taskId && savedTasks.includes(taskId)) {
      cb.checked = true;
    }

    cb.addEventListener('change', () => {
      const currentTasks = JSON.parse(localStorage.getItem('mad_w04a_completed_tasks') || '[]');
      if (cb.checked) {
        if (!currentTasks.includes(taskId)) currentTasks.push(taskId);
      } else {
        const idx = currentTasks.indexOf(taskId);
        if (idx !== -1) currentTasks.splice(idx, 1);
      }
      localStorage.setItem('mad_w04a_completed_tasks', JSON.stringify(currentTasks));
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
  const quizScores = JSON.parse(localStorage.getItem('mad_w04a_quiz_scores') || '{}');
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
   10. Interactive Simulator 1: Adapter & ListView Playground
   -------------------------------------------------- */
function initListViewSimulator() {
  const modeSelect = document.getElementById('lvSimMode');
  const addInput = document.getElementById('lvSimAddInput');
  const btnAdd = document.getElementById('lvSimBtnAdd');
  const btnReset = document.getElementById('lvSimBtnReset');
  const listContainer = document.getElementById('lvSimContainer');
  const selectedDisplay = document.getElementById('lvSimSelected');
  const statCount = document.getElementById('lvSimStatCount');
  const statRecycled = document.getElementById('lvSimStatRecycled');
  const statInflated = document.getElementById('lvSimStatInflated');

  if (!listContainer) return;

  // Initial Pokemon data (matching Slide Demo 8.2)
  const initialData = [
    { title: "Charmander", sub: "Có thể tiến hóa thành Charmeleon", icon: "🔥" },
    { title: "Togepi", sub: "Có thể tiến hóa thành Togetic/Lugia", icon: "🥚" },
    { title: "Squirtle", sub: "Có thể tiến hóa thành Wartortle", icon: "💧" },
    { title: "Bulbasaur", sub: "Có thể tiến hóa thành Venusaur", icon: "🌱" },
    { title: "Pikachu", sub: "Có thể tiến hóa thành Raichu", icon: "⚡" },
    { title: "Jigglypuff", sub: "Có thể ru ngủ đối thủ bằng lời hát", icon: "🎤" },
    { title: "Gengar", sub: "Bóng ma hệ Ghost tiến hóa từ Haunter", icon: "👻" },
    { title: "Snorlax", sub: "Ngủ chặn đường đi của người chơi", icon: "💤" }
  ];

  let items = [...initialData];
  let recycledCount = 0;
  let inflatedCount = 8;

  function renderList() {
    listContainer.innerHTML = '';
    const isCustom = modeSelect?.value === 'custom';

    items.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'sim-phone-item';
      
      if (isCustom) {
        row.innerHTML = `
          <div class="sim-item-icon">${item.icon}</div>
          <div class="sim-item-info">
            <div class="sim-item-title">${escapeHtml(item.title)}</div>
            <div class="sim-item-sub">${escapeHtml(item.sub)}</div>
          </div>
        `;
      } else {
        row.innerHTML = `
          <div style="font-size: 0.95rem; color: var(--text-main);">
            ${escapeHtml(item.title)}
          </div>
        `;
      }

      row.addEventListener('click', () => {
        if (selectedDisplay) {
          selectedDisplay.innerHTML = `<strong>Position:</strong> ${idx} <br> <strong>Data:</strong> ${escapeHtml(item.title)} (${escapeHtml(item.sub)})`;
        }
      });

      listContainer.appendChild(row);
    });

    if (statCount) statCount.textContent = items.length;
    if (statInflated) statInflated.textContent = Math.min(items.length, 6);
    if (statRecycled) statRecycled.textContent = Math.max(0, items.length - 6);
  }

  modeSelect?.addEventListener('change', renderList);

  btnAdd?.addEventListener('click', () => {
    const val = addInput?.value.trim();
    if (!val) {
      alert('Vui lòng nhập tên item cần thêm!');
      return;
    }
    items.push({
      title: val,
      sub: `Mô tả tự động cho ${val}`,
      icon: "✨"
    });
    if (addInput) addInput.value = '';
    renderList();
  });

  btnReset?.addEventListener('click', () => {
    items = [...initialData];
    if (selectedDisplay) selectedDisplay.textContent = 'Chưa có mục nào được chọn.';
    renderList();
  });

  renderList();
}

/* --------------------------------------------------
   11. Interactive Simulator 2: HorizontalScrollView Playground
   -------------------------------------------------- */
function initHScrollSimulator() {
  const viewport = document.getElementById('hscrollSimViewport');
  const targetText = document.getElementById('hscrollSimTargetText');
  const codeDisplay = document.getElementById('hscrollSimCodeDisplay');
  const btnAddColor = document.getElementById('hscrollSimAddColor');

  if (!viewport || !targetText) return;

  const defaultColors = [
    { name: "RED", hex: "#EF4444" },
    { name: "BLUE", hex: "#3B82F6" },
    { name: "GREEN", hex: "#10B981" },
    { name: "AMBER", hex: "#F59E0B" },
    { name: "PURPLE", hex: "#8B5CF6" },
    { name: "CYAN", hex: "#06B6D4" },
    { name: "PINK", hex: "#EC4899" },
    { name: "DARK", hex: "#1E293B" }
  ];

  let activeColors = [...defaultColors];

  function renderColorPalette() {
    viewport.innerHTML = '';
    activeColors.forEach((color, idx) => {
      const circle = document.createElement('div');
      circle.className = 'sim-color-circle';
      circle.style.backgroundColor = color.hex;
      circle.textContent = color.name;
      circle.title = `Click để đổi màu TextView thành ${color.name}`;

      circle.addEventListener('click', () => {
        targetText.style.color = color.hex;
        targetText.textContent = `Hello World (${color.name})!`;
      });

      viewport.appendChild(circle);
    });

    updateGeneratedConstraintCode();
  }

  function updateGeneratedConstraintCode() {
    if (!codeDisplay) return;
    const n = activeColors.length;
    let kotlin = `// Mã nguồn Kotlin tạo ràng buộc bằng ConstraintSet cho ${n} nút màu:
val constraintSet = ConstraintSet()
constraintSet.clone(contentsLayout)

// Nút đầu tiên neo vào Start của Parent
constraintSet.connect(colorViews[0].id, ConstraintSet.START, ConstraintSet.PARENT_ID, ConstraintSet.START, 10)

// Các nút ở giữa neo xích End-to-Start liên tiếp và căn giữa dọc
for (i in 0..${Math.max(0, n - 2)}) {
    constraintSet.centerVertically(colorViews[i].id, ConstraintSet.PARENT_ID)
    constraintSet.connect(colorViews[i].id, ConstraintSet.END, colorViews[i + 1].id, ConstraintSet.START, 10)
}

// Nút cuối cùng neo vào End của Parent
constraintSet.centerVertically(colorViews[${n - 1}].id, ConstraintSet.PARENT_ID)
constraintSet.connect(colorViews[${n - 1}].id, ConstraintSet.END, ConstraintSet.PARENT_ID, ConstraintSet.END, 10)
constraintSet.applyTo(contentsLayout)`;

    codeDisplay.textContent = kotlin;
  }

  btnAddColor?.addEventListener('click', () => {
    const randomHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
    activeColors.push({
      name: `C-${activeColors.length + 1}`,
      hex: randomHex
    });
    renderColorPalette();
  });

  renderColorPalette();
}

/* --------------------------------------------------
   12. Interactive Simulator 3: Student Management Database Sandbox
   -------------------------------------------------- */
function initStudentDbSandbox() {
  const nameInput = document.getElementById('stdNameInput');
  const dobInput = document.getElementById('stdDobInput');
  const classInput = document.getElementById('stdClassInput');
  const genderSelect = document.getElementById('stdGenderSelect');
  const btnAdd = document.getElementById('stdBtnAdd');
  const btnClear = document.getElementById('stdBtnClear');
  const tableBody = document.getElementById('stdTableBody');
  const fileDisplay = document.getElementById('stdFileDisplay');
  const logDisplay = document.getElementById('stdLogDisplay');

  if (!tableBody || !fileDisplay) return;

  let students = [
    { id: "SV001", name: "Nguyễn Văn An", dob: "15/08/2003", className: "21KTPM1", gender: "Nam" },
    { id: "SV002", name: "Trần Thị Mai", dob: "22/11/2003", className: "21KTPM2", gender: "Nữ" },
    { id: "SV003", name: "Lê Hoàng Phúc", dob: "05/03/2002", className: "20KHMT1", gender: "Nam" }
  ];

  function renderStudentData(logMsg) {
    tableBody.innerHTML = '';
    let rawFileText = '';

    students.forEach((s, idx) => {
      // 1. Render Table Row
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${s.id}</strong></td>
        <td>${escapeHtml(s.name)}</td>
        <td>${escapeHtml(s.dob)}</td>
        <td><span class="badge-lab">${escapeHtml(s.className)}</span></td>
        <td>${escapeHtml(s.gender)}</td>
        <td>
          <button class="btn btn-secondary" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick="window.editStudent(${idx})">Sửa</button>
          <button class="btn btn-danger" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick="window.deleteStudent(${idx})">Xóa</button>
        </td>
      `;
      tableBody.appendChild(tr);

      // 2. Append to Delimited Text File format: ID|Name|DOB|Class|Gender\n
      rawFileText += `${s.id}|${s.name}|${s.dob}|${s.className}|${s.gender}\n`;
    });

    fileDisplay.textContent = rawFileText || '// [Tệp tin trống /data/data/com.example.studentapp/files/students.txt]';

    if (logDisplay && logMsg) {
      const time = new Date().toLocaleTimeString('vi-VN', { hour12: false });
      const entry = document.createElement('div');
      entry.style.padding = '0.2rem 0';
      entry.style.color = '#34d399';
      entry.textContent = `[${time}] ${logMsg}`;
      logDisplay.appendChild(entry);
      logDisplay.scrollTop = logDisplay.scrollHeight;
    }
  }

  window.deleteStudent = function(idx) {
    if (idx >= 0 && idx < students.length) {
      const removed = students.splice(idx, 1)[0];
      renderStudentData(`openFileOutput("students.txt", MODE_PRIVATE) -> Đã xóa sinh viên [${removed.id}] và ghi lại tệp tin!`);
    }
  };

  window.editStudent = function(idx) {
    if (idx >= 0 && idx < students.length) {
      const s = students[idx];
      const newName = prompt("Nhập họ tên mới cho sinh viên:", s.name);
      if (newName !== null && newName.trim() !== '') {
        s.name = newName.trim();
        renderStudentData(`openFileOutput("students.txt", MODE_PRIVATE) -> Cập nhật thông tin [${s.id}] thành công!`);
      }
    }
  };

  btnAdd?.addEventListener('click', () => {
    const name = nameInput?.value.trim();
    const dob = dobInput?.value.trim();
    const className = classInput?.value.trim();
    const gender = genderSelect?.value || 'Nam';

    if (!name || !dob || !className) {
      alert('Vui lòng nhập đầy đủ thông tin sinh viên!');
      return;
    }

    const nextIdNum = students.length + 1;
    const newId = `SV${String(nextIdNum).padStart(3, '0')}`;

    students.push({
      id: newId,
      name,
      dob,
      className,
      gender
    });

    if (nameInput) nameInput.value = '';
    renderStudentData(`openFileOutput("students.txt", MODE_APPEND) -> Đã thêm mới [${newId} - ${name}] và nối tệp tin!`);
  });

  btnClear?.addEventListener('click', () => {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách sinh viên khỏi tệp tin?')) {
      students = [];
      renderStudentData(`context.deleteFile("students.txt") -> Đã xóa tệp tin lưu trữ!`);
    }
  });

  renderStudentData('Khởi tạo nạp dữ liệu từ tệp: /data/data/com.example.studentapp/files/students.txt');
}
