document.addEventListener('DOMContentLoaded', () => {
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    /* ---------- 1. Año automático del footer ---------- */
    const yearSpan = $('#year');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();

    /* ---------- 2. Tema claro / oscuro ---------- */
    const root = document.documentElement;
    const themeToggle = $('#themeToggle');

    const savedTheme = (() => {
        try { return localStorage.getItem('cunitech-theme'); } catch { return null; }
    })();

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        root.setAttribute('data-theme', 'dark');
    }

    themeToggle?.addEventListener('click', () => {
        const isDark = root.getAttribute('data-theme') === 'dark';
        if (isDark) {
            root.removeAttribute('data-theme');
        } else {
            root.setAttribute('data-theme', 'dark');
        }
        try { localStorage.setItem('cunitech-theme', isDark ? 'light' : 'dark'); } catch {}
    });

    /* ---------- 3. Menú móvil ---------- */
    const menuBtn = $('#menuBtn');
    const navLinks = $('#navLinks');

    const closeMenu = () => {
        navLinks?.classList.remove('open');
        menuBtn?.setAttribute('aria-expanded', 'false');
    };

    menuBtn?.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
    });

    $$('.nav-link').forEach(link => link.addEventListener('click', closeMenu));

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav')) closeMenu();
    });

    /* ---------- 4. Scroll: progreso, navbar y botón "arriba" ---------- */
    const progress = $('#scrollProgress');
    const navbar = $('#navbar');
    const toTop = $('#toTop');

    const onScroll = () => {
        const scrollTop = window.scrollY;
        const height = document.documentElement.scrollHeight - window.innerHeight;
        if (progress && height > 0) progress.style.width = `${(scrollTop / height) * 100}%`;
        navbar?.classList.toggle('scrolled', scrollTop > 20);
        toTop?.classList.toggle('show', scrollTop > 600);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* ---------- 5. Enlace activo según la sección visible ---------- */
    const sections = $$('main section[id]');
    const links = $$('.nav-link');

    const setActiveLink = () => {
        if (!sections.length) return;

        const mid = window.scrollY + window.innerHeight * 0.4;
        let current = sections[0];

        sections.forEach(section => {
            if (section.offsetTop <= mid) current = section;
        });

        // Al llegar al final de la página, se marca la última sección
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
            current = sections[sections.length - 1];
        }

        links.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current.id}`);
        });
    };

    window.addEventListener('scroll', setActiveLink, { passive: true });
    window.addEventListener('resize', setActiveLink);
    setActiveLink();

    /* ---------- 6. Animación Fade In con Intersection Observer ---------- */
    const revealItems = $$('.reveal');

    if (!('IntersectionObserver' in window)) {
        revealItems.forEach(el => el.classList.add('visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        revealItems.forEach(el => revealObserver.observe(el));
    }

    /* ---------- 7. Contadores animados ---------- */
    const counters = $$('[data-count]');

    const animateCounter = (el) => {
        const target = Number(el.dataset.count);
        const duration = 1800;
        const start = performance.now();

        const tick = (now) => {
            const progressValue = Math.min((now - start) / duration, 1);
            // easeOutCubic
            const eased = 1 - Math.pow(1 - progressValue, 3);
            el.textContent = Math.round(target * eased);
            if (progressValue < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });

        counters.forEach(c => counterObserver.observe(c));
    } else {
        counters.forEach(c => (c.textContent = c.dataset.count));
    }

    /* ---------- 8. Foco de luz que sigue al mouse en las tarjetas ---------- */
    $$('.card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });

    /* ---------- 9. Efecto 3D (tilt) en la imagen del hero ---------- */
    const tiltFrame = $('#tiltFrame');
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (tiltFrame && canHover) {
        const hero = $('.hero');

        hero.addEventListener('mousemove', (e) => {
            const rect = tiltFrame.getBoundingClientRect();
            const x = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
            const y = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
            tiltFrame.style.transform = `rotateY(${x * 10}deg) rotateX(${y * -10}deg)`;
        });

        hero.addEventListener('mouseleave', () => {
            tiltFrame.style.transform = 'rotateY(0) rotateX(0)';
        });
    }

    /* ---------- 10. Pestañas de módulos ---------- */
    const modTabs = $$('.mod-tab');
    const modPanels = $$('.mod-panel');

    if (modTabs.length) {
        const selectModule = (tab, focus = false) => {
            modTabs.forEach(t => {
                const active = t === tab;
                t.setAttribute('aria-selected', String(active));
                t.tabIndex = active ? 0 : -1;
            });

            modPanels.forEach(modPanel => {
                modPanel.hidden = modPanel.id !== tab.getAttribute('aria-controls');
            });

            if (focus) tab.focus();

            // En móvil las pestañas se desplazan horizontalmente
            if (window.innerWidth <= 1000) {
                tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
            }
        };

        modTabs.forEach((tab, index) => {
            tab.addEventListener('click', () => selectModule(tab));

            // Navegación con el teclado (flechas)
            tab.addEventListener('keydown', (e) => {
                if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
                e.preventDefault();
                const step = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
                selectModule(modTabs[(index + step + modTabs.length) % modTabs.length], true);
            });
        });

        selectModule(modTabs[0]);
    }

    /* ---------- 13. Música de fondo (opcional) ---------- */
const music = $('#bgMusic');
const musicBtn = $('#musicToggle');

if (music && musicBtn) {
    const TARGET_VOLUME = 1.0;        // volumen final (0 a 1)
    const STORAGE_KEY = 'cunitech-music';

    const savedChoice = (() => {
        try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
    })();

    let wantsMusic = savedChoice !== 'off'; // activada por defecto
    let fadeTimer = null;

    const saveChoice = (on) => {
        try { localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch {}
    };

    const setUI = (on) => {
        musicBtn.classList.toggle('playing', on);
        musicBtn.setAttribute('aria-pressed', String(on));
        musicBtn.setAttribute('aria-label', on ? 'Pausar música de fondo' : 'Activar música de fondo');
    };

    // Subida y bajada suave del volumen
    const fadeTo = (target, ms = 600, done) => {
        clearInterval(fadeTimer);
        const steps = 20;
        const from = music.volume;
        let i = 0;

        fadeTimer = setInterval(() => {
            i += 1;
            music.volume = Math.min(1, Math.max(0, from + (target - from) * (i / steps)));
            if (i >= steps) {
                clearInterval(fadeTimer);
                if (done) done();
            }
        }, ms / steps);
    };

    const startMusic = async () => {
        try {
            music.volume = 0;
            await music.play();       // puede fallar si el navegador lo bloquea
            fadeTo(TARGET_VOLUME);
            setUI(true);
            return true;
         } catch {
             setUI(false);
             return false;
         }
    };

    const stopMusic = () => {
        setUI(false);
        fadeTo(0, 400, () => music.pause());
    };

    musicBtn.addEventListener('click', async () => {
        if (wantsMusic) {
            wantsMusic = false;
            saveChoice(false);
            stopMusic();
        } else {
            wantsMusic = true;
            saveChoice(true);
            const ok = await startMusic();
            if (!ok) {
                wantsMusic = false;
                saveChoice(false);
            }
        }
    });

    // Intentar reproducción automática. Los navegadores bloquean el audio con sonido
    // hasta que haya un gesto del usuario, así que se inicia silenciado y se
    // activa el sonido con el primer gesto (clic, scroll, tecla, movimiento).
    // Solo eventos que otorgan activación de usuario (transient activation)
    const UNLOCK_EVENTS = ['click', 'keydown', 'touchstart', 'touchend', 'pointerdown'];

    const enableSoundAfterGesture = () => {
        if (!wantsMusic) return;

        music.muted = false;
        const p = startMusic();
        p.then(ok => {
            if (ok) {
                UNLOCK_EVENTS.forEach(ev =>
                    document.removeEventListener(ev, enableSoundAfterGesture, true)
                );
            } else {
                // Si no se pudo, volver a silencio y esperar otro gesto
                music.muted = true;
            }
        }).catch(() => {
            music.muted = true;
        });
    };

    if (wantsMusic) {
        // Intento inicial: reproduce silenciado (permitido por el navegador)
        music.muted = true;
        startMusic();

        UNLOCK_EVENTS.forEach(ev =>
            document.addEventListener(ev, enableSoundAfterGesture, true)
        );
    }

    // Pausa al cambiar de pestaña y continúa al volver
    document.addEventListener('visibilitychange', () => {
        if (!wantsMusic) return;
        if (document.hidden) {
            music.pause();
        } else {
            music.play().catch(() => {});
        }
    });

    // Si el archivo no existe, se oculta el botón
    music.addEventListener('error', () => {
        console.warn('No se pudo cargar la música de fondo:', music.currentSrc);
        musicBtn.remove();
    });
}
}); 