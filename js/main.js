// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Loader & Instant Hero Reveal (runs on DOMContentLoaded instead of waiting for heavy assets)
let pageRevealed = false;
const revealPage = () => {
    if (pageRevealed) return;
    pageRevealed = true;
    const loader = document.querySelector('.loader');
    if (loader) loader.style.display = 'none';
    document.body.style.opacity = '1';
};

const runIntroAnimation = () => {
    if (pageRevealed) return;
    pageRevealed = true;
    const tl = gsap.timeline();

    tl.to('.loader', {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => {
            const loader = document.querySelector('.loader');
            if (loader) loader.style.display = 'none';
        }
    })
        .to('body', {
            opacity: 1,
            duration: 0.5
        }, "-=0.3")
        .from('.nav-pill', {
            y: -40,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out'
        }, "-=0.35")
        .from('.hero-logo', {
            scale: 0.85,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out'
        }, "-=0.55")
        .from('.hero-title', {
            y: 70,
            opacity: 0,
            duration: 1.0,
            ease: 'power4.out'
        }, "-=0.7")
        .from('.hero-subtitle', {
            y: 16,
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out'
        }, "-=0.85");
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runIntroAnimation);
} else {
    runIntroAnimation();
}

// Fallback safety timeout
setTimeout(revealPage, 1500);

// --- Click-to-Play YouTube Facade Activator (Instant Page Load) ---
function activateYouTubeFacade(el) {
    if (!el || el.dataset.activated === '1') return;
    const videoId = el.dataset.youtubeId;
    if (!videoId) return;
    el.dataset.activated = '1';
    const title = el.dataset.youtubeTitle || 'YouTube Video';
    el.classList.remove('cursor-pointer');
    el.innerHTML = `
        <iframe
            src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
            title="${title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            class="w-full h-full border-0 block rounded-2xl md:rounded-3xl">
        </iframe>
    `;
}

function initStaticYouTubeFacades() {
    document.querySelectorAll('.yt-facade[data-youtube-id]').forEach((el) => {
        if (el.dataset.facadeBound === '1') return;
        el.dataset.facadeBound = '1';
        el.addEventListener('click', () => activateYouTubeFacade(el));
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activateYouTubeFacade(el);
            }
        });
    });
}
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStaticYouTubeFacades);
} else {
    initStaticYouTubeFacades();
}

// --- 2026 Interactive Glass Mouse & Touch Spotlight ---
const updateSpotlight = (x, y) => {
    document.documentElement.style.setProperty('--mouse-x', `${x}px`);
    document.documentElement.style.setProperty('--mouse-y', `${y}px`);
};

window.addEventListener('mousemove', (e) => updateSpotlight(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
        updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
    }
}, { passive: true });

// --- One-Click Email Copy Tooltip & Toast ---
function initEmailCopy() {
    const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
    const toast = document.getElementById('copy-toast');
    let toastTimeout;

    emailLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const email = 'hossam3dee@gmail.com';

            navigator.clipboard.writeText(email).then(() => {
                if (toast) {
                    toast.classList.remove('opacity-0', 'pointer-events-none');
                    toast.classList.add('opacity-100');
                    clearTimeout(toastTimeout);
                    toastTimeout = setTimeout(() => {
                        toast.classList.remove('opacity-100');
                        toast.classList.add('opacity-0', 'pointer-events-none');
                    }, 2500);
                }
            }).catch(() => {
                window.location.href = `mailto:${email}`;
            });
        });
    });
}
document.addEventListener('DOMContentLoaded', initEmailCopy);
window.addEventListener('load', initEmailCopy);

// --- Dynamic Projects & Smart Grid (Clean Borderless Images Edition) ---
const projectsGrid = document.getElementById('projects-grid');
const lightbox = document.getElementById('lightbox');
const lightboxMediaContainer = document.getElementById('lightbox-media-container');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxDescription = document.getElementById('lightbox-description');
const lightboxCloseBtn = document.getElementById('lightbox-close');
const prevMediaBtn = document.getElementById('prev-media');
const nextMediaBtn = document.getElementById('next-media');

let currentLightboxMediaList = [];
let currentMediaIndex = 0;
let currentProjectTitle = '';
let currentProjectDescription = '';
let allProjectsData = [];
let navSectionTargets = [];
let isSectionsDrawerOpen = false;

// Load and Render Projects (Supports direct local file:// and web server)
if (window.PORTFOLIO_PROJECTS && Array.isArray(window.PORTFOLIO_PROJECTS)) {
    allProjectsData = window.PORTFOLIO_PROJECTS;
    renderProjects(allProjectsData);
    initProjectAnimations();
    initCategoryFilters();
} else {
    fetch('assets/data/posts.json')
        .then(response => response.json())
        .then(projects => {
            allProjectsData = projects;
            renderProjects(projects);
            initProjectAnimations();
            initCategoryFilters();
        })
        .catch(error => console.error('Error loading projects:', error));
}

// Category Filter Tabs Logic
function initCategoryFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');
            filterProjects(filter);
        });
    });
}

function filterProjects(category) {
    if (!allProjectsData || allProjectsData.length === 0) return;

    let filtered = [];
    if (category === 'all') {
        filtered = allProjectsData;
    } else {
        filtered = allProjectsData.filter(p => p.category === category || (p.classes && p.classes.includes(category)));
    }

    // Smooth GSAP fade out & re-render
    gsap.to('#projects-grid', {
        opacity: 0,
        y: 20,
        duration: 0.25,
        onComplete: () => {
            renderProjects(filtered);
            initProjectAnimations();
            gsap.to('#projects-grid', {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: 'power2.out'
            });
        }
    });
}

