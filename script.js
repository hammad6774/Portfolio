/* ─── NAV (attach first so logo scroll always works) ─── */
const nav = document.getElementById('nav');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const logo = document.querySelector('.logo');
window.__navReady = true;

/* ─── MOBILE MENU + SCROLL LOCK ───
   iOS Safari still scrolls the page behind an overlay when only overflow:hidden is set,
   so the body is fixed in place at the current offset and the offset is restored on close. */
let menuLockedY = 0;
let menuScrollLocked = false;
const mobileNavMq = window.matchMedia('(max-width: 900px)');

function syncNavHeight() {
    if (!nav) return;
    document.documentElement.style.setProperty('--nav-h', Math.round(nav.getBoundingClientRect().height) + 'px');
}

function isMobileMenuOpen() {
    return !!(navLinks && navLinks.classList.contains('active'));
}

function lockBodyScroll() {
    if (menuScrollLocked || !mobileNavMq.matches) return;
    menuLockedY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    menuScrollLocked = true;
    document.body.style.top = `-${menuLockedY}px`;
    document.documentElement.classList.add('menu-open');
    document.body.classList.add('menu-open');
}

function unlockBodyScroll(restore) {
    document.documentElement.classList.remove('menu-open');
    document.body.classList.remove('menu-open');
    if (!menuScrollLocked) return;
    menuScrollLocked = false;
    document.body.style.top = '';
    if (restore) {
        const html = document.documentElement;
        const prev = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';
        window.scrollTo(0, menuLockedY);
        html.style.scrollBehavior = prev;
    }
}

function openMobileMenu() {
    if (!menuToggle || !navLinks) return;
    syncNavHeight();
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    navLinks.classList.add('active');
    lockBodyScroll();
}

function closeMobileMenu(restoreScroll = true) {
    if (menuToggle) {
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
    }
    if (navLinks) navLinks.classList.remove('active');
    unlockBodyScroll(restoreScroll);
}

function scrollToTop() {
    const wasLocked = menuScrollLocked;
    const lockedY = menuLockedY;
    closeMobileMenu();
    const root = document.scrollingElement || document.documentElement;
    const start = wasLocked ? lockedY : (window.scrollY || root.scrollTop || document.body.scrollTop || 0);
    if (start <= 0) return;

    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650;
    if (duration === 0) {
        root.scrollTop = 0;
        document.body.scrollTop = 0;
        window.scrollTo(0, 0);
        return;
    }

    const startTime = performance.now();
    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
    function step(now) {
        const elapsed = Math.min((now - startTime) / duration, 1);
        const next = Math.round(start * (1 - easeOutCubic(elapsed)));
        root.scrollTop = next;
        document.body.scrollTop = next;
        window.scrollTo(0, next);
        if (elapsed < 1) requestAnimationFrame(step);
        else {
            root.scrollTop = 0;
            document.body.scrollTop = 0;
            window.scrollTo(0, 0);
        }
    }
    requestAnimationFrame(step);
}

if (logo) {
    logo.addEventListener('click', e => {
        e.preventDefault();
        scrollToTop();
    });
}

if (nav) {
    addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 50), { passive: true });
}

const secs = document.querySelectorAll('#about, #skills, #experience, #projects, #certifications, #education, #contact');
const links = document.querySelectorAll('.nav-links a');
addEventListener('scroll', () => {
    let cur2 = '';
    if (scrollY > 100) {
        secs.forEach(s => { if (scrollY >= s.offsetTop - 200) cur2 = s.id });
    }
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur2));
}, { passive: true });

if (menuToggle && navLinks) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.addEventListener('click', () => {
        if (isMobileMenuOpen()) closeMobileMenu();
        else openMobileMenu();
    });
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            // Restore the locked position first; the browser then performs the
            // anchor jump (or opens the resume PDF in a new tab).
            closeMobileMenu();
        });
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && isMobileMenuOpen()) {
            closeMobileMenu();
            menuToggle.focus({ preventScroll: true });
        }
    });
    const onNavBreakpointChange = () => {
        syncNavHeight();
        if (!mobileNavMq.matches && isMobileMenuOpen()) closeMobileMenu();
    };
    if (mobileNavMq.addEventListener) mobileNavMq.addEventListener('change', onNavBreakpointChange);
    else mobileNavMq.addListener(onNavBreakpointChange);
    addEventListener('resize', syncNavHeight);
    addEventListener('orientationchange', syncNavHeight);
}

syncNavHeight();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── BOOT SCREEN ─── */
const boot = document.getElementById('boot');
if (boot) {
    if (reduceMotion) {
        boot.remove();
    } else {
        const delays = [0, 300, 600, 900, 1200];
        delays.forEach((d, i) => {
            setTimeout(() => document.getElementById('bl' + i)?.classList.add('show'), d);
        });
        const bootBar = document.getElementById('boot-bar');
        if (bootBar) bootBar.style.width = '100%';
        setTimeout(() => {
            boot.classList.add('out');
            setTimeout(() => boot.remove(), 600);
        }, 2100);
    }
}

