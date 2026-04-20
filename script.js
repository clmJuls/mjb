const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

function closeMenu() {
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
}

if (hamburger) {
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
}

document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', (e) => { if (!e.target.closest('.navbar')) closeMenu(); });

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    navbar.style.boxShadow = window.scrollY > 100
        ? '0 2px 20px rgba(0, 0, 0, 0.15)'
        : '0 2px 10px rgba(0, 0, 0, 0.05)';
    updateActiveLink();
});

function updateActiveLink() {
    const sections = document.querySelectorAll('section');
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 200) current = section.getAttribute('id');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href').slice(1) === current);
    });
}

const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    });
}

function typewriter(element, texts, speed = 80) {
    let textIndex = 0, charIndex = 0, deleting = false;
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    element.appendChild(cursor);

    function type() {
        const current = texts[textIndex];
        if (!deleting) {
            cursor.insertAdjacentText('beforebegin', current[charIndex]);
            charIndex++;
            if (charIndex === current.length) {
                deleting = true;
                setTimeout(type, 1800);
                return;
            }
        } else {
            element.childNodes[0]?.remove();
            charIndex--;
            if (charIndex === 0) {
                deleting = false;
                textIndex = (textIndex + 1) % texts.length;
            }
        }
        setTimeout(type, deleting ? speed / 2 : speed);
    }
    type();
}

function initProjectSlider() {
    const track = document.querySelector('.slider-track');
    const viewport = document.querySelector('.slider-viewport');
    const dotsContainer = document.querySelector('.slider-dots');
    if (!track) return;

    const origCards = Array.from(track.querySelectorAll('.project-card'));
    const total = origCards.length;
    const GAP = 24;
    const SPEED = 1.2;

    track.innerHTML = '';

    const cloneEnd1 = origCards[total - 2].cloneNode(true);
    const cloneEnd2 = origCards[total - 1].cloneNode(true);
    const cloneStart1 = origCards[0].cloneNode(true);
    const cloneStart2 = origCards[1].cloneNode(true);

    track.appendChild(cloneEnd1);
    track.appendChild(cloneEnd2);
    origCards.forEach(c => track.appendChild(c));
    track.appendChild(cloneStart1);
    track.appendChild(cloneStart2);

    const allCards = Array.from(track.querySelectorAll('.project-card'));
    const PREPEND = 2;

    origCards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', `Go to project ${i + 1}`);
        dotsContainer.appendChild(dot);
    });
    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

    let offset = 0;
    let rafId;
    let paused = false;
    let isDragging = false;
    let dragStartX = 0;

    function cw() {
        return allCards[PREPEND].getBoundingClientRect().width + GAP;
    }

    function applyOffset(val, smooth = false) {
        track.style.transition = smooth ? 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none';
        track.style.transform = `translateX(${-val}px)`;
        offset = val;
    }

    function initOffset() {
        const cardW = cw();
        const viewW = viewport.offsetWidth;
        offset = PREPEND * cardW + cardW / 2 - viewW / 2;
        applyOffset(offset);
        updateActive();
    }

    function wrap() {
        const cardW = cw();
        const loopW = total * cardW;
        if (offset >= (PREPEND + total) * cardW - viewport.offsetWidth / 2) {
            offset -= loopW;
            applyOffset(offset);
        }
        if (offset < (PREPEND - total) * cardW + viewport.offsetWidth / 2) {
            offset += loopW;
            applyOffset(offset);
        }
    }

    function updateActive() {
        const cardW = cw();
        const viewCenter = offset + viewport.offsetWidth / 2;
        let closest = 0, minDist = Infinity;
        allCards.forEach((c, i) => {
            const center = i * cardW + cardW / 2;
            const dist = Math.abs(center - viewCenter);
            if (dist < minDist) { minDist = dist; closest = i; }
        });
        const activeOrig = ((closest - PREPEND) % total + total) % total;
        allCards.forEach((c, i) => {
            const origIdx = ((i - PREPEND) % total + total) % total;
            c.classList.toggle('active', origIdx === activeOrig);
        });
        dots.forEach((d, i) => d.classList.toggle('active', i === activeOrig));
    }

    function loop() {
        if (!paused) {
            offset += SPEED;
            applyOffset(offset);
            wrap();
            updateActive();
        }
        rafId = requestAnimationFrame(loop);
    }

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            const cardW = cw();
            const target = (PREPEND + i) * cardW + cardW / 2 - viewport.offsetWidth / 2;
            applyOffset(target, true);
            updateActive();
        });
    });

    viewport.addEventListener('mouseenter', () => { paused = true; });
    viewport.addEventListener('mouseleave', () => { paused = false; });

    viewport.addEventListener('mousedown', e => {
        isDragging = true; dragStartX = e.clientX; paused = true;
        track.style.transition = 'none';
    });
    window.addEventListener('mousemove', e => {
        if (!isDragging) return;
        offset -= (e.clientX - dragStartX) * 0.8;
        dragStartX = e.clientX;
        applyOffset(offset); wrap(); updateActive();
    });
    window.addEventListener('mouseup', () => {
        if (isDragging) { isDragging = false; paused = false; }
    });

    let touchX = 0;
    viewport.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; paused = true; }, { passive: true });
    viewport.addEventListener('touchmove', e => {
        offset -= (e.touches[0].clientX - touchX) * 0.8;
        touchX = e.touches[0].clientX;
        applyOffset(offset); wrap(); updateActive();
    }, { passive: true });
    viewport.addEventListener('touchend', () => { paused = false; });

    window.addEventListener('resize', () => { cancelAnimationFrame(rafId); initOffset(); loop(); });

    initOffset();
    loop();
}

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });

