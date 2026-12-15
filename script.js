import { PORTFOLIO_DATA } from './portfolio-data.js';
import { WEB3FORMS_ACCESS_KEY } from './web3forms-config.js';

const FRAME_COUNT = 96;
const DESKTOP_LERP_SPEED = 14;
const TOUCH_LERP_SPEED = 18;
const SETTLE_EPSILON = 0.0002;
const COVER_OVERSCAN = 1.14;
const COVER_SCROLL_ZOOM = 0.08;

const videoStage = document.querySelector('.video-stage');
const mainContent = document.getElementById('main-content');
const canvas = document.getElementById('sequence-canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const frameReadout = document.getElementById('scroll-frame-readout');
const scrollProgressBar = document.getElementById('scroll-progress');
const supportsScrollTimeline = CSS.supports('animation-timeline', 'scroll()');

const siteHeader = document.getElementById('site-header');
const headerInner = siteHeader.querySelector('.header-inner');
const siteMenu = document.getElementById('site-menu');
const navSectionLinks = Array.from(document.querySelectorAll('[data-nav-section]'));

const contactDialog = document.getElementById('contact-dialog');
const dialogCloseBtn = document.getElementById('dialog-close-btn');
const dialogGotoForm = document.getElementById('dialog-goto-form');

const pageContactForm = document.getElementById('page-contact-form');
const pageContactStatus = document.getElementById('page-contact-status');
const copyEmailBtn = document.getElementById('copy-email-btn');

const timelineRails = Array.from(document.querySelectorAll('[data-timeline-rail]'));
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const hoverPointerQuery = window.matchMedia('(hover: hover)');
const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
const isMobileDevice = coarsePointerQuery.matches || (navigator.hardwareConcurrency || 8) <= 4;
const PRELOAD_CONCURRENCY = isMobileDevice ? 3 : 6;

const frames = new Array(FRAME_COUNT);

let viewportWidth = 0;
let viewportHeight = 0;
let maxScroll = 1;
let targetProgress = 0;
let currentProgress = 0;
let lastRenderedIndex = -1;
let lastRenderedProgress = -1;
let rafId = null;
let lastTimestamp = 0;
let lastHeaderWidth = 0;

/* =========================================================
   DOM Helpers
   ========================================================= */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createArrowSvg(size = 14) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'arrow-icon');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const p1 = document.createElementNS(svgNS, 'path');
  p1.setAttribute('d', 'M4.5 11.5L11.5 4.5');
  const p2 = document.createElementNS(svgNS, 'path');
  p2.setAttribute('d', 'M5.5 4.5H11.5V10.5');
  svg.append(p1, p2);
  return svg;
}

/* =========================================================
   Populate Portfolio Sections from PORTFOLIO_DATA
   ========================================================= */