function renderProjects(projects) {
    projectsGrid.innerHTML = '';
    
    projects.forEach(project => {
        // Create Project Block Container
        const block = document.createElement('div');
        block.className = 'project-block glass-panel p-6 md:p-12 mb-20 relative overflow-hidden text-center flex flex-col items-center scroll-mt-28';
        block.id = `project-${project.id}`;
        block.setAttribute('data-id', project.id);
        
        // Optional Full-Bleed Banner Header (e.g., ROXIUM)
        const hasBanner = Boolean(project.banner);
        if (hasBanner) {
            const bannerDiv = document.createElement('div');
            bannerDiv.className = 'project-banner-header w-[calc(100%+3rem)] md:w-[calc(100%+6rem)] -mx-6 md:-mx-12 -mt-6 md:-mt-12 mb-8 relative h-44 sm:h-52 md:h-64 overflow-hidden flex items-center justify-center';
            const bannerLogoHtml = project.client && project.client.logo
                ? `<img src="${project.client.logo}" alt="${project.client.name || project.title}" loading="lazy" decoding="async" class="relative z-10 max-w-[75%] md:max-w-[420px] ${project.client.logoClass || 'h-10 md:h-14 w-auto object-contain'}">`
                : `<h3 class="relative z-10 text-3xl md:text-5xl font-black tracking-tight hero-text-gradient">${project.title}</h3>`;

            bannerDiv.innerHTML = `
                <img src="${project.banner}" alt="${project.title} Banner" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover object-center">
                <div class="relative z-10 flex flex-col items-center justify-center px-6">
                    ${bannerLogoHtml}
                </div>
            `;
            block.appendChild(bannerDiv);
        }

        // Client / Company Top Centerpiece
        let clientTopHtml = '';
        if (project.client) {
            const hasRating = typeof project.client.rating === 'number' && project.client.rating > 0;
            const starsHtml = hasRating ? `
                <div class="flex gap-0.5 my-1">
                    ${'<i class="fa-solid fa-star text-amber-400 text-xs md:text-sm"></i>'.repeat(project.client.rating)}
                </div>
            ` : '';
            const websiteLink = project.client.website ? `<a href="${project.client.website}" target="_blank" rel="noopener noreferrer" class="text-xs text-blue-400 hover:text-white transition-colors inline-flex items-center gap-1 font-mono mt-1 opacity-80 hover:opacity-100"><span>Visit Website</span> <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i></a>` : '';
            const logoImg = (!hasBanner && project.client.logo) ? `<div class="max-w-[16rem] md:max-w-[20rem] h-12 md:h-14 mx-auto mb-4 flex items-center justify-center"><img src="${project.client.logo}" alt="${project.client.name}" loading="lazy" decoding="async" class="max-h-full max-w-full w-auto h-auto object-contain ${project.client.logoClass || ''}"></div>` : '';

            if (logoImg || starsHtml || websiteLink || project.client.feedback) {
                clientTopHtml = `
                    <div class="w-full max-w-3xl mx-auto mb-6 flex flex-col items-center">
                        ${logoImg}
                        <div class="flex flex-col items-center gap-1">
                            ${starsHtml}
                            ${websiteLink}
                        </div>
                        ${project.client.feedback ? `
                        <div class="mt-4 px-6 md:px-8 py-3.5 bg-white/[0.02] max-w-2xl mx-auto w-full relative backdrop-blur-sm">
                            <i class="fa-solid fa-quote-left text-base text-white/20 mb-1 block"></i>
                            <p class="text-sm md:text-base font-light text-gray-200 leading-relaxed italic font-display">
                                &ldquo;${project.client.feedback}&rdquo;
                            </p>
                        </div>` : ''}
                    </div>
                `;
            }
        }

        // Header Section
        const headerDiv = document.createElement('div');
        headerDiv.className = 'mb-8 w-full flex flex-col items-center';
        const titleBlockHtml = hasBanner && project.client && project.client.logo
            ? `<h3 class="sr-only">${project.title}</h3>
               ${project.shortDescription ? `<span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] md:text-xs font-semibold uppercase tracking-[0.18em] text-gray-200 mb-4">${project.shortDescription}</span>` : ''}`
            : `<div class="flex flex-col items-center gap-2 mb-5">
                <h3 class="text-3xl md:text-5xl font-black tracking-tight hero-text-gradient">${project.title}</h3>
               </div>`;

        const statsHtml = (project.stats && project.stats.length > 0) ? `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 w-full max-w-3xl mx-auto mt-6">
                ${project.stats.map(stat => `
                    <div class="stat-glass-card ${stat.highlight ? 'is-highlight' : ''} px-5 py-4 rounded-2xl flex flex-col items-center justify-center text-center">
                        <span class="text-2xl md:text-4xl font-black tracking-tight ${stat.highlight ? 'stat-highlight-number' : 'text-white'}">${stat.value}</span>
                        <span class="text-[11px] md:text-xs font-semibold uppercase tracking-[0.14em] text-gray-400 mt-1">${stat.label}</span>
                    </div>
                `).join('')}
            </div>
        ` : '';

        headerDiv.innerHTML = `
            ${titleBlockHtml}
            ${clientTopHtml}
            ${project.description ? `<div class="text-gray-400 text-sm md:text-base leading-relaxed font-light max-w-2xl mx-auto space-y-2 mt-2">${project.description}</div>` : ''}
            ${statsHtml}
        `;
        block.appendChild(headerDiv);
        
        const mediaList = project.media || [];

        // Separate media types
        const videoItems = mediaList.filter(m => m.type === 'video' || m.type === 'youtube');
        const interactive360Items = mediaList.filter(m => m.type === 'interactive-360' || m.type === 'iframe');
        const beforeAfterItems = mediaList.filter(m => m.type === 'before-after');
        const imageItems = mediaList.filter(m => m.type === 'image');
        const custom2DBuilderItems = mediaList.filter(m => m.type === 'interactive-2d-builder');

        // Create Section Containers
        let videoSection = null;
        let baSection = null;
        let imageSection = null;
        let builder2DSection = null;
        let interactiveSection = null;

        // 1. Prepare Videos Section
        if (videoItems.length > 0) {
            videoSection = document.createElement('div');
            videoSection.className = 'mb-8 w-full max-w-5xl mx-auto space-y-6 flex flex-col items-center';

            const lastYoutubeIndex = videoItems.reduce((lastIdx, item, idx) => item.type === 'youtube' ? idx : lastIdx, -1);

            videoItems.forEach((mediaItem, idx) => {
                if (mediaItem.type === 'video') {
                    videoSection.appendChild(createCustomVideoPlayer(mediaItem));
                } else if (mediaItem.type === 'youtube') {
                    const ytCard = document.createElement('div');
                    ytCard.className = 'yt-showcase-card w-full max-w-5xl mx-auto overflow-hidden rounded-3xl p-3 md:p-4 flex flex-col gap-3';

                    if (mediaItem.title || mediaItem.views) {
                        const metaBar = document.createElement('div');
                        metaBar.className = 'flex flex-col sm:flex-row items-center justify-between gap-2.5 px-2 pt-1';
                        metaBar.innerHTML = `
                            <div class="flex items-center gap-2.5 min-w-0">
                                <span class="w-7 h-7 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center flex-shrink-0">
                                    <i class="fa-brands fa-youtube text-red-500 text-xs"></i>
                                </span>
                                <span class="text-sm md:text-base font-bold text-white text-center sm:text-left leading-snug">${mediaItem.title || ''}</span>
                            </div>
                            ${mediaItem.views ? `<span class="views-pill-hero inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs md:text-sm font-black uppercase tracking-wider text-white whitespace-nowrap flex-shrink-0"><i class="fa-solid fa-fire text-amber-400 text-xs"></i><span>${mediaItem.views}</span></span>` : ''}
                        `;
                        ytCard.appendChild(metaBar);
                    }

                    const videoWrapper = document.createElement('div');
                    const ytTitle = mediaItem.title || project.title;
                    videoWrapper.className = 'yt-facade group relative w-full overflow-hidden shadow-2xl aspect-video bg-black border border-white/10 rounded-2xl yt-video-container cursor-pointer flex items-center justify-center';
                    videoWrapper.dataset.youtubeId = mediaItem.src;
                    videoWrapper.dataset.youtubeTitle = ytTitle;
                    videoWrapper.setAttribute('role', 'button');
                    videoWrapper.setAttribute('tabindex', '0');
                    videoWrapper.setAttribute('aria-label', `Play ${ytTitle}`);
                    videoWrapper.innerHTML = `
                        <img
                            src="https://i.ytimg.com/vi/${mediaItem.src}/maxresdefault.jpg"
                            alt="${ytTitle}"
                            loading="lazy"
                            decoding="async"
                            onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${mediaItem.src}/hqdefault.jpg';"
                            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]">
                        <div class="unified-play-btn">
                            <svg viewBox="0 0 24 24" class="play-icon-svg" aria-hidden="true"><path d="M8.5 5.8v12.4c0 .75.82 1.2 1.46.8l9.6-6.2a.95.95 0 0 0 0-1.6l-9.6-6.2c-.64-.4-1.46.05-1.46.8z" fill="currentColor"/></svg>
                        </div>
                    `;
                    videoWrapper.addEventListener('click', () => activateYouTubeFacade(videoWrapper));
                    videoWrapper.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            activateYouTubeFacade(videoWrapper);
                        }
                    });
                    ytCard.appendChild(videoWrapper);

                    videoSection.appendChild(ytCard);

                    if (idx === lastYoutubeIndex && project.youtubeSummary) {
                        const summaryBanner = document.createElement('div');
                        summaryBanner.className = 'views-summary-banner w-full max-w-4xl mx-auto px-6 md:px-8 py-5 rounded-3xl flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left mt-2';
                        const summaryMetric = project.youtubeSummaryMetric
                            ? `<div class="flex items-center gap-2.5 px-5 py-2 rounded-2xl bg-blue-500/15 border border-blue-400/30 flex-shrink-0"><i class="fa-solid fa-chart-line text-blue-400 text-lg"></i><span class="text-2xl md:text-3xl font-black tracking-tight stat-highlight-number">${project.youtubeSummaryMetric}</span></div>`
                            : `<i class="fa-solid fa-chart-line text-blue-400 text-xl flex-shrink-0"></i>`;
                        summaryBanner.innerHTML = `
                            ${summaryMetric}
                            <div class="text-sm md:text-base font-light text-gray-200 leading-relaxed">${project.youtubeSummary}</div>
                        `;
                        videoSection.appendChild(summaryBanner);
                    }
                }
            });
        }

        // 2. Prepare Before/After Interactive Split Sliders
        if (beforeAfterItems.length > 0) {
            baSection = document.createElement('div');
            baSection.className = 'mb-8 w-full max-w-5xl mx-auto';

            beforeAfterItems.forEach(baItem => {
                const sliderCard = createBeforeAfterSlider(baItem);
                baSection.appendChild(sliderCard);
            });
        }

        // 3. Prepare Images with Symmetrical, Center-Aligned Grid
        if (imageItems.length > 0) {
            imageSection = document.createElement('div');
            imageSection.className = 'w-full max-w-5xl mx-auto space-y-6 flex flex-col items-center mb-8';

            if (imageItems.length === 1) {
                const mediaItem = imageItems[0];
                const originalIndex = project.media.findIndex(m => m.src === mediaItem.src);
                const card = createImageCard(mediaItem, project.title, () => openLightbox(project.media, originalIndex, project.title, project.description), 'w-full max-w-5xl mx-auto');
                imageSection.appendChild(card);
            } else if (imageItems.length % 2 === 1) {
                // Odd count (e.g. 5, 3): Hero top card + balanced 2-column grid
                const heroCard = createImageCard(imageItems[0], project.title, () => openLightbox(project.media, project.media.findIndex(m => m.src === imageItems[0].src), project.title, project.description), 'w-full');
                imageSection.appendChild(heroCard);

                const subGrid = document.createElement('div');
                subGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-6 w-full';
                imageItems.slice(1).forEach(mediaItem => {
                    const originalIndex = project.media.findIndex(m => m.src === mediaItem.src);
                    subGrid.appendChild(createImageCard(mediaItem, project.title, () => openLightbox(project.media, originalIndex, project.title, project.description)));
                });
                imageSection.appendChild(subGrid);
            } else {
                // Even count (2, 4, 6...): Symmetrical 2-column grid
                const grid = document.createElement('div');
                grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-6 w-full';
                imageItems.forEach(mediaItem => {
                    const originalIndex = project.media.findIndex(m => m.src === mediaItem.src);
                    grid.appendChild(createImageCard(mediaItem, project.title, () => openLightbox(project.media, originalIndex, project.title, project.description)));
                });
                imageSection.appendChild(grid);
            }
        }

        // Append Media Sections based on mediaOrder
        const isImageFirst = project.mediaOrder === 'image-first' || (project.id === 'qcify');
        if (isImageFirst) {
            if (imageSection) block.appendChild(imageSection);
            if (videoSection) block.appendChild(videoSection);
        } else {
            if (videoSection) block.appendChild(videoSection);
            if (imageSection) block.appendChild(imageSection);
        }
        if (baSection) block.appendChild(baSection);

        // Render 2D Interactive Builder Component (if any)
        if (custom2DBuilderItems.length > 0) {
            const builder2DSection = document.createElement('div');
            builder2DSection.className = 'w-full max-w-5xl mx-auto space-y-6 flex flex-col items-center mb-8';

            custom2DBuilderItems.forEach(builderItem => {
                builder2DSection.appendChild(create2DBoatBuilder(builderItem));
            });

            block.appendChild(builder2DSection);
        }

        // Render 360 Interactive / Iframe Section (On-Demand Click to Load)
        if (interactive360Items.length > 0) {
            const interactiveSection = document.createElement('div');
            interactiveSection.className = 'w-full max-w-5xl mx-auto space-y-6 flex flex-col items-center mt-4';

            interactive360Items.forEach(item => {
                const wrapper = document.createElement('div');
                const is3DApp = item.src && (item.src.includes('kingfisher-3d-builder') || item.src.includes('5star-ar'));
                const isBMW = item.src && item.src.includes('BMW');
                const sizeClasses = is3DApp 
                    ? 'w-full aspect-[16/9] min-h-[480px] md:min-h-[620px]' 
                    : 'w-full aspect-video min-h-[220px] md:min-h-[460px]';
                const bgClass = isBMW ? 'bg-white border-white/20' : 'bg-black border-white/10';
                wrapper.className = `${sizeClasses} rounded-2xl overflow-hidden shadow-2xl relative ${bgClass} flex items-center justify-center`;
                
                const titleText = is3DApp 
                    ? (item.src.includes('kingfisher') ? 'Real-Time 3D Boat Builder' : 'Interactive 3D & AR Experience')
                    : 'Interactive 360°';
                const subtitleText = is3DApp
                    ? 'Interactive WebGL 3D &bull; Real-time materials & lighting'
                    : 'High-Resolution 360° View &bull; Drag to rotate';
                const iconClass = is3DApp ? 'fa-solid fa-cube' : 'fa-solid fa-arrows-rotate';

                // Initial Launch Splash Screen (Prevents page load lag!)
                wrapper.innerHTML = `
                    <div class="launch-3d-overlay absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-black/80 via-black/90 to-black backdrop-blur-md transition-opacity duration-500 rounded-2xl">
                        <div class="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mb-5 text-blue-400 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                            <i class="${iconClass} text-2xl"></i>
                        </div>
                        <h4 class="text-xl md:text-2xl font-black text-white mb-2">${titleText}</h4>
                        <p class="text-xs md:text-sm text-gray-400 max-w-md mb-6">${item.caption || subtitleText}</p>
                        <button type="button" class="btn-launch-3d group inline-flex items-center gap-3 px-8 py-3.5 bg-white hover:bg-gray-100 text-black font-bold text-xs md:text-sm uppercase tracking-wider rounded-full shadow-[0_0_25px_rgba(255,255,255,0.25)] hover:shadow-[0_0_35px_rgba(255,255,255,0.4)] transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer">
                            <i class="fa-solid fa-play text-xs text-blue-600 group-hover:scale-110 transition-transform"></i>
                            <span>Launch 360° View</span>
                        </button>
                    </div>
                `;

                const launchBtn = wrapper.querySelector('.btn-launch-3d');
                const launchOverlay = wrapper.querySelector('.launch-3d-overlay');

                launchBtn.addEventListener('click', () => {
                    launchBtn.disabled = true;
                    launchBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Loading 360°...';
                    
                    const iframe = document.createElement('iframe');
                    iframe.src = item.src;
                    iframe.className = `w-full h-full border-0 block rounded-2xl ${isBMW ? 'bg-white' : 'bg-black'}`;
                    iframe.setAttribute('allow', 'fullscreen; xr-spatial-tracking; camera');
                    iframe.setAttribute('loading', 'eager');
                    
                    iframe.onload = () => {
                        gsap.to(launchOverlay, {
                            opacity: 0,
                            duration: 0.5,
                            onComplete: () => {
                                launchOverlay.style.display = 'none';
                            }
                        });
                    };

                    wrapper.appendChild(iframe);

                    // Add top floating helper badge once loaded
                    if (!is3DApp) {
                        const topBadge = document.createElement('div');
                        topBadge.className = 'absolute top-4 left-4 z-10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-black/80 backdrop-blur-md text-white border border-white/10 rounded-full flex items-center gap-2 pointer-events-none shadow-xl';
                        topBadge.innerHTML = '<i class="fa-solid fa-arrows-rotate text-blue-400"></i><span>Interactive 360° &bull; Drag to Rotate</span>';
                        wrapper.appendChild(topBadge);
                    }
                });

                interactiveSection.appendChild(wrapper);
            });

            block.appendChild(interactiveSection);
        }

        // Render Sub-Sections (if any)
        if (project.subsections && project.subsections.length > 0) {
            project.subsections.forEach((sub, subIdx) => {
                const subContainer = document.createElement('div');
                const topSpacing = (subIdx === 0 && mediaList.length === 0) ? 'pt-6 mt-2' : 'pt-10 mt-10';
                subContainer.className = `w-full max-w-5xl mx-auto ${topSpacing} border-t border-white/10 flex flex-col items-center`;

                const subReelCount = (sub.media || []).filter(m => m.type === 'instagram-reel').length;
                const reelCountBadge = subReelCount > 0
                    ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-white/[0.07] border border-white/10 text-gray-300">${subReelCount} ${subReelCount === 1 ? 'Reel' : 'Reels'}</span>`
                    : '';

                subContainer.innerHTML = `
                    <div class="mb-6 w-full flex flex-col items-center text-center">
                        <div class="flex flex-wrap items-center justify-center gap-2.5 mb-2">
                            <span class="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                            <h4 class="text-xl md:text-3xl font-bold tracking-tight text-white">${sub.title}</h4>
                            ${reelCountBadge}
                        </div>
                        ${sub.description ? `<div class="text-gray-400 text-sm md:text-base leading-relaxed font-light max-w-2xl mx-auto space-y-2">${sub.description}</div>` : ''}
                    </div>
                `;

                // Render Sub-section media
                if (sub.media && sub.media.length > 0) {
                    const subMediaSection = document.createElement('div');
                    subMediaSection.className = 'w-full space-y-6 flex flex-col items-center';

                    // Video items inside sub-section
                    const subVideoItems = sub.media.filter(m => m.type === 'video');
                    subVideoItems.forEach(videoItem => {
                        subMediaSection.appendChild(createCustomVideoPlayer(videoItem));
                    });

                    // Instagram Reel items inside sub-section
                    const subReelItems = sub.media.filter(m => m.type === 'instagram-reel');
                    if (subReelItems.length > 0) {
                        const reelGrid = document.createElement('div');
                        reelGrid.className = subReelItems.length <= 2
                            ? 'grid grid-cols-2 gap-4 md:gap-6 w-full max-w-xl mx-auto'
                            : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 w-full';

                        subReelItems.forEach((reelItem) => {
                            reelGrid.appendChild(createInstagramReelCard(reelItem));
                        });
                        subMediaSection.appendChild(reelGrid);
                    }

                    // Image items inside sub-section
                    const subImageItems = sub.media.filter(m => m.type === 'image');
                    if (subImageItems.length > 0) {
                        if (subImageItems.length === 1) {
                            subMediaSection.appendChild(createImageCard(subImageItems[0], sub.title, () => openLightbox(sub.media, 0, sub.title, sub.description), 'w-full max-w-4xl mx-auto'));
                        } else if (subImageItems.length % 2 === 1) {
                            const heroCard = createImageCard(subImageItems[0], sub.title, () => openLightbox(sub.media, 0, sub.title, sub.description), 'w-full');
                            subMediaSection.appendChild(heroCard);

                            const subGrid = document.createElement('div');
                            subGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-6 w-full';
                            subImageItems.slice(1).forEach((mediaItem, idx) => {
                                subGrid.appendChild(createImageCard(mediaItem, sub.title, () => openLightbox(sub.media, idx + 1, sub.title, sub.description)));
                            });
                            subMediaSection.appendChild(subGrid);
                        } else {
                            const subGrid = document.createElement('div');
                            subGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-6 w-full';
                            subImageItems.forEach((mediaItem, idx) => {
                                subGrid.appendChild(createImageCard(mediaItem, sub.title, () => openLightbox(sub.media, idx, sub.title, sub.description)));
                            });
                            subMediaSection.appendChild(subGrid);
                        }
                    }

                    subContainer.appendChild(subMediaSection);
                }

                // Render Big "Buy Now" Button below the pictures
                if (sub.links && sub.links.length > 0) {
                    const ctaContainer = document.createElement('div');
                    ctaContainer.className = 'w-full flex justify-center items-center mt-8 mb-2';
                    ctaContainer.innerHTML = sub.links.map(link => `
                        <a href="${link.url}" target="_blank" rel="noopener noreferrer" 
                           class="group inline-flex items-center justify-center gap-3.5 px-10 py-4 bg-white hover:bg-gray-100 text-black font-bold text-sm md:text-base uppercase tracking-wider rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-[0_10px_35px_rgba(255,255,255,0.2)] hover:shadow-[0_15px_45px_rgba(255,255,255,0.35)]">
                            <i class="fa-solid fa-cart-shopping text-base md:text-lg"></i>
                            <span>Buy Now</span>
                            <i class="fa-solid fa-arrow-up-right-from-square text-xs opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
                        </a>
                    `).join('');
                    subContainer.appendChild(ctaContainer);
                }

                block.appendChild(subContainer);
            });
        }

        projectsGrid.appendChild(block);
    });

    if (typeof buildSectionNavigation === 'function') {
        buildSectionNavigation(projects);
    }
}

