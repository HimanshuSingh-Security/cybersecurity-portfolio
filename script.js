// Himanshu Singh — Cybersecurity Portfolio
// Navbar state, mobile menu, active link, reveal-on-scroll, AI search with offline fallback.

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');

  // ---------- Navbar scroll state ----------
  const onScroll = () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile menu ----------
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const closeMenu = () => {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    if (navbar) navbar.classList.remove('menu-open');
  };
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (navbar) navbar.classList.toggle('menu-open', open);
    });
    navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  // ---------- Active nav link ----------
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-cta)'));
  const setActiveLink = () => {
    const pos = window.scrollY + 150;
    let currentId = sections.length ? sections[0].id : '';
    for (const s of sections) if (s.offsetTop <= pos) currentId = s.id;
    navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + currentId));
  };
  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  // ---------- Reveal on scroll ----------
  const revealEls = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  // ---------- AI Search ----------
  const aiForm = document.getElementById('aiForm');
  const aiInput = document.getElementById('searchInput');
  const aiBtn = document.getElementById('searchBtn');
  const aiResult = document.getElementById('searchResult');

  const KB = [
    {
      keys: ['skill', 'tech', 'expertise', 'stack', 'good at', 'strength', 'speciali'],
      answer: 'Core areas:\n\n☁️ Cloud Security — AWS, Azure, Wiz CNAPP, CIEM, multi-account cloud security\n🤖 AI/GenAI Security — LLM threat assessment, guardrails, Lakera AI, Wiz AI Security\n🔐 Identity & Access — Microsoft 365, RBAC, Just-in-time access, MFA\n🛡️ Security Operations — Google Chronicle SIEM & SOAR, Wazuh HIDS\n📋 Governance & Compliance — ISO 27001, SOC 2 Type II, GRC, TPRM\n🔍 Offensive Security — penetration testing, API security testing'
    },
    {
      keys: ['project', 'work', 'built', 'portfolio', 'dashboard', 'siem', 'poster', 'case'],
      answer: 'Featured projects:\n\n1) AI Security Assessment Dashboard — Streamlit dashboard assessing GenAI workloads for prompt injection, data leakage & permission risks across ChatGPT, Claude, Gemini and Cursor (Python, Streamlit, Wiz API, Lakera AI).\n\n2) Cloud Security Poster — defense-in-depth architecture visual across multi-cloud environments (70% faster provisioning, 45% fewer findings).\n\n3) Chronicle SIEM Analytics — real-time threat detection dashboard combining Google Chronicle with Wazuh HIDS and Grafana.'
    },
    {
      keys: ['cert', 'certification', 'certified', 'comptia', 'azure', 'aws', 'security+', 'az-500'],
      answer: 'Certifications:\n\n• CompTIA Security+ (Foundational)\n• Azure Security Engineer (AZ-500)\n• IT Security Specialist (Foundational)\n• AWS Security Specialty (Professional)'
    },
    {
      keys: ['experience', 'year', 'career', 'background', 'company', 'impact', 'achievement', 'award', 'recognition'],
      answer: '4.5+ years in security architecture & engineering — 5–6 security POCs delivered, 2–3 tools productionized, 45% reduction in security findings and 70% faster provisioning.\n\n🏆 Pat on the Back 2026 (Tredence) · Spot Award 2025 · Pinnacle Performer 2023 · Best Find 2022 (Cloud Destinations)'
    },
    {
      keys: ['contact', 'email', 'phone', 'call', 'reach', 'linkedin', 'hire', 'touch'],
      answer: '📧 singhhiman201122@gmail.com\n📱 +91 8526261592\n🔗 linkedin.com/in/HimanshuSingh'
    },
    {
      keys: ['education', 'college', 'university', 'degree', 'study', 'btech', 'b.tech'],
      answer: '🎓 B.Tech CSE — Cyber Security & Networking\nVeltech University, Chennai · 2018 – 2022'
    }
  ];

  const localAnswer = (query) => {
    const q = query.toLowerCase();
    let best = null;
    let bestScore = 0;
    for (const item of KB) {
      let score = 0;
      for (const k of item.keys) if (q.includes(k)) score++;
      if (score > bestScore) { bestScore = score; best = item; }
    }
    if (best) return best.answer;
    return 'I am a lightweight offline assistant for this portfolio — ask me about skills, projects, certifications, experience, education, or contact details.\n\nFor anything else, reach out at singhhiman201122@gmail.com';
  };

  const showAnswer = (text) => {
    if (!aiResult) return;
    aiResult.hidden = false;
    aiResult.classList.remove('error');
    aiResult.textContent = text;
  };

  const askAI = async (rawQuery) => {
    const query = (rawQuery || '').trim();
    if (!query || !aiResult) return;

    if (aiBtn) aiBtn.disabled = true;
    if (aiInput) aiInput.disabled = true;
    aiResult.hidden = false;
    aiResult.classList.remove('error');
    aiResult.innerHTML = '<span class="ai-loading">Thinking…</span>';

    let answer = null;

    // 1) Try a local Ollama instance if one is running (optional)
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('http://127.0.0.1:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen2.5:1.5b',
          messages: [{ role: 'user', content: query }],
          stream: false
        }),
        signal: controller.signal
      });
      if (res.ok) {
        const data = await res.json();
        const content = data && data.message && data.message.content;
        answer = typeof content === 'string' ? content.trim() : null;
      }
    } catch (_) {
      // Ollama not available — use the built-in knowledge base below
    }
    clearTimeout(timer);

    // 2) Fallback: built-in knowledge base
    showAnswer(answer || localAnswer(query));

    if (aiBtn) aiBtn.disabled = false;
    if (aiInput) {
      aiInput.disabled = false;
      aiInput.focus();
    }
  };

  if (aiForm) {
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      askAI(aiInput ? aiInput.value : '');
    });
  }

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-query') || chip.textContent || '';
      if (aiInput) aiInput.value = q;
      askAI(q);
    });
  });
});