function renderPortfolioContent() {
  const { profile, about, experience, projects, skills, education, certifications, testimonials } = PORTFOLIO_DATA;

  // About Section
  const aboutSummary = document.getElementById('about-summary');
  const aboutClosing = document.getElementById('about-closing');
  const aboutMetaRow = document.getElementById('about-meta-row');
  const aboutPillars = document.getElementById('about-pillars');

  if (aboutSummary) aboutSummary.textContent = about.summary;
  if (aboutClosing) aboutClosing.textContent = about.closingNote;

  if (aboutMetaRow) {
    const metaItems = [
      { label: 'LOCATION', value: profile.location },
      { label: 'DEGREE', value: 'B.Tech CSE · VIT Vellore' },
      { label: 'CGPA', value: '8.42' },
    ];
    for (const item of metaItems) {
      const pill = el('span', 'meta-pill');
      const strong = el('strong', '', item.label);
      const val = document.createTextNode(` ${item.value}`);
      pill.append(strong, val);
      aboutMetaRow.append(pill);
    }
  }

  if (aboutPillars) {
    for (const pillar of about.pillars) {
      const card = el('article', 'pillar-card showcase-card reveal-item');
      card.append(
        el('span', 'pillar-tag', pillar.tag),
        el('h3', 'pillar-title', pillar.title),
        el('p', 'pillar-detail', pillar.detail)
      );
      aboutPillars.append(card);
    }
  }

  // Experience Timeline
  const expList = document.getElementById('experience-list');
  if (expList) {
    for (const item of experience.items) {
      const li = el('li', 'timeline-card showcase-card reveal-item');
      const top = el('div', 'timeline-top');
      const titleGroup = el('div');
      titleGroup.append(
        el('h3', 'timeline-role', item.role),
        el('p', 'timeline-company', `${item.company} · ${item.type}`)
      );
      top.append(titleGroup, el('span', 'timeline-period', item.duration));

      const ul = el('ul', 'timeline-bullets');
      for (const bullet of item.responsibilities) {
        ul.append(el('li', '', bullet));
      }

      li.append(top, ul);
      expList.append(li);
    }
  }

  // Projects Showcase
  const projectsList = document.getElementById('projects-list');
  if (projectsList) {
    for (const project of projects.items) {
      const card = el('article', 'project-card showcase-card reveal-item');

      const info = el('div', 'project-info');
      info.append(
        el('span', 'project-badge', project.badge),
        el('h3', 'project-title', project.title),
        el('p', 'project-desc', project.description)
      );

      const metricsRow = el('div', 'project-metrics');
      for (const m of project.metrics) {
        const box = el('div', 'metric-box');
        box.append(el('span', 'metric-val', m.value), el('span', 'metric-lbl', m.label));
        metricsRow.append(box);
      }
      info.append(metricsRow);

      const featuresUl = el('ul', 'project-features');
      for (const feat of project.features) {
        featuresUl.append(el('li', '', feat));
      }
      info.append(featuresUl);

      const pills = el('div', 'tech-pills');
      for (const tech of project.technologies) {
        pills.append(el('span', 'tech-pill', tech));
      }
      info.append(pills);

      const links = el('div', 'project-links');
      const ghLink = el('a', 'btn-cta btn-submit');
      ghLink.href = project.githubUrl;
      ghLink.target = '_blank';
      ghLink.rel = 'noopener noreferrer';
      ghLink.append(el('span', '', project.githubLabel), createArrowSvg(14));
      links.append(ghLink);
      info.append(links);

      const preview = buildProjectPreview(project.id);
      card.append(info, preview);
      projectsList.append(card);
    }
  }

  // Technical Skills + Interactive Category Filter
  const skillsFilter = document.getElementById('skills-filter');
  const skillsGrid = document.getElementById('skills-grid');

  if (skillsFilter && skillsGrid) {
    const filterEntries = [{ id: 'all', name: 'All' }, ...skills.categories];
    const categoryCards = new Map();

    for (const cat of skills.categories) {
      const catCard = el('article', 'skill-category showcase-card reveal-item');
      catCard.dataset.category = cat.id;
      catCard.append(el('h3', 'skill-cat-title', cat.name));

      const tagsWrap = el('div', 'skill-tags');
      for (const item of cat.items) {
        tagsWrap.append(el('span', 'skill-tag', item));
      }
      catCard.append(tagsWrap);
      skillsGrid.append(catCard);
      categoryCards.set(cat.id, catCard);
    }

    for (const entry of filterEntries) {
      const btn = el('button', 'filter-chip', entry.name);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', entry.id === 'all' ? 'true' : 'false');
      btn.addEventListener('click', () => {
        for (const tab of skillsFilter.querySelectorAll('.filter-chip')) {
          tab.setAttribute('aria-selected', tab === btn ? 'true' : 'false');
        }
        for (const [id, node] of categoryCards.entries()) {
          node.hidden = entry.id !== 'all' && entry.id !== id;
        }
      });
      skillsFilter.append(btn);
    }
  }

  // Education Timeline
  const eduList = document.getElementById('education-list');
  if (eduList) {
    for (const edu of education.items) {
      const li = el('li', 'timeline-card showcase-card reveal-item');
      const top = el('div', 'timeline-top');
      const titleGroup = el('div');
      titleGroup.append(
        el('h3', 'timeline-role', edu.institution),
        el('p', 'timeline-company', edu.degree)
      );
      top.append(titleGroup, el('span', 'timeline-period', edu.period));
      li.append(top, el('span', 'timeline-score', edu.score));
      if (edu.coursework) {
        li.append(el('p', 'timeline-coursework', edu.coursework));
      }
      eduList.append(li);
    }
  }

  // Certifications & Activities
  const certsList = document.getElementById('certifications-list');
  if (certsList) {
    for (const cert of certifications.items) {
      const card = el('article', 'cert-card showcase-card reveal-item');
      card.append(
        el('span', 'cert-kind', cert.category),
        el('h3', 'cert-title', cert.title),
        el('p', 'cert-issuer', cert.issuer),
        el('p', 'cert-meta', cert.meta)
      );
      certsList.append(card);
    }
  }

  // Testimonials & Endorsements
  const testimonialsNote = document.getElementById('testimonials-note');
  const testimonialsList = document.getElementById('testimonials-list');
  if (testimonialsNote && testimonials?.note) {
    testimonialsNote.textContent = testimonials.note;
  }
  if (testimonialsList && testimonials?.items) {
    for (const item of testimonials.items) {
      const cardClass = item.isPlaceholder
        ? 'testimonial-card testimonial-card--placeholder showcase-card reveal-item'
        : 'testimonial-card showcase-card reveal-item';
      const card = el('article', cardClass);

      const top = el('div', 'testimonial-top');
      const mark = el('span', 'testimonial-mark', '“');
      mark.setAttribute('aria-hidden', 'true');
      top.append(el('span', 'testimonial-context', item.context), mark);

      const quote = el('blockquote', 'testimonial-quote', item.quote);
      const footer = el('div', 'testimonial-footer');
      footer.append(
        el('span', 'testimonial-author', item.author),
        el('span', 'testimonial-affiliation', item.affiliation)
      );

      card.append(top, quote, footer);
      testimonialsList.append(card);
    }
  }

  // Verified Contact Channels
  const channelsWrap = document.getElementById('contact-channels');
  if (channelsWrap) {
    const channels = [
      { label: 'Email', value: profile.email, href: profile.emailHref, external: false },
      { label: 'Phone', value: profile.phone, href: profile.phoneHref, external: false },
      { label: 'GitHub', value: profile.links.githubDisplay, href: profile.links.github, external: true },
      { label: 'LinkedIn', value: profile.links.linkedinDisplay, href: profile.links.linkedin, external: true },
    ];
    for (const ch of channels) {
      const a = el('a', 'channel-link');
      a.href = ch.href;
      if (ch.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      const left = el('div');
      left.append(el('span', 'channel-label', ch.label), el('span', 'channel-value', ch.value));
      a.append(left, createArrowSvg(15));
      channelsWrap.append(a);
    }
  }
}

/* =========================================================
   Interactive Project Previews
   ========================================================= */

function buildProjectPreview(projectId) {
  const wrap = el('div', 'project-preview');
  const bar = el('div', 'preview-bar');
  const dots = el('div', 'preview-dots');
  dots.append(el('span'), el('span'), el('span'));

  if (projectId === 'cybersecurity-mentor') {
    bar.append(dots, el('span', 'preview-label', 'Interactive Risk Score Engine'));
    wrap.append(bar);

    const scenarios = [
      {
        id: 'low',
        label: 'Low Risk · 88',
        score: 88,
        tier: 'LOW RISK TIER',
        stroke: '#4ade80',
        fixes: [
          ['MFA Authentication', 'ACTIVE'],
          ['Password Manager', 'ENABLED'],
          ['Encrypted VPN', 'VERIFIED'],
          ['System Updates', 'CURRENT'],
        ],
      },
      {
        id: 'med',
        label: 'Medium Risk · 56',
        score: 56,
        tier: 'MEDIUM RISK TIER',
        stroke: '#f59e0b',
        fixes: [
          ['MFA Authentication', 'RECOMMENDED'],
          ['Password Manager', 'ENABLED'],
          ['Encrypted VPN', 'ENABLE ON PUBLIC WI-FI'],
          ['System Updates', '2 PENDING'],
        ],
      },
      {
        id: 'high',
        label: 'High Risk · 24',
        score: 24,
        tier: 'HIGH RISK TIER',
        stroke: '#ff5b2b',
        fixes: [
          ['MFA Authentication', 'ENABLE NOW'],
          ['Password Manager', 'ROTATE REUSED KEYS'],
          ['Encrypted VPN', 'REQUIRED'],
          ['System Updates', 'CRITICAL PATCH'],
        ],
      },
    ];

    const tabs = el('div', 'preview-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Simulate ML Risk Assessment Tiers');

    const gaugeWrap = el('div', 'gauge-wrap');
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'gauge-svg');
    svg.setAttribute('viewBox', '0 0 200 120');

    const arcLen = 251.33; // pi * 80
    const bgArc = document.createElementNS(svgNS, 'path');
    bgArc.setAttribute('d', 'M 20 100 A 80 80 0 0 1 180 100');
    bgArc.setAttribute('fill', 'none');
    bgArc.setAttribute('stroke', 'rgba(255,255,255,0.12)');
    bgArc.setAttribute('stroke-width', '12');
    bgArc.setAttribute('stroke-linecap', 'round');

    const fgArc = document.createElementNS(svgNS, 'path');
    fgArc.setAttribute('class', 'gauge-arc');
    fgArc.setAttribute('d', 'M 20 100 A 80 80 0 0 1 180 100');
    fgArc.setAttribute('fill', 'none');
    fgArc.setAttribute('stroke-width', '12');
    fgArc.setAttribute('stroke-linecap', 'round');
    fgArc.setAttribute('stroke-dasharray', String(arcLen));

    const scoreText = document.createElementNS(svgNS, 'text');
    scoreText.setAttribute('class', 'gauge-score');
    scoreText.setAttribute('x', '100');
    scoreText.setAttribute('y', '82');
    scoreText.setAttribute('text-anchor', 'middle');

    const tierText = document.createElementNS(svgNS, 'text');
    tierText.setAttribute('class', 'gauge-caption');
    tierText.setAttribute('x', '100');
    tierText.setAttribute('y', '104');
    tierText.setAttribute('text-anchor', 'middle');

    svg.append(bgArc, fgArc, scoreText, tierText);
    gaugeWrap.append(svg);

    const fixesList = el('ul', 'preview-fixes');

    function applyScenario(s) {
      const offset = arcLen * (1 - s.score / 100);
      fgArc.setAttribute('stroke-dashoffset', offset.toFixed(2));
      fgArc.setAttribute('stroke', s.stroke);
      scoreText.textContent = `${s.score}`;
      tierText.textContent = s.tier;
      fixesList.replaceChildren(
        ...s.fixes.map(([name, status]) => {
          const li = el('li');
          li.append(el('span', '', name), el('code', '', status));
          return li;
        })
      );
    }

    scenarios.forEach((s, idx) => {
      const tab = el('button', 'preview-tab', s.label);
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      tab.addEventListener('click', () => {
        for (const t of tabs.querySelectorAll('.preview-tab')) {
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        }
        applyScenario(s);
      });
      tabs.append(tab);
    });

    applyScenario(scenarios[0]);
    wrap.append(tabs, gaugeWrap, fixesList);
    return wrap;
  }

  // Project 2: Hostel Management System Dual Portal Switcher
  bar.append(dots, el('span', 'preview-label', 'Dual-Portal Architecture'));
  wrap.append(bar);

  const portals = [
    {
      id: 'student',
      label: 'Student Portal',
      tiles: [
        ['Authentication', 'Student Login Session'],
        ['Merit Standing', 'Merit-Rank View'],
        ['Selection Flow', 'Block & 4 Room Types'],
        ['Completion', 'Allocation Confirmation'],
      ],
      notes: [
        ['Backend Stack', 'Node.js · Express · MongoDB'],
        ['Allotment Flow', 'Merit-Sorted Room Booking'],
      ],
    },
    {
      id: 'admin',
      label: 'Admin Portal',
      tiles: [
        ['Overview', 'Live Statistics Dashboard'],
        ['Students Module', 'Create · Read · Update · Delete'],
        ['Blocks Module', 'Block Capacity & Config'],
        ['Rooms Module', 'Real-Time MongoDB Sync'],
      ],
      notes: [
        ['Frontend Stack', 'React (Vite)'],
        ['Data Layer', 'Real-Time MongoDB CRUD'],
      ],
    },
  ];

  const tabs = el('div', 'preview-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Switch Hostel Management Portal Preview');

  const grid = el('div', 'portal-grid');
  const notes = el('ul', 'preview-fixes');
  notes.style.marginTop = '0.75rem';

  function applyPortal(p) {
    grid.replaceChildren(
      ...p.tiles.map(([k, v]) => {
        const tile = el('div', 'portal-tile');
        tile.append(el('span', 'portal-tile-k', k), el('span', 'portal-tile-v', v));
        return tile;
      })
    );
    notes.replaceChildren(
      ...p.notes.map(([k, v]) => {
        const li = el('li');
        li.append(el('span', '', k), el('code', '', v));
        return li;
      })
    );
  }

  portals.forEach((p, idx) => {
    const tab = el('button', 'preview-tab', p.label);
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    tab.addEventListener('click', () => {
      for (const t of tabs.querySelectorAll('.preview-tab')) {
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      }
      applyPortal(p);
    });
    tabs.append(tab);
  });

  applyPortal(portals[0]);
  wrap.append(tabs, grid, notes);
  return wrap;
}