function createInstagramReelCard(reelItem) {
    const card = document.createElement('a');
    const reelId = reelItem.id;
    const reelUrl = reelItem.url || `https://www.instagram.com/reel/${reelId}/`;
    const posterSrc = reelItem.poster || `assets/img/gallery/roxium/${reelId}.jpg`;
    const titleText = reelItem.title || 'Instagram Reel';

    card.href = reelUrl;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.setAttribute('aria-label', titleText);
    card.className = 'ig-reel-card group relative block aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-[#0c0c10] shadow-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-white/25';
    card.innerHTML = `
        <img src="${posterSrc}" alt="${titleText}" loading="lazy" decoding="async"
            class="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105">
    `;
    return card;
}

function createCustomVideoPlayer(mediaItem) {
    const playerWrapper = document.createElement('div');
    const isExplicitVertical = mediaItem.isVertical || (mediaItem.src && mediaItem.src.toLowerCase().includes('ar vid'));
    
    playerWrapper.className = `custom-video-player ${isExplicitVertical ? 'is-vertical' : 'is-landscape'} is-paused w-full`;
    
    const posterOverlayHtml = mediaItem.poster 
        ? `<img src="${mediaItem.poster}" alt="Video Preview" loading="lazy" decoding="async" class="video-poster-overlay">` 
        : '';

    const PLAY_SVG = '<svg viewBox="0 0 24 24" class="play-icon-svg" aria-hidden="true"><path d="M8.5 5.8v12.4c0 .75.82 1.2 1.46.8l9.6-6.2a.95.95 0 0 0 0-1.6l-9.6-6.2c-.64-.4-1.46.05-1.46.8z" fill="currentColor"/></svg>';
    const PAUSE_SVG = '<svg viewBox="0 0 24 24" class="play-icon-svg" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>';

    playerWrapper.innerHTML = `
        <video src="${mediaItem.src}" playsinline preload="none" class="w-full h-full object-contain"></video>
        ${posterOverlayHtml}
        
        <!-- Big Center Play/Pause Indicator Button (Unified Apple Glass Style) -->
        <button type="button" class="video-center-play unified-play-btn" aria-label="Play Video">
            ${PLAY_SVG}
        </button>

        <!-- Floating Apple Glass Control Bar -->
        <div class="video-controls-overlay">
            <!-- Scrub Progress Bar -->
            <div class="video-progress-container">
                <div class="video-progress-buffered"></div>
                <div class="video-progress-filled">
                    <div class="video-progress-thumb"></div>
                </div>
            </div>

            <!-- Bottom Action Row -->
            <div class="video-controls-row">
                <div class="flex items-center gap-3">
                    <button type="button" class="video-ctrl-btn btn-play-toggle" title="Play/Pause">
                        <i class="fa-solid fa-play"></i>
                    </button>
                    <div class="video-volume-group">
                        <button type="button" class="video-ctrl-btn btn-mute-toggle" title="Mute/Unmute">
                            <i class="fa-solid fa-volume-high"></i>
                        </button>
                        <input type="range" class="video-volume-slider" min="0" max="1" step="0.05" value="1" title="Volume">
                    </div>
                    <span class="video-time-display">0:00 / 0:00</span>
                </div>

                <div class="flex items-center gap-2">
                    <button type="button" class="video-ctrl-btn btn-fullscreen" title="Fullscreen">
                        <i class="fa-solid fa-expand"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    const video = playerWrapper.querySelector('video');
    const posterImg = playerWrapper.querySelector('.video-poster-overlay');
    const centerPlayBtn = playerWrapper.querySelector('.video-center-play');
    const playToggleBtn = playerWrapper.querySelector('.btn-play-toggle');
    const muteToggleBtn = playerWrapper.querySelector('.btn-mute-toggle');
    const volumeSlider = playerWrapper.querySelector('.video-volume-slider');
    const timeDisplay = playerWrapper.querySelector('.video-time-display');
    const progressContainer = playerWrapper.querySelector('.video-progress-container');
    const progressFilled = playerWrapper.querySelector('.video-progress-filled');
    const progressBuffered = playerWrapper.querySelector('.video-progress-buffered');
    const fullscreenBtn = playerWrapper.querySelector('.btn-fullscreen');

    // Auto-detect vertical aspect ratio from metadata if not explicitly set
    video.addEventListener('loadedmetadata', () => {
        if (video.videoHeight > video.videoWidth) {
            playerWrapper.classList.remove('is-landscape');
            playerWrapper.classList.add('is-vertical');
        }
        updateTime();
    });

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const updateTime = () => {
        const cur = formatTime(video.currentTime);
        const dur = formatTime(video.duration);
        timeDisplay.textContent = `${cur} / ${dur}`;
        if (video.duration) {
            const percent = (video.currentTime / video.duration) * 100;
            progressFilled.style.width = `${percent}%`;
        }
    };

    const togglePlay = () => {
        if (video.paused || video.ended) {
            video.play();
        } else {
            video.pause();
        }
    };

    video.addEventListener('play', () => {
        if (posterImg) posterImg.style.opacity = '0';
        playerWrapper.classList.remove('is-paused');
        centerPlayBtn.innerHTML = PAUSE_SVG;
        playToggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    });

    video.addEventListener('pause', () => {
        playerWrapper.classList.add('is-paused');
        playerWrapper.classList.remove('hide-controls');
        centerPlayBtn.innerHTML = PLAY_SVG;
        playToggleBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    });

    video.addEventListener('ended', () => {
        if (posterImg) posterImg.style.opacity = '1';
        playerWrapper.classList.add('is-paused');
        playerWrapper.classList.remove('hide-controls');
        centerPlayBtn.innerHTML = PLAY_SVG;
        playToggleBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    });

    video.addEventListener('timeupdate', updateTime);

    video.addEventListener('progress', () => {
        if (video.buffered.length > 0 && video.duration) {
            const bufferedEnd = video.buffered.end(video.buffered.length - 1);
            const percent = (bufferedEnd / video.duration) * 100;
            progressBuffered.style.width = `${percent}%`;
        }
    });

    // Center Play & Bottom Play Button
    centerPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlay();
    });
    playToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlay();
    });

    // Clicking anywhere on video toggles play
    video.addEventListener('click', togglePlay);

    // Double clicking toggles fullscreen
    video.addEventListener('dblclick', () => {
        if (!document.fullscreenElement) {
            if (playerWrapper.requestFullscreen) playerWrapper.requestFullscreen();
        } else {
            if (document.exitFullscreen) document.exitFullscreen();
        }
    });

    // Volume & Mute
    let lastVolume = 1;
    muteToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (video.muted || video.volume === 0) {
            video.muted = false;
            video.volume = lastVolume || 1;
            volumeSlider.value = video.volume;
            muteToggleBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        } else {
            lastVolume = video.volume;
            video.muted = true;
            volumeSlider.value = 0;
            muteToggleBtn.innerHTML = '<i class="fa-solid fa-volume-xmark text-red-400"></i>';
        }
    });

    volumeSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        const val = parseFloat(e.target.value);
        video.volume = val;
        video.muted = val === 0;
        if (val === 0) {
            muteToggleBtn.innerHTML = '<i class="fa-solid fa-volume-xmark text-red-400"></i>';
        } else if (val < 0.5) {
            muteToggleBtn.innerHTML = '<i class="fa-solid fa-volume-low"></i>';
        } else {
            muteToggleBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        }
    });

    // Scrubbing on progress bar
    let isScrubbing = false;
    const seek = (e) => {
        const rect = progressContainer.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        let pos = (clientX - rect.left) / rect.width;
        pos = Math.max(0, Math.min(1, pos));
        if (video.duration) {
            video.currentTime = pos * video.duration;
            progressFilled.style.width = `${pos * 100}%`;
        }
    };

    progressContainer.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        isScrubbing = true;
        seek(e);
    });
    window.addEventListener('mousemove', (e) => {
        if (isScrubbing) seek(e);
    });
    window.addEventListener('mouseup', () => {
        if (isScrubbing) isScrubbing = false;
    });

    progressContainer.addEventListener('touchstart', (e) => {
        isScrubbing = true;
        seek(e);
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
        if (isScrubbing) seek(e);
    }, { passive: true });
    window.addEventListener('touchend', () => {
        if (isScrubbing) isScrubbing = false;
    });

    // Fullscreen
    fullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!document.fullscreenElement) {
            if (playerWrapper.requestFullscreen) {
                playerWrapper.requestFullscreen();
            } else if (playerWrapper.webkitRequestFullscreen) {
                playerWrapper.webkitRequestFullscreen();
            }
            fullscreenBtn.innerHTML = '<i class="fa-solid fa-compress"></i>';
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
            fullscreenBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';
        }
    });

    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) {
            fullscreenBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';
        }
    });

    // Auto-hide controls during playback
    let hideTimeout;
    const resetHideTimeout = () => {
        playerWrapper.classList.remove('hide-controls');
        clearTimeout(hideTimeout);
        if (!video.paused) {
            hideTimeout = setTimeout(() => {
                playerWrapper.classList.add('hide-controls');
            }, 2500);
        }
    };

    playerWrapper.addEventListener('mousemove', resetHideTimeout);
    playerWrapper.addEventListener('touchstart', resetHideTimeout, { passive: true });
    playerWrapper.addEventListener('mouseleave', () => {
        if (!video.paused) {
            playerWrapper.classList.add('hide-controls');
        }
    });

    return playerWrapper;
}

function createImageCard(mediaItem, title, onClickHandler, extraClasses = '') {
    const imageCard = document.createElement('div');
    imageCard.className = `relative group overflow-hidden rounded-2xl shadow-2xl transition-all duration-300 cursor-pointer flex flex-col justify-center items-center bg-[#0c0c10] border border-white/10 ${extraClasses}`;
    
    imageCard.innerHTML = `
        <div class="img-skeleton w-full flex items-center justify-center overflow-hidden rounded-2xl aspect-video">
            <img src="${mediaItem.src}" alt="${title}"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover rounded-2xl group-hover:scale-[1.025] transition-all duration-500 block mx-auto opacity-0">
        </div>
        <div class="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none rounded-2xl">
            <span class="px-5 py-2.5 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-full shadow-2xl">
                <i class="fa-solid fa-expand mr-1.5"></i> View Fullscreen
            </span>
        </div>
    `;

    const img = imageCard.querySelector('img');
    const skeleton = imageCard.querySelector('.img-skeleton');
    const markLoaded = () => {
        img.classList.remove('opacity-0');
        skeleton.classList.remove('img-skeleton');
    };
    if (img.complete && img.naturalWidth > 0) {
        markLoaded();
    } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markLoaded, { once: true });
    }

    imageCard.addEventListener('click', onClickHandler);
    return imageCard;
}

