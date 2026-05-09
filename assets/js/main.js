const API = 'api';

const buildCards = [
    {
        num: '01',
        title: 'End-to-End System Building',
        desc: 'Turning ideas into working software systems with clear structure and real-world constraints.',
        tags: ['Next.js', 'Node.js', 'PostgreSQL', 'MongoDB'],
    },
    {
        num: '02',
        title: 'Backend & API Design',
        desc: 'Designing APIs, authentication flows, and service boundaries that stay maintainable as projects grow.',
        tags: ['Node.js', 'Express', 'REST APIs', 'JWT'],
    },
    {
        num: '03',
        title: 'Frontend Engineering',
        desc: 'Building clean, fast, and responsive interfaces using component-driven architecture.',
        tags: ['React', 'TypeScript', 'Tailwind CSS'],
    },
    {
        num: '04',
        title: 'Data & State Modeling',
        desc: 'Designing schemas, relationships, and application state with future complexity in mind.',
        tags: ['MongoDB', 'PostgreSQL', 'Prisma'],
    },
    {
        num: '05',
        title: 'Deployment & Delivery',
        desc: 'Shipping applications, handling hosting, and setting up basic CI/CD pipelines.',
        tags: ['Vercel', 'Docker', 'GitHub Actions'],
    },
    {
        num: '06',
        title: 'Product-Oriented Thinking',
        desc: 'Writing code with users, trade-offs, and long-term impact in mind.',
        tags: ['System Thinking', 'MVPs', 'Iteration'],
    },
];

const toolbarItems = [
    { icon: 'fa-solid fa-envelope', label: 'Email', href: 'mailto:hello@example.com' },
    { icon: 'fa-solid fa-phone', label: 'Phone', href: 'tel:+1234567890' },
    { icon: 'fab fa-linkedin-in', label: 'LinkedIn', href: 'https://linkedin.com' },
    { icon: 'fab fa-github', label: 'GitHub', href: 'https://github.com' },
    { icon: 'fab fa-instagram', label: 'Instagram', href: 'https://instagram.com' },
    { icon: 'fa-solid fa-file-lines', label: 'Resume', href: '#' },
    { icon: 'fa-solid fa-briefcase', label: 'Portfolio', href: '#' },
];

// ==================== LOADING SCREEN ====================
const initLoading = () => {
    const overlay = document.getElementById('loadingOverlay');
    const avatar = document.getElementById('loadingAvatar');
    const percentEl = document.getElementById('loadingPercent');
    let progress = 0;

    percentEl.classList.add('show');

    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 6) + 3;
        if (progress > 100) progress = 100;
        percentEl.textContent = progress + '%';

        if (progress >= 30) avatar.classList.add('loaded');

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                overlay.classList.add('hidden');
                document.body.style.overflow = '';
                initHeroAnimations();
                initBuildSection();
                initToolbar();
            }, 400);
        }
    }, 80);
};

// ==================== HERO ANIMATIONS ====================
const initHeroAnimations = () => {
    const heroIds = [
        'heroName', 'heroTitle', 'heroBio', 'heroTagline', 'heroCta',
        'mobileName', 'mobileBio', 'mobileTagline', 'mobileCta',
    ];

    const watermark = document.querySelector('.watermark-text');
    if (watermark) setTimeout(() => watermark.classList.add('visible'), 100);

    heroIds.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) {
            setTimeout(() => el.classList.add('visible'), 300 + i * 150);
        }
    });
};

// ==================== BUILD SECTION ====================
const createBuildCard = (card) => {
    const div = document.createElement('div');
    div.className = 'build-card entering';
    div.dataset.index = card.num - 1;
    div.innerHTML = `
        <div class="build-card-inner">
            <div>
                <div class="card-number">${card.num}</div>
                <h3 class="card-title">${card.title}</h3>
                <p class="card-desc">${card.desc}</p>
            </div>
            <div class="card-tags">
                ${card.tags.map(t => `<span class="card-tag">${t}</span>`).join('')}
            </div>
        </div>
    `;
    return div;
};