/* =========================================================
   Scroll-Driven 96-Frame Canvas Animation (Preserved)
   ========================================================= */

function getFramePath(index) {
  const frameNumber = String(index + 1).padStart(4, '0');
  return `./frames/frame_${frameNumber}.png`;
}

function clampProgress(value) {
  return Math.min(1, Math.max(0, value));
}

function readScrollProgress() {
  if (reducedMotionQuery.matches || maxScroll <= 0) {
    return 0;
  }
  return clampProgress(window.scrollY / maxScroll);
}

function getBestAvailableFrame(desiredIndex) {
  if (frames[desiredIndex]?.ready) {
    return desiredIndex;
  }

  for (let offset = 1; offset < FRAME_COUNT; offset++) {
    const prev = desiredIndex - offset;
    if (prev >= 0 && frames[prev]?.ready) {
      return prev;
    }
    const next = desiredIndex + offset;
    if (next < FRAME_COUNT && frames[next]?.ready) {
      return next;
    }
  }

  return -1;
}

function drawCoverImage(img) {
  const imgWidth = img.naturalWidth;
  const imgHeight = img.naturalHeight;
  if (!imgWidth || !imgHeight || !viewportWidth || !viewportHeight) {
    return;
  }

  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = viewportWidth / viewportHeight;
  const zoomScale = reducedMotionQuery.matches
    ? COVER_OVERSCAN
    : COVER_OVERSCAN + currentProgress * COVER_SCROLL_ZOOM;

  let drawWidth;
  let drawHeight;

  if (canvasRatio > imgRatio) {
    drawWidth = viewportWidth * zoomScale;
    drawHeight = drawWidth / imgRatio;
  } else {
    drawHeight = viewportHeight * zoomScale;
    drawWidth = drawHeight * imgRatio;
  }

  const extraWidth = Math.max(0, drawWidth - viewportWidth);
  const desktopShift = viewportWidth >= 820 ? Math.min(extraWidth * 0.5, viewportWidth * 0.11) : 0;
  const offsetX = (viewportWidth - drawWidth) * 0.5 + desktopShift;
  const offsetY = (viewportHeight - drawHeight) * 0.5;

  ctx.fillStyle = '#070202';
  ctx.fillRect(0, 0, viewportWidth, viewportHeight);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

function updateAmbientRing() {
  if (reducedMotionQuery.matches) {
    videoStage.style.setProperty('--ring-scroll-angle', '0deg');
    document.documentElement.style.setProperty('--hero-progress', '0');
    return;
  }
  const angle = (currentProgress * 72).toFixed(2);
  videoStage.style.setProperty('--ring-scroll-angle', `${angle}deg`);
  document.documentElement.style.setProperty('--hero-progress', currentProgress.toFixed(4));
}

function updateFrameReadout(frameIndex) {
  if (frameReadout) {
    frameReadout.textContent = `${String(frameIndex + 1).padStart(2, '0')} / ${FRAME_COUNT}`;
  }
}

function warmNearbyFrames(desiredIndex) {
  if (!isMobileDevice) return;
  for (let offset = -2; offset <= 4; offset++) {
    const idx = desiredIndex + offset;
    const entry = idx >= 0 && idx < FRAME_COUNT ? frames[idx] : null;
    if (entry?.ready && !entry.decoded && typeof entry.img.decode === 'function') {
      entry.decoded = true;
      entry.img.decode().catch(() => {});
    }
  }
}

function renderCurrentFrame(force = false) {
  const desiredIndex = reducedMotionQuery.matches
    ? 0
    : Math.round(currentProgress * (FRAME_COUNT - 1));
  const bestIndex = getBestAvailableFrame(desiredIndex);

  updateAmbientRing();
  updateFrameReadout(desiredIndex);
  warmNearbyFrames(desiredIndex);

  if (bestIndex === -1) {
    return;
  }

  const zoomDelta = Math.abs(currentProgress - lastRenderedProgress);
  if (!force && bestIndex === lastRenderedIndex && zoomDelta < 0.0025) {
    return;
  }

  drawCoverImage(frames[bestIndex].img);
  lastRenderedIndex = bestIndex;
  lastRenderedProgress = currentProgress;
}

function measureStage() {
  const nextWidth = videoStage.clientWidth || window.innerWidth;
  const nextHeight = videoStage.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.75 : 2);
  const targetCanvasW = Math.round(nextWidth * dpr);
  const targetCanvasH = Math.round(nextHeight * dpr);

  const canvasChanged = canvas.width !== targetCanvasW || canvas.height !== targetCanvasH;
  viewportWidth = nextWidth;
  viewportHeight = nextHeight;

  if (canvasChanged) {
    canvas.width = targetCanvasW;
    canvas.height = targetCanvasH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }

  maxScroll = Math.max(1, document.documentElement.scrollHeight - (window.innerHeight || viewportHeight));

  targetProgress = readScrollProgress();
  if (rafId === null) {
    currentProgress = targetProgress;
  }

  renderCurrentFrame(canvasChanged);
  updateTimelineRails();
  updateScrollProgressFallback();
}