function create2DBoatBuilder(item) {
    const container = document.createElement('div');
    container.className = 'w-full max-w-5xl mx-auto glass-panel p-6 md:p-8 relative overflow-hidden shadow-2xl flex flex-col items-center bg-black/50 border border-white/10';

    // Available 3 Colors for Side & Waterline
    const colors = [
        { id: 'Candy_Red', name: 'Candy Red', hex: '#b81424' },
        { id: 'Cobalt_Blue', name: 'Cobalt Blue', hex: '#1652a2' },
        { id: 'Electro_Lime', name: 'Electro Lime', hex: '#6da824' }
    ];

    let currentAngle = 'Front'; // 'Front' | 'Back'
    let selectedSideColor = 'Candy_Red';
    let selectedWaterlineColor = 'Candy_Red';
    let isWaterlineEnabled = true;
    let isDecalEnabled = true;

    const basePath = 'assets/img/gallery/kingfisher boats/2175 Ex Shallow 2.3L Complete/Paint Options';

    container.innerHTML = `
        <div class="w-full flex flex-col items-center mb-6 text-center">
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-white text-xs font-bold uppercase tracking-wider mb-2">
                <i class="fa-solid fa-palette text-blue-400"></i>
                <span>Interactive 2D Boat Configurator</span>
            </div>
            <h4 class="text-xl md:text-2xl font-black text-white">KingFisher 2175 Extreme Shallow (2.3L)</h4>
            <p class="text-xs md:text-sm text-gray-400 mt-1">Live Multi-Layer Paint & Finish Customizer</p>
        </div>

        <!-- Interactive Canvas / Stacked Image Layers -->
        <div class="w-full aspect-[16/9] max-h-[460px] relative overflow-hidden flex items-center justify-center bg-black/60 shadow-inner mb-6">
            <!-- 1. Base Layer -->
            <img id="kf-layer-base" src="${basePath}/Front/2175XS_Front_BaseLayer.png" alt="Base Layer" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300">
            <!-- 2. Side Paint Layer -->
            <img id="kf-layer-paint" src="${basePath}/Front/2175XS_Front_Side_Candy_Red.png" alt="Paint Layer" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300">
            <!-- 3. Waterline Stripe Layer -->
            <img id="kf-layer-waterline" src="${basePath}/Front/2175XS_Front_Waterline_Stripe_Candy_Red.png" alt="Waterline Stripe" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300">
            <!-- 4. Decals Layer -->
            <img id="kf-layer-decal" src="${basePath}/Front/2175XS_Front_Decal.png" alt="Decal" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300">
            <!-- 5. Logos Layer -->
            <img id="kf-layer-logos" src="${basePath}/Front/2175XS_Front_Logos_White.png" alt="Logos" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-contain pointer-events-none">
        </div>

        <!-- Controls Toolbar -->
        <div class="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-5 border-t border-white/10">
            <!-- 1. Angle Controls -->
            <div class="flex flex-col items-center gap-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">View Angle</span>
                <div class="inline-flex p-1 bg-white/5 border border-white/10 gap-1">
                    <button type="button" class="kf-btn-angle px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all bg-white text-black shadow" data-angle="Front">Front</button>
                    <button type="button" class="kf-btn-angle px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all text-gray-300 hover:text-white" data-angle="Back">Back</button>
                </div>
            </div>

            <!-- 2. Armorcoat Side Color -->
            <div class="flex flex-col items-center gap-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">Side Color</span>
                <div class="flex items-center gap-3">
                    ${colors.map((c, i) => `
                        <button type="button" class="kf-btn-side-color relative w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${i === 0 ? 'ring-2 ring-white ring-offset-2 ring-offset-black scale-110' : 'opacity-80 hover:opacity-100'}" data-color="${c.id}" title="${c.name}" style="background-color: ${c.hex};">
                            ${i === 0 ? '<i class="fa-solid fa-check text-[10px] text-white"></i>' : ''}
                        </button>
                    `).join('')}
                </div>
            </div>

            <!-- 3. Waterline Stripe Color -->
            <div class="flex flex-col items-center gap-2">
                <div class="flex items-center gap-2">
                    <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">Waterline Stripe</span>
                    <button type="button" id="kf-waterline-toggle" class="text-[10px] font-bold uppercase px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 transition-all">ON</button>
                </div>
                <div class="flex items-center gap-3">
                    ${colors.map((c, i) => `
                        <button type="button" class="kf-btn-waterline-color relative w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${i === 0 ? 'ring-2 ring-white ring-offset-2 ring-offset-black scale-110' : 'opacity-80 hover:opacity-100'}" data-color="${c.id}" title="${c.name}" style="background-color: ${c.hex};">
                            ${i === 0 ? '<i class="fa-solid fa-check text-[10px] text-white"></i>' : ''}
                        </button>
                    `).join('')}
                </div>
            </div>

            <!-- 4. Graphic Decals Toggle -->
            <div class="flex flex-col items-center gap-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">Graphics</span>
                <button type="button" class="kf-btn-decal px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 transition-all flex items-center gap-1.5">
                    <i class="fa-solid fa-shapes text-[11px]"></i> Decals: ON
                </button>
            </div>
        </div>
    `;

    // Elements
    const layerBase = container.querySelector('#kf-layer-base');
    const layerPaint = container.querySelector('#kf-layer-paint');
    const layerWaterline = container.querySelector('#kf-layer-waterline');
    const layerDecal = container.querySelector('#kf-layer-decal');
    const layerLogos = container.querySelector('#kf-layer-logos');

    const updateLayers = () => {
        layerBase.src = `${basePath}/${currentAngle}/2175XS_${currentAngle}_BaseLayer.png`;
        layerPaint.src = `${basePath}/${currentAngle}/2175XS_${currentAngle}_Side_${selectedSideColor}.png`;
        layerWaterline.src = `${basePath}/${currentAngle}/2175XS_${currentAngle}_Waterline_Stripe_${selectedWaterlineColor}.png`;
        layerWaterline.style.display = isWaterlineEnabled ? 'block' : 'none';
        layerDecal.src = `${basePath}/${currentAngle}/2175XS_${currentAngle}_Decal.png`;
        layerDecal.style.display = isDecalEnabled ? 'block' : 'none';
        layerLogos.src = `${basePath}/${currentAngle}/2175XS_${currentAngle}_Logos_White.png`;
    };

    // Angle Click
    const angleBtns = container.querySelectorAll('.kf-btn-angle');
    angleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentAngle = btn.getAttribute('data-angle');
            angleBtns.forEach(b => {
                b.className = 'kf-btn-angle px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all text-gray-300 hover:text-white';
            });
            btn.className = 'kf-btn-angle px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all bg-white text-black shadow';
            updateLayers();
        });
    });

    // Side Color Click
    const sideColorBtns = container.querySelectorAll('.kf-btn-side-color');
    sideColorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedSideColor = btn.getAttribute('data-color');
            sideColorBtns.forEach(b => {
                b.className = 'kf-btn-side-color relative w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center opacity-80 hover:opacity-100';
                b.innerHTML = '';
            });
            btn.className = 'kf-btn-side-color relative w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center ring-2 ring-white ring-offset-2 ring-offset-black scale-110';
            btn.innerHTML = '<i class="fa-solid fa-check text-[10px] text-white"></i>';
            updateLayers();
        });
    });

    // Waterline Color Click
    const waterlineColorBtns = container.querySelectorAll('.kf-btn-waterline-color');
    const waterlineToggleBtn = container.querySelector('#kf-waterline-toggle');

    waterlineColorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedWaterlineColor = btn.getAttribute('data-color');
            isWaterlineEnabled = true;
            waterlineToggleBtn.textContent = 'ON';
            waterlineToggleBtn.className = 'text-[10px] font-bold uppercase px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 transition-all';
            
            waterlineColorBtns.forEach(b => {
                b.className = 'kf-btn-waterline-color relative w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center opacity-80 hover:opacity-100';
                b.innerHTML = '';
            });
            btn.className = 'kf-btn-waterline-color relative w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center ring-2 ring-white ring-offset-2 ring-offset-black scale-110';
            btn.innerHTML = '<i class="fa-solid fa-check text-[10px] text-white"></i>';
            updateLayers();
        });
    });

    // Waterline ON/OFF Toggle
    waterlineToggleBtn.addEventListener('click', () => {
        isWaterlineEnabled = !isWaterlineEnabled;
        if (isWaterlineEnabled) {
            waterlineToggleBtn.textContent = 'ON';
            waterlineToggleBtn.className = 'text-[10px] font-bold uppercase px-2 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 transition-all';
        } else {
            waterlineToggleBtn.textContent = 'OFF';
            waterlineToggleBtn.className = 'text-[10px] font-bold uppercase px-2 py-0.5 bg-white/5 text-gray-500 border border-white/10 hover:text-white transition-all';
        }
        updateLayers();
    });

    // Decal Toggle
    const decalBtn = container.querySelector('.kf-btn-decal');
    decalBtn.addEventListener('click', () => {
        isDecalEnabled = !isDecalEnabled;
        if (isDecalEnabled) {
            decalBtn.className = 'kf-btn-decal px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 transition-all flex items-center gap-1.5';
            decalBtn.innerHTML = '<i class="fa-solid fa-shapes text-[11px]"></i> Decals: ON';
        } else {
            decalBtn.className = 'kf-btn-decal px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-white/5 text-gray-500 border border-white/10 hover:text-white transition-all flex items-center gap-1.5';
            decalBtn.innerHTML = '<i class="fa-solid fa-shapes text-[11px]"></i> Decals: OFF';
        }
        updateLayers();
    });

    return container;
}