/* ─── MATRIX ─── */
const canvas = document.getElementById('mtx');
if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
        function resizeMtx() { canvas.width = innerWidth; canvas.height = innerHeight }
        resizeMtx(); addEventListener('resize', resizeMtx);
        const CHARS = '01アイウエオカサシ<>/\\|{}#@!';
        let cols, drops;
        function initMtx() {
            cols = Math.floor(canvas.width / 16);
            drops = Array.from({ length: cols }, () => Math.random() * -80);
        }
        initMtx(); addEventListener('resize', initMtx);
        function drawMtx() {
            ctx.fillStyle = 'rgba(6,12,24,.07)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.font = '13px JetBrains Mono';
            drops.forEach((y, i) => {
                const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
                const bright = y < 4;
                ctx.fillStyle = bright ? 'rgba(0,204,255,.85)' : 'rgba(0,204,255,.13)';
                ctx.fillText(ch, i * 16, y * 16);
                if (y * 16 > canvas.height && Math.random() > .975) drops[i] = 0;
                drops[i] += .45;
            });
        }
        setInterval(drawMtx, 45);
    }
}

/* ─── CURSOR ─── */
const cur = document.getElementById('cur');
const ring = document.getElementById('cur-ring');
if (cur && ring && !reduceMotion) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cur.style.transform = `translate(${mx - 3.5}px,${my - 3.5}px)` });
    (function anim() { rx += (mx - rx) * .12; ry += (my - ry) * .12; ring.style.transform = `translate(${rx - 14}px,${ry - 14}px)`; requestAnimationFrame(anim) })();
    document.querySelectorAll('a,button,.sk-card,.proj,.stat,.cert').forEach(el => {
        el.addEventListener('mouseenter', () => { ring.style.width = '42px'; ring.style.height = '42px'; ring.style.borderColor = 'rgba(0,204,255,.8)' });
        el.addEventListener('mouseleave', () => { ring.style.width = '28px'; ring.style.height = '28px'; ring.style.borderColor = 'rgba(0,204,255,.5)' });
    });
}

/* ─── TYPEWRITER ─── */
const roles = ['CS Undergraduate', 'Aspiring DevOps Engineer', 'Linux Enthusiast', 'Python Automator', 'WordPress Developer'];
let ri = 0, ci = 0, del = false;
const tel = document.getElementById('typed');
function type() {
    if (!tel) return;
    const w = roles[ri];
    tel.textContent = w.substring(0, del ? ci - 1 : ci + 1);
    del ? ci-- : ci++;
    if (!del && ci === w.length) setTimeout(() => del = true, 2000);
    else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length }
    setTimeout(type, del ? 60 : 105);
}
if (tel && reduceMotion) tel.textContent = roles[1];
else if (tel) setTimeout(type, 2400);

/* ─── SCROLL REVEAL ─── */
const revealEls = document.querySelectorAll('.fu');
if (reduceMotion) {
    revealEls.forEach(el => el.classList.add('vis'));
} else {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis') });
    }, { threshold: .1 });
    revealEls.forEach(el => obs.observe(el));
}

/* ─── SKILL BARS ─── */
const skillFills = document.querySelectorAll('.sk-fill');
if (reduceMotion) {
    skillFills.forEach(b => { b.style.width = b.dataset.pct + '%'; });
} else {
    const barObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.style.width = e.target.dataset.pct + '%';
                barObs.unobserve(e.target);
            }
        });
    }, { threshold: .5 });
    skillFills.forEach(b => barObs.observe(b));
}

/* ─── STATS COUNTER ─── */
function countUp(el) {
    const target = parseInt(el.dataset.count);
    const suf = el.dataset.suffix || '';
    if (!target) return;
    const dur = 1400; const start = performance.now();
    (function update(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + suf;
        if (p < 1) requestAnimationFrame(update);
    })(start);
}
const counters = document.querySelectorAll('[data-count]');
if (reduceMotion) {
    counters.forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
} else {
    const counterObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting && e.target.dataset.count) {
                countUp(e.target); counterObs.unobserve(e.target);
            }
        });
    }, { threshold: .8 });
    counters.forEach(el => counterObs.observe(el));
}

/* ─── STATUS BAR TIME ─── */
function updateTime() {
    const t = new Date().toLocaleTimeString('en-US', { hour12: false });
    const el = document.getElementById('sbar-time');
    if (el) { el.innerHTML = `<span class="sb-acc">TIME:</span> ${t}` }
}
updateTime(); setInterval(updateTime, 1000);

/* ─── HERO SCROLL INDICATOR: never overlap hero buttons/text ─── */
(function () {
    const hint = document.querySelector('.scroll-hint');
    const hero = document.getElementById('hero');
    if (!hint || !hero) return;
    const MIN_GAP = 16;
    const targets = hero.querySelectorAll('.hero-cta a, .eyebrow, .hero-name, .hero-role, .hero-desc');
    let queued = false;
    function check() {
        queued = false;
        hint.classList.remove('scroll-hint-clash');
        if (getComputedStyle(hint).display === 'none') return; // already hidden by a media query
        const h = hint.getBoundingClientRect();
        if (!h.width || !h.height) return;
        for (const el of targets) {
            const t = el.getBoundingClientRect();
            if (!t.width || !t.height) continue;
            const clashX = h.left < t.right + MIN_GAP && t.left < h.right + MIN_GAP;
            const clashY = h.top < t.bottom + MIN_GAP && t.top < h.bottom + MIN_GAP;
            if (clashX && clashY) {
                hint.classList.add('scroll-hint-clash');
                return;
            }
        }
    }
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(check);
    }
    addEventListener('resize', schedule);
    addEventListener('orientationchange', schedule);
    addEventListener('load', schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    // Hero elements fade up (translateY) during the first ~2s; re-check once they settle.
    [600, 1600, 2600, 3600].forEach(d => setTimeout(schedule, d));
    schedule();
})();