function tick(timestamp) {
  if (document.hidden) {
    rafId = null;
    lastTimestamp = 0;
    return;
  }

  if (!lastTimestamp) {
    lastTimestamp = timestamp;
  }

  const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
  lastTimestamp = timestamp;

  const diff = targetProgress - currentProgress;
  if (Math.abs(diff) <= SETTLE_EPSILON) {
    currentProgress = targetProgress;
    renderCurrentFrame();
    rafId = null;
    lastTimestamp = 0;
    return;
  }

  const speed = coarsePointerQuery.matches ? TOUCH_LERP_SPEED : DESKTOP_LERP_SPEED;
  const smoothing = 1 - Math.exp(-speed * dt);
  currentProgress += diff * smoothing;
  renderCurrentFrame();

  rafId = requestAnimationFrame(tick);
}

function startLoop() {
  if (rafId === null) {
    lastTimestamp = 0;
    rafId = requestAnimationFrame(tick);
  }
}

function updateTimelineRails() {
  if (reducedMotionQuery.matches) {
    for (const rail of timelineRails) {
      rail.style.setProperty('--rail-progress', '1');
    }
    return;
  }

  const vh = window.innerHeight || 1;
  for (const rail of timelineRails) {
    const rect = rail.getBoundingClientRect();
    const total = rect.height + vh * 0.45;
    const raw = (vh * 0.72 - rect.top) / Math.max(1, total);
    rail.style.setProperty('--rail-progress', clampProgress(raw).toFixed(3));
  }
}