// Create Touch-Enabled Before/After Split Slider Component (Clean Borderless)
function createBeforeAfterSlider(item) {
    const container = document.createElement('div');
    container.className = 'ba-slider-container overflow-hidden shadow-2xl relative mb-6';
    
    container.innerHTML = `
        <div class="w-full aspect-[16/10] max-h-[600px] relative overflow-hidden flex justify-center items-center">
            <!-- After (Final Render) -->
            <img src="${item.after}" loading="lazy" decoding="async" class="w-full h-full object-contain block mx-auto">
            <span class="absolute top-4 right-4 z-10 px-3 py-1 text-xs font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/10">Render</span>
            
            <!-- Before (Wireframe) clipped overlay -->
            <div class="ba-image-before" style="clip-path: polygon(0 0, 50% 0, 50% 100%, 0 100%);">
                <img src="${item.before}" loading="lazy" decoding="async" class="w-full h-full object-contain block mx-auto">
                <span class="absolute top-4 left-4 z-10 px-3 py-1 text-xs font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/10">Wireframe</span>
            </div>

            <!-- Handle -->
            <div class="ba-handle" style="left: 50%;">
                <div class="ba-handle-button">
                    <i class="fa-solid fa-arrows-left-right"></i>
                </div>
            </div>
        </div>
        ${item.caption ? `<div class="p-3 text-center text-xs text-gray-400 font-light border-t border-white/10">${item.caption}</div>` : ''}
    `;

    // Interactive Dragging (Mouse & Touch)
    const handle = container.querySelector('.ba-handle');
    const beforeImg = container.querySelector('.ba-image-before');
    let isDragging = false;

    const setSliderPosition = (x) => {
        const rect = container.getBoundingClientRect();
        let posX = x - rect.left;
        if (posX < 0) posX = 0;
        if (posX > rect.width) posX = rect.width;
        const percentage = (posX / rect.width) * 100;

        handle.style.left = `${percentage}%`;
        beforeImg.style.clipPath = `polygon(0 0, ${percentage}% 0, ${percentage}% 100%, 0 100%)`;
    };

    const onStart = (e) => {
        isDragging = true;
        const pageX = e.touches ? e.touches[0].pageX : e.pageX;
        setSliderPosition(pageX);
    };

    const onMove = (e) => {
        if (!isDragging) return;
        const pageX = e.touches ? e.touches[0].pageX : e.pageX;
        setSliderPosition(pageX);
    };

    const onEnd = () => { isDragging = false; };

    container.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    container.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);

    return container;
}

