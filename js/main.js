/**
 * 主JavaScript文件 - 包含通用功能和页面初始化
 */

let deferredPwaPrompt = null;

document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initBackToTop();
    initParticles();
    initCounters();
    initMusicToggle();
    registerServiceWorker();
    initPWA();
    initAccessibility();
    initKeyboardNavigation();
    initLanguageSwitch();
});

/**
 * 节流函数
 */
function throttle(fn, delay) {
    let lastCall = 0;
    return function(...args) {
        const now = Date.now();
        if (now - lastCall >= delay) {
            lastCall = now;
            fn.apply(this, args);
        }
    };
}

/**
 * 初始化导航菜单交互，包括移动端菜单切换
 */
function initNavigation() {
    const handleScroll = throttle(function() {
        updateActiveMenuItem();
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });

    document.querySelectorAll('.hero-nav-btn[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();

            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 20,
                    behavior: 'smooth'
                });
            }
        });
    });

    updateActiveMenuItem();
}

/**
 * 更新当前活动菜单项
 */
function updateActiveMenuItem() {
    const sections = document.querySelectorAll('section[id]');
    const navBtns = document.querySelectorAll('.hero-nav-btn');

    let currentSection = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - 100) {
            currentSection = '#' + section.getAttribute('id');
        }
    });

    navBtns.forEach(btn => {
        btn.style.background = '';
        if (btn.getAttribute('href') === currentSection) {
            btn.style.background = 'rgba(255,255,255,0.25)';
        }
    });
}

/**
 * 初始化返回顶部按钮
 */
function initBackToTop() {
    const backTop = document.getElementById('back-top');
    if (!backTop) return;

    const handleScroll = throttle(function() {
        backTop.classList.toggle('visible', window.scrollY > 300);
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });

    backTop.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/**
 * 初始化粒子背景（移动端减少粒子数量以提升性能）
 */
function initParticles() {
    if (typeof particlesJS === 'undefined' || !document.getElementById('particles-js')) {
        return;
    }

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    particlesJS('particles-js', {
        particles: {
            number: { value: isMobile ? 35 : 80, density: { enable: true, value_area: 800 } },
            color: { value: '#ffffff' },
            opacity: { value: 0.5, random: false },
            size: { value: 3, random: true },
            line_linked: {
                enable: !isMobile,
                distance: 150,
                color: '#ffffff',
                opacity: 0.4,
                width: 1
            },
            move: {
                enable: true,
                speed: isMobile ? 1 : 2,
                direction: 'none',
                random: false,
                straight: false,
                out_mode: 'out',
                bounce: false
            }
        },
        interactivity: {
            detect_on: 'canvas',
            events: {
                onhover: { enable: !isMobile, mode: 'grab' },
                onclick: { enable: !isMobile, mode: 'push' },
                resize: true
            }
        },
        retina_detect: true
    });
}

/**
 * 初始化数字计数动画（支持百分比等特殊格式）
 */
function initCounters() {
    const counters = document.querySelectorAll('.count');

    counters.forEach(counter => {
        const rawText = counter.textContent.trim();
        const dataValue = counter.dataset.value;
        const prefix = counter.dataset.prefix || '';
        const suffix = counter.dataset.suffix || '';

        let target;
        let isDecimal = false;

        if (dataValue !== undefined) {
            target = parseFloat(dataValue);
            isDecimal = dataValue.includes('.');
        } else {
            target = parseInt(rawText.replace(/[^\d]/g, ''), 10);
        }

        if (isNaN(target)) return;

        counter.textContent = prefix + '0' + suffix;

        const updateCounter = () => {
            const current = parseFloat(counter.textContent.replace(/[^\d.]/g, '')) || 0;
            const increment = target / 60;

            if (current < target) {
                const next = Math.min(current + increment, target);
                const display = isDecimal ? next.toFixed(1) : Math.ceil(next);
                counter.textContent = prefix + display + suffix;
                requestAnimationFrame(updateCounter);
            } else {
                const final = isDecimal ? target.toFixed(1) : target;
                counter.textContent = prefix + final + suffix;
            }
        };

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                updateCounter();
                observer.disconnect();
            }
        }, { threshold: 0.5 });

        observer.observe(counter);
    });
}

/**
 * 背景音乐开关（用户主动触发，符合浏览器自动播放策略）
 */
function initMusicToggle() {
    const audio = document.getElementById('bgMusic');
    const toggle = document.getElementById('music-toggle');
    if (!audio || !toggle) return;

    audio.volume = 0.3;

    toggle.addEventListener('click', function() {
        if (audio.paused) {
            audio.play().then(() => {
                toggle.classList.add('playing');
                toggle.setAttribute('aria-label', '暂停背景音乐');
                toggle.title = '暂停背景音乐';
            }).catch(() => {
                toggle.setAttribute('aria-label', '无法播放音乐');
            });
        } else {
            audio.pause();
            toggle.classList.remove('playing');
            toggle.setAttribute('aria-label', '播放背景音乐');
            toggle.title = '播放背景音乐';
        }
    });
}

/**
 * 语言切换功能（预留接口）
 */
function initLanguageSwitch() {
    // 语言切换功能已移除（随白色导航栏一起删除）
}

/**
 * 注册 Service Worker
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('/sw.js')
                .then(function(registration) {
                    console.log('Service Worker 注册成功:', registration.scope);
                })
                .catch(function(error) {
                    console.log('Service Worker 注册失败:', error);
                });
        });
    }
}

/**
 * 初始化 PWA 功能
 */
function initPWA() {
    window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
        deferredPwaPrompt = e;
        showInstallButton();
    });

    window.addEventListener('appinstalled', function() {
        hideInstallButton();
        deferredPwaPrompt = null;
    });

    if (window.matchMedia('(display-mode: standalone)').matches) {
        document.body.classList.add('pwa-mode');
    }
}

function showInstallButton() {
    if (document.getElementById('install-pwa-btn')) return;

    const installButton = document.createElement('button');
    installButton.id = 'install-pwa-btn';
    installButton.textContent = '📱 安装应用';
    installButton.className = 'install-pwa-btn';
    installButton.type = 'button';

    installButton.addEventListener('click', function() {
        if (!deferredPwaPrompt) return;

        deferredPwaPrompt.prompt();
        deferredPwaPrompt.userChoice.then(function(choiceResult) {
            deferredPwaPrompt = null;
            if (choiceResult.outcome === 'accepted') {
                hideInstallButton();
            }
        });
    });

    document.body.appendChild(installButton);
}

function hideInstallButton() {
    const installButton = document.getElementById('install-pwa-btn');
    if (installButton) {
        installButton.remove();
    }
}

/**
 * 键盘导航支持
 */
function initKeyboardNavigation() {
    document.querySelectorAll('button:not([type]), button[type="button"]').forEach(btn => {
        if (!btn.getAttribute('type')) {
            btn.setAttribute('type', 'button');
        }
    });
}

/**
 * 无障碍功能
 */
function initAccessibility() {
    const skipLink = document.createElement('a');
    skipLink.href = '#home';
    skipLink.textContent = '跳转到主内容';
    skipLink.className = 'skip-link';
    document.body.insertBefore(skipLink, document.body.firstChild);

    const hero = document.querySelector('#home');
    if (hero) {
        hero.setAttribute('role', 'main');
        hero.setAttribute('tabindex', '-1');
    }

    const nav = document.querySelector('.hero-nav');
    if (nav) {
        nav.setAttribute('role', 'navigation');
        nav.setAttribute('aria-label', '主导航菜单');
    }
}