function updateScrollProgressFallback() {
  if (!scrollProgressBar || supportsScrollTimeline || reducedMotionQuery.matches) {
    return;
  }
  const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = clampProgress(window.scrollY / scrollable);
  scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
}

function onScroll() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  updateTimelineRails();
  updateScrollProgressFallback();

  if (reducedMotionQuery.matches) {
    return;
  }

  targetProgress = readScrollProgress();
  startLoop();
}

function onReducedMotionChange() {
  if (reducedMotionQuery.matches) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    targetProgress = 0;
    currentProgress = 0;
    renderCurrentFrame(true);
    updateTimelineRails();
  } else {
    measureStage();
    startLoop();
  }
}

/* =========================================================
   Responsive Header Measurement (Navbar Pattern)
   ========================================================= */

function isMenuPopoverOpen() {
  return supportsPopover && siteMenu.matches(':popover-open');
}

function syncHeaderLayout() {
  const headerWidth = siteHeader.clientWidth;
  const currentlyWide = siteHeader.classList.contains('is-wide');

  if (!currentlyWide && headerWidth <= lastHeaderWidth) {
    return;
  }
  lastHeaderWidth = headerWidth;

  const wasPopoverOpen = isMenuPopoverOpen();
  if (wasPopoverOpen && typeof siteMenu.hidePopover === 'function') {
    siteMenu.hidePopover();
  }

  siteHeader.classList.add('is-measuring');
  siteHeader.classList.add('is-wide');
  siteMenu.removeAttribute('popover');

  const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

  if (!fitsInline) {
    siteHeader.classList.remove('is-wide');
    siteMenu.setAttribute('popover', 'auto');
    if (wasPopoverOpen && typeof siteMenu.showPopover === 'function') {
      siteMenu.showPopover();
    }
  }

  requestAnimationFrame(() => {
    siteHeader.classList.remove('is-measuring');
  });
}