function initProjectAnimations() {
    ScrollTrigger.getAll().forEach(t => t.kill());
    gsap.utils.toArray('.project-block').forEach((block) => {
        gsap.from(block, {
            scrollTrigger: {
                trigger: block,
                start: 'top 95%',
                once: true
            },
            y: 40,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'opacity,transform'
        });
    });
}

// Lightbox Logic
function openLightbox(mediaList, startIndex, title, description) {
    currentLightboxMediaList = mediaList.filter(m => m.type === 'image');
    if (currentLightboxMediaList.length === 0) return;
    
    currentProjectTitle = title || '';
    currentProjectDescription = description || '';

    const clickedMedia = mediaList[startIndex];
    currentMediaIndex = currentLightboxMediaList.findIndex(m => m.src === clickedMedia.src);
    if (currentMediaIndex === -1) currentMediaIndex = 0;
    
    updateLightboxMedia();
    
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
        lightbox.classList.remove('opacity-0');
    });
}

function updateLightboxMedia() {
    if (!currentLightboxMediaList[currentMediaIndex]) return;
    const media = currentLightboxMediaList[currentMediaIndex];
    
    lightboxMediaContainer.innerHTML = `
        <img src="${media.src}" class="max-w-full max-h-[82vh] object-contain shadow-2xl">
    `;
    
    lightboxTitle.textContent = currentProjectTitle;
    
    const counterBadge = `<div class="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-widest bg-white/10 text-gray-300 border border-white/10 mb-4">Image ${currentMediaIndex + 1} of ${currentLightboxMediaList.length}</div>`;
    const captionBlock = media.caption ? `<div class="p-3 bg-white/5 border border-white/10 text-white font-medium text-sm mb-4"><i class="fa-solid fa-circle-info text-gray-300 mr-2"></i>${media.caption}</div>` : '';
    const descBlock = currentProjectDescription ? `<div class="text-gray-300 leading-relaxed text-sm font-light space-y-3">${currentProjectDescription}</div>` : '';
    
    lightboxDescription.innerHTML = `${counterBadge}${captionBlock}${descBlock}`;
    
    if (currentLightboxMediaList.length > 1) {
        prevMediaBtn.classList.remove('hidden');
        nextMediaBtn.classList.remove('hidden');
    } else {
        prevMediaBtn.classList.add('hidden');
        nextMediaBtn.classList.add('hidden');
    }
}

