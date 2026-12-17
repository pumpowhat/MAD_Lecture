# -*- coding: utf-8 -*-
import sys

html_parts = []

def p(text):
    html_parts.append(text)

p('''<!DOCTYPE html>
<html lang="vi" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Giáo Trình Tự Học Chuyên Sâu: Kiến Trúc Ứng Dụng Android, Vòng Đời, MVC/MVVM, Intent & Fragment</title>
  
  <!-- CSS Stylesheet -->
  <link rel="stylesheet" href="style.css">
  
  <!-- KaTeX for Mathematics & Formulas -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  
  <!-- Prism.js for Syntax Highlighting -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css">
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-kotlin.min.js"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-markup.min.js"></script>
  
  <!-- Mermaid.js for Diagrams & Flowcharts -->
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>
    document.addEventListener("DOMContentLoaded", function() {
      mermaid.initialize({
        startOnLoad: true,
        theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'neutral',
        flowchart: { curve: 'basis', useMaxWidth: true }
      });
    });
  </script>
</head>
<body>

  <!-- Top Sticky Navigation Bar -->
  <header class="navbar">
    <div class="nav-left">
      <button class="menu-toggle-btn" id="menuToggleBtn" aria-label="Mở Menu">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M4 6h16M4 12h16M4 18h16"/>
        </svg>
      </button>
      <a href="#course-overview" class="brand">
        <div class="brand-icon">AD</div>
        <div class="brand-text">
          <span class="brand-title">Android Architecture & UI</span>
          <span class="brand-subtitle">FIT-HCMUS • Tuần 02 (A03, A04, A05a, A05b)</span>
        </div>
      </a>
    </div>

    <div class="nav-center">
      <div class="search-box" id="searchTrigger">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <input type="text" placeholder="Tìm kiếm bài học, lifecycle, intent, fragment... (Ctrl+K)" readonly>
        <span class="search-kbd">Ctrl+K</span>
      </div>
    </div>

    <div class="nav-right">
      <div class="progress-pill">
        <span id="progressPillText">0% Hoàn thành</span>
        <div class="progress-pill-bar">
          <div class="progress-pill-fill" id="progressPillFill"></div>
        </div>
      </div>
      <button class="theme-toggle-btn" id="themeToggleBtn" aria-label="Chuyển chế độ giao diện" title="Chuyển giao diện (T)">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
      </button>
    </div>
  </header>

  <!-- Reading Progress Bar at very top -->
  <div class="reading-progress-track">
    <div class="reading-progress-bar" id="readingProgressBar"></div>
  </div>

  <div class="app-container">
    <!-- Sidebar Navigation -->
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <span class="sidebar-course-badge">Giáo trình Tự Học</span>
        <h2 class="sidebar-course-title">Phát Triển Ứng Dụng Di Động (MAD)</h2>
      </div>

      <nav class="sidebar-nav">
        <!-- Overview -->
        <div class="nav-section">
          <span class="nav-section-title">Tổng quan</span>
          <ul class="nav-item-list">
            <li>
              <a href="#course-overview" class="nav-item-link active">
                <span class="nav-item-text">
                  <svg class="nav-item-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 22V12h6v10"/></svg>
                  Giới thiệu Khóa học
                </span>
              </a>
            </li>
          </ul>
        </div>

        <!-- Chapter 1 -->
        <div class="nav-section">
          <span class="nav-section-title">01. Nền Tảng & Thành Phần Cốt Lõi</span>
          <ul class="nav-item-list">
            <li><a href="#lesson-1-1" class="nav-item-link"><span class="nav-item-text">1.1 Kiến trúc Stack & Build Pipeline</span></a></li>
            <li><a href="#lesson-1-2" class="nav-item-link"><span class="nav-item-text">1.2 Sandbox Linux & Tiến trình</span></a></li>
            <li><a href="#lesson-1-3" class="nav-item-link"><span class="nav-item-text">1.3 4 Thành phần Cốt lõi (Anatomy)</span></a></li>
            <li><a href="#lab-01" class="nav-item-link"><span class="nav-item-text">Lab 01: Currency Converter</span><span class="nav-badge lab">Lab 1</span></a></li>
            <li><a href="#quiz-01" class="nav-item-link"><span class="nav-item-text">Quiz 01: Fundamentals Check</span><span class="nav-badge quiz">Quiz</span></a></li>
          </ul>
        </div>

        <!-- Chapter 2 -->
        <div class="nav-section">
          <span class="nav-section-title">02. Vòng Đời & Task Stack</span>
          <ul class="nav-item-list">
            <li><a href="#lesson-2-1" class="nav-item-link"><span class="nav-item-text">2.1 Cơ chế LMK & Độ ưu tiên</span></a></li>
            <li><a href="#lesson-2-2" class="nav-item-link"><span class="nav-item-text">2.2 7 Callbacks Vòng đời Activity</span></a></li>
            <li><a href="#lesson-2-3" class="nav-item-link"><span class="nav-item-text">2.3 Task & Activity Back Stack</span></a></li>
            <li><a href="#lesson-2-4" class="nav-item-link"><span class="nav-item-text">2.4 Thay đổi Cấu hình & Xoay màn hình</span></a></li>
            <li><a href="#simulator-section" class="nav-item-link"><span class="nav-item-text">Trình Mô phỏng Vòng đời</span><span class="nav-badge" style="background:var(--accent-light);color:var(--accent-primary)">Tool</span></a></li>
            <li><a href="#lab-02" class="nav-item-link"><span class="nav-item-text">Lab 02: Transitioning States</span><span class="nav-badge lab">Lab 2</span></a></li>
            <li><a href="#quiz-02" class="nav-item-link"><span class="nav-item-text">Quiz 02: Lifecycle Check</span><span class="nav-badge quiz">Quiz</span></a></li>
          </ul>
        </div>

        <!-- Chapter 3 -->
        <div class="nav-section">
          <span class="nav-section-title">03. Tài Nguyên & Đa Ngôn Ngữ</span>
          <ul class="nav-item-list">
            <li><a href="#lesson-3-1" class="nav-item-link"><span class="nav-item-text">3.1 Cấu trúc Resource & Qualifiers</span></a></li>
            <li><a href="#lesson-3-2" class="nav-item-link"><span class="nav-item-text">3.2 Localization & Translations Editor</span></a></li>
            <li><a href="#lesson-3-3" class="nav-item-link"><span class="nav-item-text">3.3 Đổi Ngôn ngữ & Ảnh Runtime</span></a></li>
            <li><a href="#lab-03" class="nav-item-link"><span class="nav-item-text">Lab 03: Localization App</span><span class="nav-badge lab">Lab 3</span></a></li>
            <li><a href="#quiz-03" class="nav-item-link"><span class="nav-item-text">Quiz 03: Localization Check</span><span class="nav-badge quiz">Quiz</span></a></li>
          </ul>
        </div>

        <!-- Chapter 4 -->
        <div class="nav-section">
          <span class="nav-section-title">04. Kiến Trúc UI: MVC, MVVM & Compose</span>
          <ul class="nav-item-list">
            <li><a href="#lesson-4-1" class="nav-item-link"><span class="nav-item-text">4.1 Mô hình MVC trong Android</span></a></li>
            <li><a href="#lesson-4-2" class="nav-item-link"><span class="nav-item-text">4.2 Mô hình MVVM & StateFlow</span></a></li>
            <li><a href="#lesson-4-3" class="nav-item-link"><span class="nav-item-text">4.3 Jetpack Compose & State Hoisting</span></a></li>
            <li><a href="#lesson-4-4" class="nav-item-link"><span class="nav-item-text">4.4 Bảng So Sánh Kiến Trúc Toàn Diện</span></a></li>
            <li><a href="#lab-04" class="nav-item-link"><span class="nav-item-text">Lab 04: Refactor MVC -> MVVM</span><span class="nav-badge lab">Lab 4</span></a></li>
            <li><a href="#quiz-04" class="nav-item-link"><span class="nav-item-text">Quiz 04: Architecture Check</span><span class="nav-badge quiz">Quiz</span></a></li>
          </ul>
        </div>

        <!-- Chapter 5 -->
        <div class="nav-section">
          <span class="nav-section-title">05. Giao Tiếp & Điều Hướng: Intent</span>
          <ul class="nav-item-list">
            <li><a href="#lesson-5-1" class="nav-item-link"><span class="nav-item-text">5.1 Bản chất Intent: Explicit vs Implicit</span></a></li>
            <li><a href="#lesson-5-2" class="nav-item-link"><span class="nav-item-text">5.2 Cấu trúc Thông điệp Intent</span></a></li>
            <li><a href="#lesson-5-3" class="nav-item-link"><span class="nav-item-text">5.3 Intent Filter & Cơ chế Phân giải</span></a></li>
            <li><a href="#lesson-5-4" class="nav-item-link"><span class="nav-item-text">5.4 Trả Dữ liệu về: onActivityResult</span></a></li>
            <li><a href="#lesson-5-5" class="nav-item-link"><span class="nav-item-text">5.5 Built-in Intent & ShareCompat</span></a></li>
            <li><a href="#intent-builder-section" class="nav-item-link"><span class="nav-item-text">Công cụ Intent Builder</span><span class="nav-badge" style="background:var(--accent-light);color:var(--accent-primary)">Tool</span></a></li>
            <li><a href="#lab-05" class="nav-item-link"><span class="nav-item-text">Lab 05: Intent Navigation & Result</span><span class="nav-badge lab">Lab 5</span></a></li>
            <li><a href="#quiz-05" class="nav-item-link"><span class="nav-item-text">Quiz 05: Intent Check</span><span class="nav-badge quiz">Quiz</span></a></li>
          </ul>
        </div>

        <!-- Chapter 6 -->
        <div class="nav-section">
          <span class="nav-section-title">06. Fragment: Giao Diện Module Hóa</span>
          <ul class="nav-item-list">
            <li><a href="#lesson-6-1" class="nav-item-link"><span class="nav-item-text">6.1 Khái niệm & Mục đích Fragment</span></a></li>
            <li><a href="#lesson-6-2" class="nav-item-link"><span class="nav-item-text">6.2 Vòng Đời Fragment vs Activity</span></a></li>
            <li><a href="#lesson-6-3" class="nav-item-link"><span class="nav-item-text">6.3 Fragment Tĩnh (XML) vs Động</span></a></li>
            <li><a href="#lesson-6-4" class="nav-item-link"><span class="nav-item-text">6.4 Giao tiếp: Callback Interface</span></a></li>
            <li><a href="#lab-06" class="nav-item-link"><span class="nav-item-text">Lab 06: Master-Detail Fragment</span><span class="nav-badge lab">Lab 6</span></a></li>
            <li><a href="#quiz-06" class="nav-item-link"><span class="nav-item-text">Quiz 06: Fragment Check</span><span class="nav-badge quiz">Quiz</span></a></li>
          </ul>
        </div>

        <!-- Chapter 7 & 8 -->
        <div class="nav-section">
          <span class="nav-section-title">07 & 08. Ôn Tập & Đánh Giá</span>
          <ul class="nav-item-list">
            <li><a href="#cheatsheet-section" class="nav-item-link"><span class="nav-item-text">Cheat Sheet Tổng Hợp</span></a></li>
            <li><a href="#concept-map-section" class="nav-item-link"><span class="nav-item-text">Bản Đồ Khái Niệm Toàn Khóa</span></a></li>
            <li><a href="#exam-prep-section" class="nav-item-link"><span class="nav-item-text">15 Câu Hỏi Thi & Phỏng Vấn</span></a></li>
            <li><a href="#final-quiz-section" class="nav-item-link"><span class="nav-item-text">Bài Kiểm Tra Tổng Hợp</span><span class="nav-badge quiz">Final</span></a></li>
            <li><a href="#final-challenge-section" class="nav-item-link"><span class="nav-item-text">Capstone Project Challenge</span><span class="nav-badge lab">Boss</span></a></li>
          </ul>
        </div>
      </nav>
    </aside>

    <!-- Main Content Stream -->
    <main class="main-content">
      <div class="content-wrapper">

        <!-- ==========================================
             COURSE HERO / DASHBOARD
             ========================================== -->
        <section id="course-overview" class="course-hero">
          <div class="hero-meta-bar">
            <span class="badge badge-primary">CS422 • Mobile App Development</span>
            <span class="badge badge-purple">Khoa CNTT - ĐH Khoa học Tự nhiên TP.HCM</span>
            <span class="badge badge-success">Giảng viên: Nguyễn Lê Hoàng Dũng</span>
            <span class="badge badge-warning">Tuần 02 • Core Architecture</span>
          </div>

          <h1 class="hero-title">Khóa Học Tự Học Chuyên Sâu: Nền Tảng Android, Vòng Đời, Kiến Trúc MVC/MVVM, Intent & Fragment</h1>
          <p class="hero-desc">
            Chuyển hóa toàn diện kiến thức từ 4 bộ bài giảng (A03, A04, A05a, A05b) cùng 2 dự án mã nguồn thực tế thành một lộ trình tự học trực quan. Khám phá sâu cơ chế Linux Sandbox, máy ảo ART thế hệ mới, cỗ máy trạng thái Lifecycle 7 pha, điều phối Intent liên ứng dụng, kiến trúc phân tầng MVC/MVVM với StateFlow, và xây dựng giao diện đa màn hình thích ứng linh hoạt bằng Fragment.
          </p>

          <div class="course-stats-grid">
            <div class="stat-card">
              <span class="stat-number">6</span>
              <span class="stat-label">Chương Học Chuyên Sâu</span>
            </div>
            <div class="stat-card">
              <span class="stat-number">23</span>
              <span class="stat-label">Bài Giảng Lý Thuyết & Code</span>
            </div>
            <div class="stat-card">
              <span class="stat-number">6</span>
              <span class="stat-label">Bài Lab Thực Hành Từng Bước</span>
            </div>
            <div class="stat-card">
              <span class="stat-number">8</span>
              <span class="stat-label">Bộ Câu Hỏi Quiz Tương Tác</span>
            </div>
            <div class="stat-card">
              <span class="stat-number">2</span>
              <span class="stat-label">Công Cụ Trực Quan Hóa Tương Tác</span>
            </div>
          </div>

          <!-- Visual Learning Roadmap -->
          <div class="roadmap-container">
            <h3 class="roadmap-title">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/></svg>
              Lộ Trình Học Tập Tự Nhiên (Pedagogical Flow)
            </h3>
            <div class="roadmap-flow">
              <div class="roadmap-step">
                <span class="roadmap-step-num">Chương 1</span>
                <span>Nền tảng & 4 Trụ Cột Thành Phần</span>
              </div>
              <div class="roadmap-step">
                <span class="roadmap-step-num">Chương 2</span>
                <span>Vòng Đời & Quản Lý Bộ Nhớ OS</span>
              </div>
              <div class="roadmap-step">
                <span class="roadmap-step-num">Chương 3</span>
                <span>Tài Nguyên & Đa Bản Địa Hóa</span>
              </div>
              <div class="roadmap-step">
                <span class="roadmap-step-num">Chương 4</span>
                <span>Kiến Trúc UI: MVC -> MVVM -> Compose</span>
              </div>
              <div class="roadmap-step">
                <span class="roadmap-step-num">Chương 5</span>
                <span>Điều Hướng & Giao Tiếp Intent</span>
              </div>
              <div class="roadmap-step">
                <span class="roadmap-step-num">Chương 6</span>
                <span>Module Hóa UI Với Fragment</span>
              </div>
            </div>
          </div>
        </section>
''')

print("Course header written.")