/* =========================================================
   Section Navigation & Active Scroll Spy
   ========================================================= */

function setActiveNavSection(sectionId) {
  for (const link of siteMenu.querySelectorAll('a[data-nav-section]')) {
    if (link.dataset.navSection === sectionId) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function setupNavigation() {
  for (const link of navSectionLinks) {
    link.addEventListener('click', (event) => {
      const sectionId = link.dataset.navSection;
      const targetEl = sectionId ? document.getElementById(sectionId) : null;
      if (!targetEl) return;

      event.preventDefault();
      if (isMenuPopoverOpen() && typeof siteMenu.hidePopover === 'function') {
        siteMenu.hidePopover();
      }

      targetEl.scrollIntoView({
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }

  const sectionIds = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'contact', 'testimonials'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if (typeof IntersectionObserver === 'function' && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!best || entry.intersectionRatio > best.intersectionRatio) {
              best = entry;
            }
          }
        }
        if (best) {
          setActiveNavSection(best.target.id === 'testimonials' ? 'contact' : best.target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    for (const sec of sections) {
      spy.observe(sec);
    }
  }
}

/* =========================================================
   Scroll Reveal Fallback & Pointer Spotlight
   ========================================================= */

function setupScrollReveals() {
  const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  if (supportsViewTimeline || reducedMotionQuery.matches) {
    return;
  }

  const items = Array.from(document.querySelectorAll('.reveal-item'));
  if (!items.length) return;

  for (const item of items) {
    item.classList.add('reveal-fallback-pending');
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  for (const item of items) {
    observer.observe(item);
  }
}

function setupPointerSpotlights() {
  if (!hoverPointerQuery.matches || reducedMotionQuery.matches) {
    return;
  }

  videoStage.addEventListener(
    'pointermove',
    (event) => {
      const rect = videoStage.getBoundingClientRect();
      const x = (((event.clientX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(1);
      const y = (((event.clientY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(1);
      videoStage.style.setProperty('--mx', `${x}%`);
      videoStage.style.setProperty('--my', `${y}%`);
    },
    { passive: true }
  );

  for (const card of document.querySelectorAll('.showcase-card')) {
    card.addEventListener(
      'pointermove',
      (event) => {
        const rect = card.getBoundingClientRect();
        const x = `${event.clientX - rect.left}px`;
        const y = `${event.clientY - rect.top}px`;
        card.style.setProperty('--pointer-x', x);
        card.style.setProperty('--pointer-y', y);
      },
      { passive: true }
    );
  }
}

/* =========================================================
   Contact Dialog & Accessible Page Contact Form
   ========================================================= */

function setupContactDialog() {
  if (!contactDialog) return;

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    for (const trigger of document.querySelectorAll('[data-open-contact]')) {
      trigger.addEventListener('click', () => {
        if (!contactDialog.open) {
          contactDialog.showModal();
        }
      });
    }
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    contactDialog.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event, contactDialog);
    });
    contactDialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event, contactDialog)) {
        contactDialog.close('dismiss');
      }
      pressedOutside = false;
    });
  }

  dialogCloseBtn?.addEventListener('click', () => {
    contactDialog.close('cancel');
  });

  dialogGotoForm?.addEventListener('click', (event) => {
    event.preventDefault();
    contactDialog.close('goto-form');
    document.getElementById('contact')?.scrollIntoView({
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      block: 'start',
    });
  });

  contactDialog.addEventListener('close', () => {
    contactDialog.returnValue = '';
  });
}

function setupContactForm() {
  if (!pageContactForm) return;

  const controls = Array.from(pageContactForm.querySelectorAll('input, textarea'));
  const dirtyState = new WeakMap();
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

  const linkError = (input, shown) => {
    const errorId = input.dataset.error;
    if (!errorId) return;
    const ids = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
    else input.removeAttribute('aria-describedby');
  };

  const syncFieldState = (input, forceShow = false) => {
    const valid = input.validity.valid;
    const state = dirtyState.get(input) || { interacted: false, blurred: false };
    const shouldShowInvalid = !valid && (forceShow || (state.interacted && state.blurred));

    if (!supportsUserInvalid) {
      input.classList.toggle('user-invalid-fallback', shouldShowInvalid);
      input.classList.toggle('user-valid-fallback', valid && state.blurred);
    }

    input.setAttribute('aria-invalid', shouldShowInvalid ? 'true' : 'false');
    linkError(input, shouldShowInvalid);
  };

  for (const control of controls) {
    control.setAttribute('aria-invalid', 'false');

    control.addEventListener('input', () => {
      const state = dirtyState.get(control) || { interacted: false, blurred: false };
      state.interacted = true;
      dirtyState.set(control, state);
      if (state.blurred || control.getAttribute('aria-invalid') === 'true') {
        syncFieldState(control, true);
      }
    });

    control.addEventListener('blur', () => {
      const state = dirtyState.get(control) || { interacted: false, blurred: false };
      state.blurred = true;
      dirtyState.set(control, state);
      if (state.interacted) {
        syncFieldState(control, true);
      }
    });
  }

  let isSubmitting = false;

  pageContactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const honeypot = pageContactForm.querySelector('#contact-botcheck');
    if (honeypot instanceof HTMLInputElement && honeypot.checked) {
      pageContactStatus.textContent = 'Submission blocked.';
      pageContactStatus.hidden = false;
      return;
    }

    let firstInvalid = null;
    for (const control of controls) {
      const state = dirtyState.get(control) || { interacted: true, blurred: true };
      state.interacted = true;
      state.blurred = true;
      dirtyState.set(control, state);
      syncFieldState(control, true);
      if (!control.validity.valid && !firstInvalid) {
        firstInvalid = control;
      }
    }

    if (firstInvalid) {
      pageContactStatus.hidden = true;
      firstInvalid.focus();
      return;
    }

    const data = new FormData(pageContactForm);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!name || !email || !subject || !message) {
      pageContactStatus.textContent = 'Please complete all required fields before sending.';
      pageContactStatus.hidden = false;
      return;
    }

    const web3Key = (
      WEB3FORMS_ACCESS_KEY ||
      PORTFOLIO_DATA.contactForm?.web3formsAccessKey ||
      ''
    ).trim();

    if (!web3Key) {
      pageContactStatus.textContent = `Contact form access key is not configured yet. Please email ${PORTFOLIO_DATA.profile.email} directly.`;
      pageContactStatus.hidden = false;
      return;
    }

    const submitBtn = document.getElementById('contact-submit-btn');
    const submitLabel = submitBtn?.querySelector('span');
    isSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'SENDING...';

    pageContactStatus.textContent = 'Sending your message...';
    pageContactStatus.hidden = false;

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3Key,
          name,
          email,
          subject,
          message,
          botcheck: false,
        }),
      });

      let result = null;
      try {
        result = await res.json();
      } catch {
        result = null;
      }

      if (res.ok && result?.success === true) {
        pageContactStatus.textContent = `Message sent directly to ${PORTFOLIO_DATA.profile.email}. Thank you, ${name}!`;
        pageContactForm.reset();
        for (const control of controls) {
          dirtyState.delete(control);
          control.setAttribute('aria-invalid', 'false');
          control.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          linkError(control, false);
        }
      } else {
        const apiError =
          (typeof result?.message === 'string' && result.message.trim()) ||
          `Request failed (HTTP ${res.status}).`;
        pageContactStatus.textContent = apiError;
      }
    } catch (error) {
      pageContactStatus.textContent =
        error instanceof Error && error.message
          ? `Network error while sending message: ${error.message}`
          : 'Network error while sending message. Please try again.';
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'SEND MESSAGE';
    }
  });

  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      pageContactStatus.textContent = `Copied ${PORTFOLIO_DATA.profile.email} to clipboard.`;
    } catch {
      pageContactStatus.textContent = `Direct email: ${PORTFOLIO_DATA.profile.email}`;
    }
    pageContactStatus.hidden = false;
  });
}