function closeLightbox() {
    lightbox.classList.add('opacity-0');
    setTimeout(() => {
        lightbox.classList.add('hidden');
        lightboxMediaContainer.innerHTML = '';
        document.body.style.overflow = '';
    }, 400);
}

if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
if (prevMediaBtn) prevMediaBtn.addEventListener('click', () => {
    currentMediaIndex = (currentMediaIndex - 1 + currentLightboxMediaList.length) % currentLightboxMediaList.length;
    updateLightboxMedia();
});
if (nextMediaBtn) nextMediaBtn.addEventListener('click', () => {
    currentMediaIndex = (currentMediaIndex + 1) % currentLightboxMediaList.length;
    updateLightboxMedia();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.classList.contains('hidden')) {
        closeLightbox();
    }
    if (lightbox && !lightbox.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') prevMediaBtn.click();
        if (e.key === 'ArrowRight') nextMediaBtn.click();
    }
});

// --- Sections Quick-Jump Drawer, Left Rail, Scroll-Spy & Back-to-Top ---
function scrollToSectionTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    const navOffset = 104;
    const topPos = target.getBoundingClientRect().top + window.scrollY - navOffset;
    window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
}

function setSectionsDrawerOpen(open) {
    const drawer = document.getElementById('sections-drawer');
    const backdrop = document.getElementById('sections-backdrop');
    const toggleBtn = document.getElementById('sections-toggle-btn');
    if (!drawer || !backdrop) return;

    isSectionsDrawerOpen = open;
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');

    if (open) {
        backdrop.classList.remove('hidden');
        drawer.classList.remove('hidden');
        requestAnimationFrame(() => {
            backdrop.classList.remove('opacity-0');
            drawer.classList.remove('opacity-0', '-translate-y-2');
        });
    } else {
        backdrop.classList.add('opacity-0');
        drawer.classList.add('opacity-0', '-translate-y-2');
        setTimeout(() => {
            if (!isSectionsDrawerOpen) {
                backdrop.classList.add('hidden');
                drawer.classList.add('hidden');
            }
        }, 220);
    }
}

function buildSectionNavigation(projects) {
    const drawerList = document.getElementById('sections-drawer-list');
    const drawerCount = document.getElementById('drawer-project-count');
    const sideRail = document.getElementById('side-index-rail');

    const items = [
        { selector: '#showreel', label: 'Watch This First', kind: 'core' },
        ...(projects || []).map((p, i) => ({
            selector: `#project-${p.id}`,
            label: p.title,
            indexLabel: String(i + 1).padStart(2, '0'),
            kind: 'project'
        })),
        { selector: '#about', label: 'About & Toolkit', kind: 'core' },
        { selector: '#contact', label: 'Contact', kind: 'core' }
    ];
    navSectionTargets = items;

    if (drawerCount) {
        drawerCount.textContent = `${(projects || []).length} ${(projects || []).length === 1 ? 'Project' : 'Projects'}`;
    }

    if (drawerList) {
        drawerList.innerHTML = '';
        items.filter(item => item.kind === 'project').forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'drawer-section-item';
            btn.dataset.navTarget = item.selector;
            btn.innerHTML = `
                <span class="text-[10px] font-mono text-gray-500 w-5 flex-shrink-0">${item.indexLabel}</span>
                <span class="truncate flex-1">${item.label}</span>
                <i class="fa-solid fa-chevron-right text-[9px] text-white/30"></i>
            `;
            btn.addEventListener('click', () => {
                setSectionsDrawerOpen(false);
                scrollToSectionTarget(item.selector);
            });
            drawerList.appendChild(btn);
        });
    }

    if (sideRail) {
        sideRail.innerHTML = '';
        items.forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'rail-item';
            btn.title = item.label;
            btn.dataset.navTarget = item.selector;
            btn.innerHTML = `
                <span class="rail-dot"></span>
                <span class="rail-label">${item.label}</span>
            `;
            btn.addEventListener('click', () => scrollToSectionTarget(item.selector));
            sideRail.appendChild(btn);
        });
    }

    updateScrollSpy();
}