function initReveal() {
    document.querySelectorAll('.skill-category, .about-text p').forEach((el, i) => {
        el.classList.add('reveal');
        el.style.transitionDelay = `${(i % 3) * 0.12}s`;
        revealObserver.observe(el);
    });
}

function initGalaxy() {
    const canvas = document.getElementById('galaxy-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();

    const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
    const isMobile = window.innerWidth < 768;

    const STAR_COLORS = [
        [255, 255, 255],
        [180, 210, 255],
        [200, 180, 255],
        [150, 220, 255],
        [255, 240, 200],
    ];

    class Star {
        constructor() { this.init(); }
        init() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.6 + 0.2;
            this.baseOpacity = Math.random() * 0.6 + 0.3;
            this.opacity = this.baseOpacity;
            this.twinkleSpeed = Math.random() * 0.02 + 0.005;
            this.twinkleDir = Math.random() > 0.5 ? 1 : -1;
            this.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
            this.vx = (Math.random() - 0.5) * 0.08;
            this.vy = (Math.random() - 0.5) * 0.08;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
            this.opacity += this.twinkleSpeed * this.twinkleDir;
            if (this.opacity >= this.baseOpacity + 0.25 || this.opacity <= this.baseOpacity - 0.25) this.twinkleDir *= -1;
            this.opacity = Math.max(0.05, Math.min(1, this.opacity));
        }
        draw() {
            const [r, g, b] = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r},${g},${b},${this.opacity})`;
            ctx.fill();
            if (this.size > 1.2) {
                const glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
                glow.addColorStop(0, `rgba(${r},${g},${b},${this.opacity * 0.4})`);
                glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();
            }
        }
    }

    class Nebula {
        constructor() { this.init(); }
        init() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.radius = Math.random() * 140 + 60;
            this.vx = (Math.random() - 0.5) * 0.05;
            this.vy = (Math.random() - 0.5) * 0.05;
            const palettes = [[80,60,180],[30,80,180],[60,20,120],[20,100,160]];
            this.color = palettes[Math.floor(Math.random() * palettes.length)];
            this.opacity = Math.random() * 0.07 + 0.02;
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            if (this.x < -this.radius) this.x = canvas.width + this.radius;
            if (this.x > canvas.width + this.radius) this.x = -this.radius;
            if (this.y < -this.radius) this.y = canvas.height + this.radius;
            if (this.y > canvas.height + this.radius) this.y = -this.radius;
        }
        draw() {
            const [r, g, b] = this.color;
            const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
            grad.addColorStop(0, `rgba(${r},${g},${b},${this.opacity})`);
            grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
        }
    }

    class ShootingStar {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width * 0.7;
            this.y = Math.random() * canvas.height * 0.4;
            this.len = Math.random() * 120 + 60;
            this.speed = Math.random() * 8 + 6;
            this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.3;
            this.opacity = 0;
            this.fadeIn = true;
            this.active = false;
            this.timer = Math.random() * 400 + 200;
        }
        update() {
            if (!this.active) { this.timer--; if (this.timer <= 0) this.active = true; return; }
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
            if (this.fadeIn) { this.opacity += 0.08; if (this.opacity >= 1) this.fadeIn = false; }
            else this.opacity -= 0.04;
            if (this.opacity <= 0 || this.x > canvas.width || this.y > canvas.height) this.reset();
        }
        draw() {
            if (!this.active || this.opacity <= 0) return;
            const tx = this.x - Math.cos(this.angle) * this.len;
            const ty = this.y - Math.sin(this.angle) * this.len;
            const grad = ctx.createLinearGradient(tx, ty, this.x, this.y);
            grad.addColorStop(0, `rgba(255,255,255,0)`);
            grad.addColorStop(1, `rgba(255,255,255,${this.opacity})`);
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = grad; ctx.lineWidth = 1.5; ctx.stroke();
        }
    }

    function drawConstellations(stars) {
        const maxDist = 100;
        for (let i = 0; i < stars.length; i++) {
            for (let j = i + 1; j < stars.length; j++) {
                const dx = stars[i].x - stars[j].x;
                const dy = stars[i].y - stars[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < maxDist) {
                    ctx.beginPath();
                    ctx.moveTo(stars[i].x, stars[i].y);
                    ctx.lineTo(stars[j].x, stars[j].y);
                    ctx.strokeStyle = `rgba(150,180,255,${0.12 * (1 - dist / maxDist)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    class LightOrb {
        constructor() { this.init(); }
        init() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.radius = Math.random() * 100 + 50;
            this.vx = (Math.random() - 0.5) * 0.2;
            this.vy = (Math.random() - 0.5) * 0.15;
            const palettes = [
                [255, 180, 50],
                [255, 130, 40],
                [80, 160, 255],
                [160, 210, 255],
                [255, 210, 120],
            ];
            this.color = palettes[Math.floor(Math.random() * palettes.length)];
            this.baseOpacity = Math.random() * 0.22 + 0.12;
            this.opacity = this.baseOpacity;
            this.pulseSpeed = Math.random() * 0.008 + 0.003;
            this.pulseDir = 1;
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            if (this.x < -this.radius) this.x = canvas.width + this.radius;
            if (this.x > canvas.width + this.radius) this.x = -this.radius;
            if (this.y < -this.radius) this.y = canvas.height + this.radius;
            if (this.y > canvas.height + this.radius) this.y = -this.radius;
            this.opacity += this.pulseSpeed * this.pulseDir;
            if (this.opacity > this.baseOpacity + 0.08 || this.opacity < this.baseOpacity - 0.06) this.pulseDir *= -1;
        }
        draw() {
            const [r, g, b] = this.color;
            const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
            grad.addColorStop(0, `rgba(${r},${g},${b},${this.opacity})`);
            grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
        }
    }

    class Pollen {
        constructor() { this.init(); }
        init() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = -Math.random() * 0.5 - 0.15;
            this.baseOpacity = Math.random() * 0.55 + 0.35;
            this.opacity = this.baseOpacity;
            this.twinkleSpeed = Math.random() * 0.015 + 0.005;
            this.twinkleDir = 1;
            const colors = [[255,190,60],[180,220,255],[255,160,80],[120,200,255],[255,230,100]];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vx += (Math.random() - 0.5) * 0.02;
            this.vx = Math.max(-0.6, Math.min(0.6, this.vx));
            if (this.y < -10) { this.y = canvas.height + 10; this.x = Math.random() * canvas.width; }
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            this.opacity += this.twinkleSpeed * this.twinkleDir;
            if (this.opacity > this.baseOpacity + 0.2 || this.opacity < 0.15) this.twinkleDir *= -1;
        }
        draw() {
            const [r, g, b] = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r},${g},${b},${this.opacity})`;
            ctx.fill();
            const glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
            glow.addColorStop(0, `rgba(${r},${g},${b},${this.opacity * 0.5})`);
            glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
            ctx.fillStyle = glow;
            ctx.fill();
        }
    }

    class Sunbeam {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
            this.y = -80;
            this.len = Math.random() * 300 + 150;
            this.width = Math.random() * 50 + 20;
            this.angle = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
            this.speed = Math.random() * 0.4 + 0.15;
            this.opacity = 0;
            this.maxOpacity = Math.random() * 0.1 + 0.05;
            this.fadeIn = true;
            this.active = false;
            this.timer = Math.random() * 400 + 150;
        }
        update() {
            if (!this.active) { this.timer--; if (this.timer <= 0) this.active = true; return; }
            this.y += this.speed;
            if (this.fadeIn) { this.opacity += 0.003; if (this.opacity >= this.maxOpacity) this.fadeIn = false; }
            else this.opacity -= 0.0015;
            if (this.opacity <= 0 || this.y > canvas.height + this.len) this.reset();
        }
        draw() {
            if (!this.active || this.opacity <= 0) return;
            const ex = this.x + Math.cos(this.angle) * this.len;
            const ey = this.y + Math.sin(this.angle) * this.len;
            const grad = ctx.createLinearGradient(this.x, this.y, ex, ey);
            grad.addColorStop(0, `rgba(255,220,80,0)`);
            grad.addColorStop(0.3, `rgba(255,220,80,${this.opacity})`);
            grad.addColorStop(1, `rgba(255,220,80,0)`);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(this.x - Math.sin(this.angle) * this.width / 2, this.y + Math.cos(this.angle) * this.width / 2);
            ctx.lineTo(this.x + Math.sin(this.angle) * this.width / 2, this.y - Math.cos(this.angle) * this.width / 2);
            ctx.lineTo(ex + Math.sin(this.angle) * this.width / 4, ey - Math.cos(this.angle) * this.width / 4);
            ctx.lineTo(ex - Math.sin(this.angle) * this.width / 4, ey + Math.cos(this.angle) * this.width / 4);
            ctx.closePath();
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.restore();
        }
    }

    const stars    = Array.from({ length: isMobile ? 80  : 220 }, () => new Star());
    const nebulae  = Array.from({ length: isMobile ? 3   : 7   }, () => new Nebula());
    const shooters = Array.from({ length: isMobile ? 1   : 3   }, () => new ShootingStar());
    const orbs     = Array.from({ length: isMobile ? 6   : 14  }, () => new LightOrb());
    const pollens  = Array.from({ length: isMobile ? 50  : 130 }, () => new Pollen());
    const beams    = Array.from({ length: isMobile ? 3   : 6   }, () => new Sunbeam());

    let animId;

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (isDark()) {
            ctx.fillStyle = 'rgba(4,4,18,0.3)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            nebulae.forEach(n => { n.update(); n.draw(); });
            drawConstellations(stars);
            stars.forEach(s => { s.update(); s.draw(); });
            shooters.forEach(s => { s.update(); s.draw(); });
        } else {
            orbs.forEach(o => { o.update(); o.draw(); });
            beams.forEach(b => { b.update(); b.draw(); });
            pollens.forEach(p => { p.update(); p.draw(); });
        }

        animId = requestAnimationFrame(animate);
    }

    animate();

    window.addEventListener('resize', () => {
        cancelAnimationFrame(animId);
        resize();
        animate();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    updateActiveLink();
    initReveal();
    initProjectSlider();
    initGalaxy();

    const subtitle = document.querySelector('.hero-subtitle');
    if (subtitle) {
        subtitle.textContent = '';
        typewriter(subtitle, [
            'Web Developer',
            'Front-End Specialist',
            'Back-End Developer',
            'Full-Stack Engineer'
        ]);
    }
});
