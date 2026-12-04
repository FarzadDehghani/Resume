document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Run a callback whenever an element enters or leaves the viewport */
  function watchVisibility(el, cb, threshold = 0.3) {
    if (!('IntersectionObserver' in window)) return cb(true);
    new IntersectionObserver(([e]) => cb(e.isIntersecting), { threshold }).observe(el);
  }

  /* ---------------------------------------------------------
   * Mobile menu
   * ------------------------------------------------------- */
  const menuToggle = $('menuToggle');
  const navLinks = $('navLinks');

  function setMenu(open) {
    navLinks.classList.toggle('show', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    const icon = menuToggle.querySelector('i');
    icon.classList.toggle('fa-xmark', open);
    icon.classList.toggle('fa-bars', !open);
  }
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('show')));
    navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  /* ---------------------------------------------------------
   * Scroll progress + timeline fill (one rAF-throttled handler)
   * ------------------------------------------------------- */
  const progressBar = $('scrollProgress');
  const timeline = $('timeline');
  const timelineFill = $('timelineFill');
  let ticking = false;

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    if (timeline && timelineFill) {
      const r = timeline.getBoundingClientRect();
      const h = Math.max(0, Math.min(r.height, window.innerHeight * 0.65 - r.top));
      timelineFill.style.height = `${h}px`;
    }
    ticking = false;
  }
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  onScroll();

  /* ---------------------------------------------------------
   * Active nav link (IntersectionObserver, no scroll math)
   * ------------------------------------------------------- */
  const navItems = document.querySelectorAll('.nav-links a');
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navItems.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.content-section').forEach((s) => navIO.observe(s));
  }

  /* ---------------------------------------------------------
   * Reveal on scroll
   * ------------------------------------------------------- */
  document.querySelectorAll('.skill-category .tag-list span').forEach((t, i) => t.style.setProperty('--i', i % 6));
  const revealTargets = document.querySelectorAll('.reveal, .skills-grid');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in'));
  }

  /* ---------------------------------------------------------
   * Cursor spotlight (single delegated listener)
   * ------------------------------------------------------- */
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest && e.target.closest('.glow');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------------------------------------------------------
   * Typewriter role text
   * ------------------------------------------------------- */
  const roleText = $('roleText');
  const roles = ['Product Manager', 'eKYC & B2B SaaS', 'API Products', 'Data-Driven Growth'];
  if (roleText && !reduceMotion) {
    let ri = 0, ci = roles[0].length, deleting = true;
    (function type() {
      const word = roles[ri];
      ci += deleting ? -1 : 1;
      roleText.textContent = word.slice(0, ci);
      let delay = deleting ? 40 : 85;
      if (!deleting && ci === word.length) { deleting = true; delay = 1800; }
      else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 350; }
      setTimeout(type, delay);
    })();
  }

  /* ---------------------------------------------------------
   * Product lifecycle: an auto-advancing, clickable loop
   * ------------------------------------------------------- */
  const LIFECYCLE = [
    {
      icon: 'fa-lightbulb', name: 'Discover',
      desc: 'Stakeholder interviews, user behavior analysis and market gaps, distilled into a sharp problem statement.',
      question: 'Is this problem worth solving?',
      outputs: ['Core problem statement', 'Interview and pain-point synthesis', 'Opportunity map'],
      tools: ['Interviews', 'JTBD', 'Market scan']
    },
    {
      icon: 'fa-compass-drafting', name: 'Define',
      desc: 'Comprehensive PRDs, user stories and a prioritization matrix, with the roadmap aligned to business OKRs.',
      question: 'What is the smallest release that proves the value?',
      outputs: ['PRD with acceptance criteria', 'Prioritized roadmap', 'Success metrics tied to OKRs'],
      tools: ['PRD', 'RICE', 'OKRs']
    },
    {
      icon: 'fa-code-merge', name: 'Build',
      desc: 'Sprint planning, backlog refinement and close collaboration with engineering and QA, including API integrations.',
      question: 'What is blocking delivery right now?',
      outputs: ['Refined, ready backlog', 'Integration contracts', 'QA sign-off'],
      tools: ['Scrum', 'Jira', 'Confluence']
    },
    {
      icon: 'fa-rocket', name: 'Launch',
      desc: 'Staged rollout coordinated with sales and customer success, with monitoring in place from day one.',
      question: 'Are customers and teams ready?',
      outputs: ['Release plan', 'Enablement notes for sales and support', 'Monitoring dashboard'],
      tools: ['Beta rollout', 'Feature flags', 'Runbooks']
    },
    {
      icon: 'fa-chart-pie', name: 'Learn & Grow',
      desc: 'Product health monitoring, root-cause analysis on failure rates, UX optimization and continuous improvement.',
      question: 'What did we learn, and what ships next?',
      outputs: ['Failure-rate review', 'Customer feedback themes', 'Next-cycle backlog'],
      tools: ['API metrics', 'RCA', 'A/B tests'],
      loop: true
    }
  ];

  // Static copy of the stages, only visible in the printed PDF
  const printList = $('lcPrint');
  if (printList) {
    printList.innerHTML = LIFECYCLE.map((s) => `<li><b>${s.name}:</b> ${s.desc}</li>`).join('');
  }

  const lc = $('lc');
  const orbit = $('orbit');
  if (lc && orbit) {
    const N = LIFECYCLE.length;
    const CIRC = 942.5; // 2 * PI * 150
    const dot = $('orbitDot');
    const prog = $('orbitProg');
    const panel = $('lcPanel');
    const timer = $('lcTimer');
    const playBtn = $('lcPlay');
    let current = 0, rotation = 0;
    let userPaused = false, hovering = false, inView = false;

    const nodes = LIFECYCLE.map((step, i) => {
      const a = (i / N) * 2 * Math.PI;
      const btn = document.createElement('button');
      btn.className = 'lc-node';
      btn.style.left = `${50 + 37.5 * Math.sin(a)}%`;
      btn.style.top = `${50 - 37.5 * Math.cos(a)}%`;
      btn.setAttribute('aria-label', step.name);
      btn.innerHTML = `<i class="fa-solid ${step.icon}"></i>`;
      btn.addEventListener('click', () => go(i));
      orbit.appendChild(btn);
      return btn;
    });

    function renderPanel(step) {
      panel.innerHTML = `
        <h3>${step.name}<span>Stage ${current + 1} of ${N}</span></h3>
        <p class="lc-desc">${step.desc}</p>
        <div class="lc-q"><small>Key question</small>${step.question}</div>
        <ul class="lc-out">${step.outputs.map((o) => `<li><i class="fa-solid fa-circle-check"></i>${o}</li>`).join('')}</ul>
        <div class="lc-tools">${step.tools.map((t) => `<span>${t}</span>`).join('')}</div>
        ${step.loop ? '<p class="lc-loop"><i class="fa-solid fa-rotate"></i> Feeds back into Discover with fresh insight</p>' : ''}`;
      panel.classList.remove('swap');
      void panel.offsetWidth; // restart entrance animation
      panel.classList.add('swap');
    }

    function restartTimer() {
      timer.classList.remove('run');
      void timer.offsetWidth;
      if (!reduceMotion) timer.classList.add('run');
    }

    function go(i) {
      rotation += ((i - current + N) % N) * (360 / N); // always clockwise
      current = i;
      const step = LIFECYCLE[i];
      dot.style.transform = `rotate(${rotation}deg)`;
      prog.style.strokeDashoffset = CIRC * (1 - (i + 1) / N);
      nodes.forEach((n, k) => {
        n.classList.toggle('active', k === i);
        n.classList.toggle('done', k < i);
      });
      $('coreIcon').className = `fa-solid ${step.icon}`;
      $('coreName').textContent = step.name;
      $('coreCount').textContent = `${i + 1} / ${N}`;
      renderPanel(step);
      restartTimer();
    }

    const syncPause = () => lc.classList.toggle('paused', userPaused || hovering || !inView);
    const hover = (on) => () => { hovering = on; syncPause(); };

    timer.addEventListener('animationend', () => go((current + 1) % N));
    $('lcNext').addEventListener('click', () => go((current + 1) % N));
    $('lcPrev').addEventListener('click', () => go((current - 1 + N) % N));
    playBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      playBtn.querySelector('i').className = userPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
      syncPause();
    });
    [panel, orbit].forEach((el) => {
      el.addEventListener('pointerenter', hover(true));
      el.addEventListener('pointerleave', hover(false));
    });
    watchVisibility(lc, (v) => { inView = v; syncPause(); });

    syncPause();
    go(0);
  }

  /* ---------------------------------------------------------
   * Illustrative sprint board: cards move Backlog -> Shipped
   * ------------------------------------------------------- */
  const board = $('board');
  if (board) {
    const COLS = ['Backlog', 'In progress', 'QA', 'Shipped'];
    const CARDS = [
      { t: 'Liveness flow PRD', c: 0 }, { t: 'OCR accuracy review', c: 0 },
      { t: 'Onboarding API v2', c: 1 }, { t: 'Failure-rate dashboard', c: 1 },
      { t: 'Acceptance criteria', c: 2 }, { t: 'Backlog refinement', c: 3 }
    ];
    board.innerHTML = COLS.map((c) => `<div class="board-col">${c}</div>`).join('');
    CARDS.forEach((card) => {
      card.el = document.createElement('div');
      card.el.className = 'board-card';
      card.el.textContent = card.t;
      board.appendChild(card.el);
    });

    function layout() {
      const rows = [0, 0, 0, 0];
      CARDS.forEach((card) => {
        card.el.style.setProperty('--c', card.c);
        card.el.style.setProperty('--r', rows[card.c]++);
        card.el.dataset.c = card.c;
      });
    }
    layout();

    let next = 0, boardTimer = null;
    function step() {
      const card = CARDS[next];
      card.c = (card.c + 1) % COLS.length; // Shipped wraps to Backlog: the next cycle begins
      next = (next + 1) % CARDS.length;
      layout();
    }
    if (!reduceMotion) {
      watchVisibility(board, (visible) => {
        clearInterval(boardTimer);
        if (visible) boardTimer = setInterval(step, 1700);
      });
    }
  }

  /* ---------------------------------------------------------
   * Download the page as a PDF
   * Uses the browser's print engine with the print stylesheet:
   * vector text, selectable and ATS-friendly. Choose "Save as PDF".
   * ------------------------------------------------------- */
  const PDF_NAME = 'Farzad_Dehghani_Product_Manager_Resume';
  let originalTitle = document.title;

  function downloadResumePdf() {
    originalTitle = document.title;
    document.title = PDF_NAME; // browsers use the title as the suggested file name
    document.querySelectorAll('.reveal, .skills-grid').forEach((el) => el.classList.add('in'));
    window.print();
  }
  window.addEventListener('afterprint', () => { document.title = originalTitle; });

  ['downloadResumeBtn', 'downloadResumeBtn2'].forEach((id) => {
    const b = $(id);
    if (b) b.addEventListener('click', downloadResumePdf);
  });

  /* ---------------------------------------------------------
   * Contact form
   * ------------------------------------------------------- */
  const contactForm = $('contactForm');
  const formFeedback = $('formFeedback');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('senderName').value.trim();
      if (!name) return;
      formFeedback.textContent = `Thank you, ${name}! Your message has been sent successfully.`;
      contactForm.reset();
      setTimeout(() => { formFeedback.textContent = ''; }, 5000);
    });
  }
});