/* =========================================================
   Frame Preloading
   ========================================================= */

function loadFrame(index) {
  return new Promise((resolve) => {
    const img = new Image();
    if (index === 0 && 'fetchPriority' in img) {
      img.fetchPriority = 'high';
    }
    img.decoding = 'async';

    img.onload = async () => {
      const shouldEagerDecode = !isMobileDevice || index === 0 || index % 4 === 0;
      let decoded = false;
      if (shouldEagerDecode && typeof img.decode === 'function') {
        try {
          await img.decode();
          decoded = true;
        } catch {
          // Fallback to standard onload image if decode() rejects.
        }
      }

      frames[index] = { img, ready: true, decoded };

      const desiredIndex = reducedMotionQuery.matches
        ? 0
        : Math.round(currentProgress * (FRAME_COUNT - 1));

      if (
        lastRenderedIndex === -1 ||
        Math.abs(index - desiredIndex) < Math.abs(lastRenderedIndex - desiredIndex)
      ) {
        renderCurrentFrame(true);
      }

      resolve();
    };

    img.onerror = () => resolve();
    img.src = getFramePath(index);
  });
}

function buildPreloadOrder() {
  const seen = new Set([0]);
  const order = [];

  for (const stride of [8, 4, 2, 1]) {
    for (let i = 0; i < FRAME_COUNT; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }

  return order;
}

async function preloadFrames() {
  await loadFrame(0);

  const queue = buildPreloadOrder();
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const index = queue[cursor++];
      await loadFrame(index);
    }
  }

  const workers = Array.from(
    { length: Math.min(PRELOAD_CONCURRENCY, queue.length) },
    () => worker()
  );

  await Promise.all(workers);
}