function updateScrollSpy() {
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        if (window.scrollY > 450) {
            backToTopBtn.classList.add('is-visible');
        } else {
            backToTopBtn.classList.remove('is-visible');
        }
    }

    if (!navSectionTargets.length) return;
    const probeY = window.scrollY + Math.min(window.innerHeight * 0.35, 280);
    let activeSelector = navSectionTargets[0].selector;

    for (const item of navSectionTargets) {
        const el = document.querySelector(item.selector);
        if (!el) continue;
        const elTop = el.getBoundingClientRect().top + window.scrollY;
        if (elTop <= probeY) {
            activeSelector = item.selector;
        }
    }

    document.querySelectorAll('[data-nav-target]').forEach((btn) => {
        if (btn.dataset.navTarget === activeSelector) {
            btn.classList.add('is-active');
        } else {
            btn.classList.remove('is-active');
        }
    });
}

function initNavigationControls() {
    const toggleBtn = document.getElementById('sections-toggle-btn');
    const closeBtn = document.getElementById('sections-close-btn');
    const backdrop = document.getElementById('sections-backdrop');
    const backToTopBtn = document.getElementById('back-to-top');

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => setSectionsDrawerOpen(!isSectionsDrawerOpen));
    }
    if (closeBtn) {
        closeBtn.addEventListener('click', () => setSectionsDrawerOpen(false));
    }
    if (backdrop) {
        backdrop.addEventListener('click', () => setSectionsDrawerOpen(false));
    }
    document.querySelectorAll('[data-jump-target]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-jump-target');
            setSectionsDrawerOpen(false);
            scrollToSectionTarget(target);
        });
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isSectionsDrawerOpen) {
            setSectionsDrawerOpen(false);
        }
    });

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(() => {
                updateScrollSpy();
                scrollTicking = false;
            });
        }
    }, { passive: true });

    updateScrollSpy();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigationControls);
} else {
    initNavigationControls();
}

// --- Auto-Adaptive 4-Season Ambience Engine (Winter / Spring / Summer / Autumn) ---
function getCurrentSeason() {
    const params = new URLSearchParams(window.location.search);
    const forced = (params.get('season') || '').toLowerCase();
    if (['winter', 'spring', 'summer', 'autumn'].includes(forced)) {
        return forced;
    }
    const month = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (month === 11 || month <= 1) return 'winter';
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    return 'autumn';
}

function initSeasonalTheme() {
    const canvas = document.getElementById('seasonal-canvas');
    const toggleBtn = document.getElementById('season-toggle');
    const toggleIcon = document.getElementById('season-toggle-icon');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const seasonMeta = {
        winter: { label: 'Winter Theme', icon: 'fa-regular fa-snowflake' },
        spring: { label: 'Spring Theme', icon: 'fa-solid fa-spa' },
        summer: { label: 'Summer Theme', icon: 'fa-regular fa-sun' },
        autumn: { label: 'Autumn Theme', icon: 'fa-solid fa-leaf' }
    };

    const season = getCurrentSeason();
    const meta = seasonMeta[season] || seasonMeta.winter;

    if (toggleIcon) toggleIcon.className = `${meta.icon} text-base`;
    if (toggleBtn) {
        toggleBtn.title = `Toggle ${meta.label}`;
        toggleBtn.setAttribute('aria-label', `Toggle ${meta.label}`);
    }

    let enabled = true;
    let rafId = null;
    let particles = [];
    let width = 0;
    let height = 0;

    const springColors = ['rgba(251, 207, 232,', 'rgba(249, 168, 212,', 'rgba(253, 242, 248,'];
    const autumnColors = ['rgba(251, 146, 60,', 'rgba(245, 158, 11,', 'rgba(234, 88, 12,', 'rgba(251, 191, 36,'];
    const summerColors = ['rgba(253, 224, 71,', 'rgba(251, 191, 36,', 'rgba(255, 247, 205,'];

    const createParticles = () => {
        const isMobile = width < 640;
        const count = season === 'winter'
            ? (isMobile ? 34 : 60)
            : season === 'summer'
                ? (isMobile ? 22 : 40)
                : (isMobile ? 18 : 34);

        particles = Array.from({ length: count }, () => {
            if (season === 'winter') {
                return {
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: 1.1 + Math.random() * 2.4,
                    speedY: 0.35 + Math.random() * 0.85,
                    driftAmp: 0.25 + Math.random() * 0.6,
                    phase: Math.random() * Math.PI * 2,
                    phaseSpeed: 0.008 + Math.random() * 0.015,
                    opacity: 0.22 + Math.random() * 0.55
                };
            }
            if (season === 'summer') {
                return {
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: 1.2 + Math.random() * 2.2,
                    speedX: (Math.random() - 0.5) * 0.35,
                    speedY: -0.15 - Math.random() * 0.35,
                    phase: Math.random() * Math.PI * 2,
                    phaseSpeed: 0.015 + Math.random() * 0.025,
                    colorBase: summerColors[Math.floor(Math.random() * summerColors.length)],
                    maxOpacity: 0.35 + Math.random() * 0.45
                };
            }
            // Spring petals or Autumn leaves
            const palette = season === 'spring' ? springColors : autumnColors;
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                rx: (season === 'spring' ? 3.2 : 4.2) + Math.random() * 3.2,
                ry: (season === 'spring' ? 1.8 : 2.3) + Math.random() * 1.8,
                speedY: 0.45 + Math.random() * 0.75,
                driftAmp: 0.5 + Math.random() * 0.9,
                phase: Math.random() * Math.PI * 2,
                phaseSpeed: 0.01 + Math.random() * 0.016,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.03,
                colorBase: palette[Math.floor(Math.random() * palette.length)],
                opacity: 0.32 + Math.random() * 0.45
            };
        });
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createParticles();
    };

    const draw = () => {
        if (!enabled || document.hidden) {
            rafId = null;
            return;
        }
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
            if (season === 'winter') {
                p.y += p.speedY;
                p.phase += p.phaseSpeed;
                p.x += Math.sin(p.phase) * p.driftAmp;
                if (p.y > height + 6) { p.y = -6; p.x = Math.random() * width; }
                if (p.x > width + 6) p.x = -6;
                if (p.x < -6) p.x = width + 6;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(226, 240, 255, ${p.opacity})`;
                ctx.fill();
            } else if (season === 'summer') {
                p.x += p.speedX + Math.sin(p.phase) * 0.2;
                p.y += p.speedY;
                p.phase += p.phaseSpeed;
                if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
                if (p.x > width + 10) p.x = -10;
                if (p.x < -10) p.x = width + 10;

                const glow = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase))) * p.maxOpacity;
                const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5);
                grad.addColorStop(0, `${p.colorBase} ${glow})`);
                grad.addColorStop(1, `${p.colorBase} 0)`);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Spring sakura petals & Autumn leaves
                p.y += p.speedY;
                p.phase += p.phaseSpeed;
                p.x += Math.sin(p.phase) * p.driftAmp + (season === 'autumn' ? 0.25 : 0.15);
                p.rot += p.rotSpeed;

                if (p.y > height + 14) { p.y = -14; p.x = Math.random() * width; }
                if (p.x > width + 14) p.x = -14;
                if (p.x < -14) p.x = width + 14;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = `${p.colorBase} ${p.opacity})`;
                ctx.beginPath();
                if (season === 'spring') {
                    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
                } else {
                    // Sleek pointed autumn leaf silhouette
                    ctx.moveTo(-p.rx, 0);
                    ctx.quadraticCurveTo(0, -p.ry * 1.4, p.rx, 0);
                    ctx.quadraticCurveTo(0, p.ry * 1.4, -p.rx, 0);
                }
                ctx.fill();
                ctx.restore();
            }
        }

        rafId = requestAnimationFrame(draw);
    };

    const applyState = () => {
        document.body.classList.remove('season-winter', 'season-spring', 'season-summer', 'season-autumn');
        if (enabled) {
            document.body.classList.add(`season-${season}`);
        }
        canvas.style.opacity = enabled ? '1' : '0';
        if (toggleBtn) {
            toggleBtn.classList.toggle('is-active', enabled);
            toggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        }
        if (enabled && !rafId) {
            draw();
        } else if (!enabled && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
            ctx.clearRect(0, 0, width, height);
        }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && enabled && !rafId) draw();
    });

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            enabled = !enabled;
            applyState();
        });
    }

    applyState();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSeasonalTheme);
} else {
    initSeasonalTheme();
}

// Dynamic Year
document.getElementById('year').textContent = new Date().getFullYear();