const initBuildSection = () => {
    const desktopTrack = document.getElementById('buildTrack');
    const mobileContainer = document.getElementById('buildMobile');

    // Desktop
    if (desktopTrack) {
        const inner = document.createElement('div');
        inner.className = 'build-track-inner';

        buildCards.forEach(card => {
            inner.appendChild(createBuildCard(card));
        });

        desktopTrack.appendChild(inner);
        initDesktopScroll(inner);
        initCardTilt(inner);
    }

    // Mobile
    if (mobileContainer) {
        buildCards.forEach((card, i) => {
            const el = createBuildCard(card);
            el.style.top = `calc(10vh + ${i * 20}px)`;
            el.style.zIndex = i;
            mobileContainer.appendChild(el);
        });
        initMobileStack();
    }

    // Observe build header for entrance animation
    const header = document.querySelector('.build-header');
    if (header) {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                header.querySelector('.build-title')?.classList.add('visible');
                header.querySelector('.build-subtitle')?.classList.add('visible');
                observer.disconnect();
            }
        }, { threshold: 0.1 });
        observer.observe(header);
    }
};

// Desktop: horizontal scroll on 300vh section
const initDesktopScroll = (container) => {
    const section = container.closest('.build-desktop');
    if (!section) return;

    const getMaxTranslate = () => {
        const total = container.scrollWidth;
        return Math.max(0, total - window.innerWidth + 48);
    };

    const onScroll = () => {
        const rect = section.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        const progress = scrollable > 0 ? Math.max(0, Math.min(1, -rect.top / scrollable)) : 0;
        const maxTranslate = getMaxTranslate();
        container.style.transform = `translateX(${-progress * maxTranslate}px)`;

        const cards = container.querySelectorAll('.build-card');
        const vpCenter = window.innerWidth / 2;
        cards.forEach(card => {
            const cr = card.getBoundingClientRect();
            const c = cr.left + cr.width / 2;
            if (Math.abs(c - vpCenter) < 700) {
                card.classList.remove('entering');
                card.classList.add('entered');
            }
        });
    };

    window.addEventListener('scroll', onScroll);
    window.addEventListener('resize', onScroll);
    setTimeout(onScroll, 100);
};

// Desktop: 3D tilt on hover
const initCardTilt = (container) => {
    container.querySelectorAll('.build-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const rx = ((y - cy) / cy) * -8;
            const ry = ((x - cx) / cx) * 8;
            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
            card.style.setProperty('--mouse-x', x + 'px');
            card.style.setProperty('--mouse-y', y + 'px');
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        });
    });
};

// Mobile: sticky card stack
const initMobileStack = () => {
    const cards = document.querySelectorAll('#buildMobile .build-card');

    const onScroll = () => {
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const top = rect.top;
            const wh = window.innerHeight;

            if (top < wh - 80 && top > -rect.height * 0.8) {
                card.classList.remove('entering');
                card.classList.add('active');
                card.classList.add('entered');
            } else if (top >= wh - 80) {
                card.classList.remove('active');
                card.classList.add('entering');
            } else {
                card.classList.remove('active');
                card.classList.add('entered');
            }
        });
    };

    window.addEventListener('scroll', onScroll);
    setTimeout(onScroll, 200);
};

// ==================== BOTTOM TOOLBAR ====================
const initToolbar = () => {
    const container = document.getElementById('toolbarInner');
    if (!container) return;

    container.innerHTML = toolbarItems.map(item => `
        <a href="${item.href}" class="toolbar-btn" title="${item.label}" target="_blank" rel="noopener noreferrer">
            <i class="${item.icon}"></i>
        </a>
    `).join('');

    setTimeout(() => {
        document.getElementById('bottomToolbar')?.classList.add('visible');
    }, 1200);
};

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.overflow = 'hidden';
    initLoading();
});
