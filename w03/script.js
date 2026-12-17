/* ===================================================================
   MAD Course Interactive Engine - Week 03: script.js
   Manages Theme, Progress, Search, Constraint Playground, SharedPreferences Sandbox, Quizzes & Labs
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
  initConstraintVisualizer();
  initPrefsSandbox();
});

/* --------------------------------------------------
   1. Theme Management (Light / Dark Mode)
   -------------------------------------------------- */
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('mad_w03_theme') || 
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
  localStorage.setItem('mad_w03_theme', theme);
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
      searchResults.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-dim); font-size: 0.9rem;">Nhập từ khóa để tìm kiếm bài học, constraint, layout, font, storage, shared_prefs...</div>`;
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
  const quizScores = JSON.parse(localStorage.getItem('mad_w03_quiz_scores') || '{}');
  quizScores[quizId] = isCorrect;
  localStorage.setItem('mad_w03_quiz_scores', JSON.stringify(quizScores));
  updateOverallProgress();
}

/* --------------------------------------------------
   9. Learning Progress Tracking
   -------------------------------------------------- */
function initProgressTracking() {
  const checkboxes = document.querySelectorAll('.task-checkbox');
  const savedTasks = JSON.parse(localStorage.getItem('mad_w03_completed_tasks') || '[]');

  checkboxes.forEach(cb => {
    const taskId = cb.getAttribute('data-task-id');
    if (taskId && savedTasks.includes(taskId)) {
      cb.checked = true;
    }

    cb.addEventListener('change', () => {
      const currentTasks = JSON.parse(localStorage.getItem('mad_w03_completed_tasks') || '[]');
      if (cb.checked) {
        if (!currentTasks.includes(taskId)) currentTasks.push(taskId);
      } else {
        const idx = currentTasks.indexOf(taskId);
        if (idx !== -1) currentTasks.splice(idx, 1);
      }
      localStorage.setItem('mad_w03_completed_tasks', JSON.stringify(currentTasks));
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
  const quizScores = JSON.parse(localStorage.getItem('mad_w03_quiz_scores') || '{}');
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
   10. Interactive ConstraintLayout Visualizer
   -------------------------------------------------- */
function initConstraintVisualizer() {
  const chkTop = document.getElementById('clChkTop');
  const chkBottom = document.getElementById('clChkBottom');
  const chkStart = document.getElementById('clChkStart');
  const chkEnd = document.getElementById('clChkEnd');
  const hBias = document.getElementById('clHBias');
  const vBias = document.getElementById('clVBias');
  const hBiasVal = document.getElementById('clHBiasVal');
  const vBiasVal = document.getElementById('clVBiasVal');
  const widthMode = document.getElementById('clWidthMode');
  const heightMode = document.getElementById('clHeightMode');
  const targetView = document.getElementById('mockTargetView');
  const xmlOutput = document.getElementById('clXmlOutput');

  if (!targetView || !xmlOutput) return;

  function updateConstraintView() {
    const hasTop = chkTop?.checked;
    const hasBottom = chkBottom?.checked;
    const hasStart = chkStart?.checked;
    const hasEnd = chkEnd?.checked;
    const hB = parseFloat(hBias?.value || 0.5);
    const vB = parseFloat(vBias?.value || 0.5);
    const wM = widthMode?.value || 'wrap_content';
    const hM = heightMode?.value || 'wrap_content';

    if (hBiasVal) hBiasVal.textContent = hB.toFixed(2);
    if (vBiasVal) vBiasVal.textContent = vB.toFixed(2);

    // Calculate dimensions
    let w = 120;
    let h = 50;

    if (wM === 'match_constraint') {
      if (hasStart && hasEnd) {
        w = 260; // fills horizontal bounds
      } else {
        w = 120;
      }
    } else if (wM === 'fixed') {
      w = 160;
    }

    if (hM === 'match_constraint') {
      if (hasTop && hasBottom) {
        h = 240; // fills vertical bounds
      } else {
        h = 50;
      }
    } else if (hM === 'fixed') {
      h = 80;
    }

    targetView.style.width = `${w}px`;
    targetView.style.height = `${h}px`;

    // Calculate position inside canvas (Canvas size: 300 x 280 roughly)
    const parentW = 300;
    const parentH = 280;

    let posX = 0;
    let posY = 0;

    if (!hasStart && !hasEnd && !hasTop && !hasBottom) {
      // Missing constraints -> goes to [0,0] Top-Left corner!
      posX = 0;
      posY = 0;
      targetView.style.background = 'linear-gradient(135deg, #ef4444, #b91c1c)';
      targetView.textContent = '[0,0] Thiếu Constraint!';
    } else {
      targetView.style.background = 'linear-gradient(135deg, #2563eb, #7c3aed)';
      targetView.textContent = 'Button';

      // Horizontal position
      if (hasStart && hasEnd) {
        posX = (parentW - w) * hB;
      } else if (hasStart) {
        posX = 20; // Margin 20dp
      } else if (hasEnd) {
        posX = parentW - w - 20;
      } else {
        posX = 0; // fallback to 0
      }

      // Vertical position
      if (hasTop && hasBottom) {
        posY = (parentH - h) * vB;
      } else if (hasTop) {
        posY = 20;
      } else if (hasBottom) {
        posY = parentH - h - 20;
      } else {
        posY = 0; // fallback to 0
      }
    }

    targetView.style.left = `${Math.max(0, posX)}px`;
    targetView.style.top = `${Math.max(0, posY)}px`;

    // Generate XML Code
    let xml = `<Button
    android:id="@+id/btnAction"
    android:layout_width="${wM === 'match_constraint' ? '0dp' : (wM === 'fixed' ? '160dp' : 'wrap_content')}"
    android:layout_height="${hM === 'match_constraint' ? '0dp' : (hM === 'fixed' ? '80dp' : 'wrap_content')}"
    android:text="Action"`;

    if (hasStart) xml += `\n    app:layout_constraintStart_toStartOf="parent"`;
    if (hasEnd) xml += `\n    app:layout_constraintEnd_toEndOf="parent"`;
    if (hasTop) xml += `\n    app:layout_constraintTop_toTopOf="parent"`;
    if (hasBottom) xml += `\n    app:layout_constraintBottom_toBottomOf="parent"`;

    if (hasStart && hasEnd && hB !== 0.5) {
      xml += `\n    app:layout_constraintHorizontal_bias="${hB.toFixed(2)}"`;
    }
    if (hasTop && hasBottom && vB !== 0.5) {
      xml += `\n    app:layout_constraintVertical_bias="${vB.toFixed(2)}"`;
    }

    xml += ` />`;
    xmlOutput.textContent = xml;
  }

  [chkTop, chkBottom, chkStart, chkEnd, hBias, vBias, widthMode, heightMode].forEach(el => {
    if (el) el.addEventListener('input', updateConstraintView);
  });

  updateConstraintView();
}

/* --------------------------------------------------
   11. Interactive SharedPreferences Sandbox
   -------------------------------------------------- */
function initPrefsSandbox() {
  const keyInput = document.getElementById('prefKeyInput');
  const typeSelect = document.getElementById('prefTypeSelect');
  const valInput = document.getElementById('prefValInput');
  const btnApply = document.getElementById('prefBtnApply');
  const btnCommit = document.getElementById('prefBtnCommit');
  const btnClear = document.getElementById('prefBtnClear');
  const xmlDisplay = document.getElementById('prefXmlDisplay');
  const logDisplay = document.getElementById('prefLogDisplay');

  if (!xmlDisplay) return;

  // In-memory preference map
  let prefMap = {
    "stdName": { type: "string", val: "Dung Nguyen" },
    "stdAge": { type: "int", val: 21 },
    "isDarkMode": { type: "boolean", val: true },
    "score": { type: "float", val: 9.75 }
  };

  function renderPrefs(msg, mode) {
    let xml = `<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n<map>\n`;
    for (const [k, obj] of Object.entries(prefMap)) {
      if (obj.type === 'string') {
        xml += `    <string name="${escapeHtml(k)}">${escapeHtml(String(obj.val))}</string>\n`;
      } else if (obj.type === 'int') {
        xml += `    <int name="${escapeHtml(k)}" value="${obj.val}" />\n`;
      } else if (obj.type === 'boolean') {
        xml += `    <boolean name="${escapeHtml(k)}" value="${obj.val}" />\n`;
      } else if (obj.type === 'float') {
        xml += `    <float name="${escapeHtml(k)}" value="${obj.val}" />\n`;
      }
    }
    xml += `</map>`;
    xmlDisplay.textContent = xml;

    if (logDisplay && msg) {
      const time = new Date().toLocaleTimeString('vi-VN', { hour12: false });
      const entry = document.createElement('div');
      entry.style.padding = '0.2rem 0';
      entry.style.color = mode === 'apply' ? '#34d399' : (mode === 'commit' ? '#60a5fa' : '#f87171');
      entry.textContent = `[${time}] ${msg}`;
      logDisplay.appendChild(entry);
      logDisplay.scrollTop = logDisplay.scrollHeight;
    }
  }

  btnApply?.addEventListener('click', () => {
    const k = keyInput?.value.trim();
    const t = typeSelect?.value || 'string';
    let v = valInput?.value.trim();

    if (!k) { alert('Vui lòng nhập Key!'); return; }
    if (t === 'int') v = parseInt(v, 10) || 0;
    else if (t === 'boolean') v = (v.toLowerCase() === 'true' || v === '1');
    else if (t === 'float') v = parseFloat(v) || 0.0;

    prefMap[k] = { type: t, val: v };
    renderPrefs(`editor.put...("${k}", ${v}).apply() -> Ghi bất đồng bộ xuống disk trong nền (Khuyên dùng)!`, 'apply');
  });

  btnCommit?.addEventListener('click', () => {
    const k = keyInput?.value.trim();
    const t = typeSelect?.value || 'string';
    let v = valInput?.value.trim();

    if (!k) { alert('Vui lòng nhập Key!'); return; }
    if (t === 'int') v = parseInt(v, 10) || 0;
    else if (t === 'boolean') v = (v.toLowerCase() === 'true' || v === '1');
    else if (t === 'float') v = parseFloat(v) || 0.0;

    prefMap[k] = { type: t, val: v };
    renderPrefs(`editor.put...("${k}", ${v}).commit() -> Ghi đồng bộ tức thì, CHẶN UI Thread cho đến khi xong!`, 'commit');
  });

  btnClear?.addEventListener('click', () => {
    prefMap = {};
    renderPrefs('editor.clear().apply() -> Đã xóa toàn bộ khóa trong SharedPreferences!', 'clear');
  });

  renderPrefs('Khởi tạo file SharedPreferences: /data/data/com.example.app/shared_prefs/MYPREFS.xml', 'apply');
}