/* =========================================================
   Initialize
   ========================================================= */

renderPortfolioContent();
measureStage();
syncHeaderLayout();
setupNavigation();
setupScrollReveals();
setupPointerSpotlights();
setupContactDialog();
setupContactForm();

targetProgress = readScrollProgress();
currentProgress = targetProgress;
siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
updateTimelineRails();
updateScrollProgressFallback();

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', measureStage, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
    lastTimestamp = 0;
  } else if (!document.hidden && !reducedMotionQuery.matches) {
    targetProgress = readScrollProgress();
    if (Math.abs(targetProgress - currentProgress) > SETTLE_EPSILON) {
      startLoop();
    }
  }
});

if (typeof ResizeObserver === 'function') {
  const stageResizeObserver = new ResizeObserver(measureStage);
  stageResizeObserver.observe(videoStage);
  if (mainContent) {
    stageResizeObserver.observe(mainContent);
  }

  const headerResizeObserver = new ResizeObserver(syncHeaderLayout);
  headerResizeObserver.observe(siteHeader);
  headerResizeObserver.observe(siteMenu);
}

if (typeof reducedMotionQuery.addEventListener === 'function') {
  reducedMotionQuery.addEventListener('change', onReducedMotionChange);
} else if (typeof reducedMotionQuery.addListener === 'function') {
  reducedMotionQuery.addListener(onReducedMotionChange);
}

preloadFrames();
