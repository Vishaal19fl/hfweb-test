console.log('✅ main.js is loading...');
// --- Data ---
const industries = [
    { id: "ecommerce", title: "E-commerce", subtitle: "Retail & Marketplaces", icon: "solar:cart-large-minimalistic-linear", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80", url: "templates/e-commerce.html" },
    { id: "saas", title: "SaaS & Tech", subtitle: "Software & Platforms", icon: "solar:code-circle-linear", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80", url: "templates/saas-tech.html" },
    { id: "healthcare", title: "Healthcare", subtitle: "Clinics & Services", icon: "solar:heart-pulse-linear", image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&q=80", url: "templates/healthcare.html" },
    { id: "education", title: "Education", subtitle: "Schools & E-Learning", icon: "solar:book-linear", image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&q=80", url: "templates/education.html" },
    { id: "retail", title: "Retail", subtitle: "In-store & POS", icon: "solar:shop-linear", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80", url: "templates/retail.html" },
    { id: "logistics", title: "Logistics", subtitle: "Supply Chain", icon: "solar:box-linear", image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&q=80", url: "templates/logistics.html" }
];

const goals = [
    { id: "fast-resolution", title: "Fast Resolution", subtitle: "Reduce response times", icon: "solar:bolt-linear", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80" },
    { id: "reduce-costs", title: "Reduce Costs", subtitle: "AI & Automation", icon: "solar:chart-2-linear", image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=80" },
    { id: "automation", title: "Automation", subtitle: "Eliminate repetitive tasks", icon: "solar:settings-minimalistic-linear", image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&q=80" }
];

const products = [
    { name: "Help Desk", icon: "solar:inbox-line-bold-duotone", desc: "Intuitive ticketing system & knowledge base" },
    { name: "HappyFox AI", icon: "solar:stars-minimalistic-bold-duotone", desc: "AI-powered support experiences" },
    { name: "Chatbot", icon: "solar:ghost-smile-bold-duotone", desc: "Personalized & scalable self-service" },
    { name: "Autopilot", icon: "solar:rocket-2-bold-duotone", desc: "AI agents for support automation" },
    { name: "Live Chat", icon: "solar:chat-round-dots-bold-duotone", desc: "Real-time customer conversations" },
    { name: "Service Desk", icon: "solar:monitor-smartphone-bold-duotone", desc: "ITSM with speed and efficiency" },
    { name: "Assist AI", icon: "solar:magic-stick-3-bold-duotone", desc: "AI assistant for employee support" },
    { name: "Workflows", icon: "solar:widget-5-bold-duotone", desc: "End-to-end process automation" },
    { name: "Business Intelligence", icon: "solar:chart-square-bold-duotone", desc: "Advanced insights & dashboards" }
];

const heroTexts = ["E-commerce", "SaaS & Tech", "Healthcare", "Education", "Retail", "Logistics"];

// --- State ---
let currentCardIndex = { industry: 1, goal: 1 }; // Start with center card (index 1) active
let hasPopupShown = false;
let userSelection = { industry: '', goal: '' };
let lastScrollTop = 0;
let queryCount = 0;

// --- Journey Mode State ---
let currentMode = 'browse'; // 'browse' | 'journey'
let currentJourneyStep = 'intro'; // 'intro' | 'products' | 'questions' | 'demo'
let journeyNudgeDismissed = false;
let journeyNudgeShown = false;

// --- DOM Elements ---
const popup = document.getElementById('personalization-popup');
const popupSlide1 = document.getElementById('industry-cards');
const popupSlide2 = document.getElementById('goal-cards');
const popupLoading = document.getElementById('popup-loading');
let awardsSection;
let mainFooter;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize AOS
    AOS.init({
        duration: 800,
        easing: 'ease-out-cubic',
        once: false, // Allow animation to happen multiple times
        mirror: true // Animate elements out while scrolling past them
    });

    initHeroAnimation();

    awardsSection = document.getElementById('awards-section');
    mainFooter = document.getElementById('main-footer'); // Assign the footer element

    // Initialize Popup Contents
    renderCarousel('industry-cards', industries, 'industry');
    renderCarousel('goal-cards', goals, 'goal');

    // Ensure initial state of popup slides for animation control
    if (popupSlide1) {
        popupSlide1.style.opacity = '1';
        popupSlide1.style.pointerEvents = 'auto';
    }
    if (popupSlide2) {
        popupSlide2.style.opacity = '0';
        popupSlide2.style.pointerEvents = 'none';
    }

    // Scroll Trigger used to show popup
    window.addEventListener('scroll', handleScrollLogic, { passive: true });

    // Arrow Event Listeners
    const prevBtn = document.getElementById('prev-card-btn');
    const nextBtn = document.getElementById('next-card-btn');
    if (prevBtn) prevBtn.onclick = () => rotateCards('prev');
    if (nextBtn) nextBtn.onclick = () => rotateCards('next');

    // Custom Industry Input Logic
    const customInput = document.querySelector('.popup-input');
    const customBtn = document.querySelector('.popup-go-btn');

    if (customInput && customBtn) {
        customBtn.addEventListener('click', () => {
            if (customInput.value.trim()) handleCustomIndustry(customInput.value.trim());
        });

        customInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && customInput.value.trim()) {
                handleCustomIndustry(customInput.value.trim());
            }
        });
    }
});

function handleCustomIndustry(industryName) {
    // 1. Close Popup immediately
    if (popup) {
        popup.classList.add('translate-y-[110%]');
        popup.classList.remove('translate-y-0', 'translate-y-[85%]');
    }

    // 2. Activate Journey Mode if not active
    if (currentMode !== 'journey') {
        activateJourneyMode();
    }

    // 3. Add Dynamic Query Milestone to Sidebar
    queryCount++;
    const milestoneContainer = document.querySelector('.journey-timeline .space-y-6');
    if (milestoneContainer) {
        const newMilestone = document.createElement('div');
        newMilestone.className = 'milestone active cursor-pointer query-item animate-fade-in-up';
        newMilestone.setAttribute('data-step', `query-${queryCount}`);
        newMilestone.innerHTML = `
            <div class="flex items-center gap-4">
                <div class="milestone-dot w-8 h-8 rounded-full bg-transparent border border-orange-500/50 flex items-center justify-center text-orange-500 text-xs font-medium z-10">
                    <iconify-icon icon="solar:magnifer-linear" width="16"></iconify-icon>
                </div>
                <div>
                    <p class="text-sm font-medium text-white">Query ${queryCount}</p>
                    <p class="text-xs text-neutral-500">${industryName}</p>
                </div>
            </div>
        `;

        // Insert before the Demo milestone (last one)
        const demoMilestone = milestoneContainer.lastElementChild;
        milestoneContainer.insertBefore(newMilestone, demoMilestone);
    }

    // 4. Show Loader (Sidebar is z-110, so it stays on top)
    const journeyLoading = document.getElementById('journey-loading');
    const journeyLoadingText = document.getElementById('journey-loading-text');

    if (journeyLoading) {
        journeyLoading.classList.remove('hidden');
        void journeyLoading.offsetWidth; // Force reflow
        journeyLoading.classList.add('active');

        if (journeyLoadingText) {
            journeyLoadingText.textContent = `Analyzing Query ${queryCount}...`;
        }
    }

    // 5. Simulation finish - Redirect if match found, else show index
    setTimeout(() => {
        // Check if input matches an industry (simple fuzzy match)
        const match = industries.find(i =>
            i.title.toLowerCase().includes(industryName.toLowerCase()) ||
            industryName.toLowerCase().includes(i.title.toLowerCase())
        );

        if (match && match.url) {
            window.location.href = match.url;
            return;
        }

        // Just hide the loader to reveal the index page again (Fallback)
        if (journeyLoading) {
            journeyLoading.classList.remove('active');
            setTimeout(() => {
                journeyLoading.classList.add('hidden');
            }, 600);
        }

        // Ensure we are at the top to see the hero
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2000);
}

// --- Scroll & Popup Logic (Robust) ---
function handleScrollLogic() {
    // Only show the personalization popup nudge in Journey mode
    if (currentMode !== 'journey') return;

    const st = window.pageYOffset || document.documentElement.scrollTop;
    const winHeight = window.innerHeight;

    const isScrollingDown = st > lastScrollTop;
    lastScrollTop = st <= 0 ? 0 : st;

    // Ensure awardsSection is available before proceeding
    const awardsSection = document.getElementById('awards-section');
    if (!awardsSection) return;

    // Trigger Point: Bottom of the awards section has crossed 75% of the viewport height
    const sectionBottom = awardsSection.offsetTop + awardsSection.offsetHeight;
    const triggerPoint = sectionBottom;

    // Condition to SHOW POPUP: Trigger when the bottom of awards section is at 75% scroll depth
    if (isScrollingDown && (st + winHeight * 0.75) >= triggerPoint) {
        if (!popup.classList.contains('translate-y-0')) {
            showPopup();
        }
    }
    // Condition to HIDE POPUP: Hide if scrolling back up
    else if (!isScrollingDown && (st + winHeight * 0.75) < triggerPoint) {
        if (popup.classList.contains('translate-y-0') || popup.classList.contains('translate-y-[85%]')) {
            hidePopup();
        }
    }
}

function showPopup() {
    if (popup) {
        popup.classList.remove('translate-y-[110%]', 'translate-y-[85%]');
        popup.classList.add('translate-y-0');
    }
}

function hidePopup() {
    if (popup) {
        popup.classList.remove('translate-y-0', 'translate-y-[85%]');
        popup.classList.add('translate-y-[110%]');
    }
}

window.togglePopup = function () {
    if (popup.classList.contains('translate-y-0')) {
        popup.classList.remove('translate-y-0');
        popup.classList.add('translate-y-[85%]');
    } else {
        popup.classList.remove('translate-y-[85%]');
        popup.classList.add('translate-y-0');
    }
}

// --- Hero Animation (Fixed) ---
function initHeroAnimation() {
    const container = document.getElementById('dynamic-text-container');
    if (!container) {
        console.error("Hero container not found!");
        return;
    }

    container.innerHTML = '';
    const textElement = document.createElement('div');
    // Set base classes. The 'animate-*' classes will be added/removed.
    textElement.className = 'w-full h-full flex items-center justify-center text-center text-orange-500';
    container.appendChild(textElement);

    let currentIndex = 0;
    const totalItems = heroTexts.length;

    // Set initial text without animation
    textElement.textContent = heroTexts[currentIndex];

    // Interval to change text
    setInterval(() => {
        // 1. Animate out
        textElement.classList.add('animate-roll-up-out');

        // 2. Wait for animation to finish, then swap text and animate in
        setTimeout(() => {
            // Update text content
            currentIndex = (currentIndex + 1) % totalItems;
            textElement.textContent = heroTexts[currentIndex];

            // 3. Swap animation classes
            textElement.classList.remove('animate-roll-up-out');
            textElement.classList.add('animate-roll-up-in');

            // 4. (Optional but good practice) Remove the 'in' animation class after it has finished
            // so the element is in a clean state for the next 'out' animation.
            setTimeout(() => {
                textElement.classList.remove('animate-roll-up-in');
            }, 500); // Duration of the 'in' animation

        }, 500); // Duration of the 'out' animation

    }, 2000); // Total cycle time
}

// --- Carousel Logic (Rummy Style) ---
function renderCarousel(containerId, data, type) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    data.forEach((item, index) => {
        const card = document.createElement('div');
        // Initial class will be set by updateCarouselPositions
        card.className = 'p-card glass-card group';
        card.innerHTML = `
            <!-- Background Image -->
            <div class="absolute inset-0 z-0">
                <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover opacity-50 transition-transform duration-700 group-hover:scale-110">
                <div class="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent"></div>
                <div class="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            <!-- Shine Effect -->
            <div class="absolute inset-0 z-10 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none"></div>

            <!-- Card Content -->
            <div class="relative z-20">
                <div class="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 transition-all duration-300 group-hover:bg-orange-500/20 group-hover:border-orange-500/40">
                    <iconify-icon icon="${item.icon}" class="card-icon" style="margin-bottom: 0; font-size: 1.5rem;"></iconify-icon>
                </div>
                <h3 class="card-title text-xl font-semibold text-white mb-2">${item.title}</h3>
                <p class="card-subtitle text-sm text-neutral-400 leading-relaxed">${item.subtitle}</p>
            </div>

            <div class="card-chevron z-20">
                <iconify-icon icon="solar:alt-arrow-right-bold" class="text-orange-500" width="28"></iconify-icon>
            </div>
        `;

        // Handle Hover to bring to front if not active
        card.addEventListener('mouseenter', () => {
            if (index !== currentCardIndex[type]) {
                // Logic to just create visual hover effect handled by CSS
            }
        });

        card.onclick = (e) => {
            e.stopPropagation();
            handleCardClick(type, index, data);
        };
        container.appendChild(card);
    });
    updateCarouselPositions(containerId, currentCardIndex[type]);
}

function updateCarouselPositions(containerId, activeIndex) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const cards = container.querySelectorAll('.p-card');

    cards.forEach((card, i) => {
        // Reset classes
        card.className = 'p-card glass-card';

        const offset = i - activeIndex;

        if (offset === 0) card.classList.add('is-active');
        else if (offset === -1) card.classList.add('is-left');
        else if (offset === 1) card.classList.add('is-right');
        else if (offset < -1) card.classList.add('is-far-left');
        else if (offset > 1) card.classList.add('is-far-right');
    });
}

function rotateCards(direction) {
    const isIndustryVisible = !document.getElementById('industry-cards').classList.contains('hidden');
    const type = isIndustryVisible ? 'industry' : 'goal';
    const containerId = isIndustryVisible ? 'industry-cards' : 'goal-cards';
    const dataSet = isIndustryVisible ? industries : goals;

    let newIndex = currentCardIndex[type];

    if (direction === 'next') {
        newIndex++;
        if (newIndex >= dataSet.length) newIndex = 0;
    } else {
        newIndex--;
        if (newIndex < 0) newIndex = dataSet.length - 1;
    }

    currentCardIndex[type] = newIndex;
    updateCarouselPositions(containerId, newIndex);
}

function handleCardClick(type, clickedIndex, data) {
    const containerId = type === 'industry' ? 'industry-cards' : 'goal-cards';

    if (clickedIndex !== currentCardIndex[type]) {
        // Rotate to the clicked card
        currentCardIndex[type] = clickedIndex;
        updateCarouselPositions(containerId, clickedIndex);
        return;
    } else {
        // Clicked Active Card -> Proceed
        if (type === 'industry') {
            userSelection.industry = data[clickedIndex].title;
            transitionToPopupStep2();
        } else {
            userSelection.goal = data[clickedIndex].title;
            finishPopupFlow();
        }
    }
}

function transitionToPopupStep2() {
    if (!popupSlide1 || !popupSlide2) return;

    // 1. Animate Industry Cards OUT with a 3D flip/shuffle effect
    const industryCards = popupSlide1.querySelectorAll('.p-card');

    industryCards.forEach((card, i) => {
        // Staggered exit - cards flip up and fade out
        setTimeout(() => {
            card.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            card.style.transform = 'translateX(-50%) translateY(-80px) rotateX(45deg) scale(0.8)';
            card.style.opacity = '0';
        }, i * 80);
    });

    // Wait for exit animation to complete
    setTimeout(() => {
        // Hide industry cards container
        popupSlide1.style.opacity = '0';
        popupSlide1.style.pointerEvents = 'none';

        // Update chip text to show "What's your goal?"
        const chipText = document.getElementById('popup-chip-text');
        if (chipText) chipText.textContent = "What's your goal?";

        // Reset goal index to center (index 1)
        currentCardIndex['goal'] = 1;

        // Prepare goal cards - initially invisible and below
        const goalCards = popupSlide2.querySelectorAll('.p-card');
        goalCards.forEach((card) => {
            card.style.transition = 'none';
            card.style.opacity = '0';
            card.style.transform = 'translateX(-50%) translateY(100px) scale(0.8)';
        });

        // Show goal cards container
        popupSlide2.style.opacity = '1';
        popupSlide2.style.pointerEvents = 'auto';

        // Brief delay before animating in
        setTimeout(() => {
            // Update positions first (this sets the target transforms)
            updateCarouselPositions('goal-cards', 1);

            // Animate goal cards IN with staggered timing
            goalCards.forEach((card, i) => {
                setTimeout(() => {
                    card.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
                    // The updateCarouselPositions already set the right classes,
                    // we just need to make them visible
                    card.style.opacity = '';
                    card.style.transform = '';
                }, i * 100);
            });
        }, 50);

    }, 500 + (industryCards.length * 80)); // Wait for all cards to finish exit animation
}

function finishPopupFlow() {
    // 1. Animate Goal Cards Out (Feedback that selection occurred)
    const goalCards = popupSlide2.querySelectorAll('.p-card');
    goalCards.forEach((card, i) => {
        // Immediate fly out
        card.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        card.style.transform = 'translateY(-100px) scale(0.9)';
        card.style.opacity = '0';
    });

    // 2. Show Full Screen Loader after a short delay
    setTimeout(() => {
        // Hide the inline popup immediately so it's not visible when loader fades out
        if (popup) {
            popup.classList.add('translate-y-[110%]');
            popup.classList.remove('translate-y-0', 'translate-y-[85%]');
        }

        // Show Journey Loader
        const journeyLoading = document.getElementById('journey-loading');
        const journeyLoadingText = document.getElementById('journey-loading-text');

        if (journeyLoading) {
            journeyLoading.classList.remove('hidden');
            // Force reflow
            void journeyLoading.offsetWidth;
            journeyLoading.classList.add('active');

            if (journeyLoadingText) {
                journeyLoadingText.textContent = `Personalizing for ${userSelection.industry}...`;
            }
        }

        // 3. Wait for loader, then REDIRECT to Template Page
        setTimeout(() => {
            // Find the URL for the selected industry
            const selectedIndustry = industries.find(i => i.title === userSelection.industry);

            if (selectedIndustry && selectedIndustry.url) {
                // Redirect
                window.location.href = selectedIndustry.url;
            } else {
                // Fallback (e.g. if custom search or no match) - keeping old behavior just in case
                activateJourneyMode();
                showPersonalizedSolution(userSelection.industry, userSelection.goal);

                // Hide Loader
                setTimeout(() => {
                    if (journeyLoading) {
                        journeyLoading.classList.remove('active');
                        setTimeout(() => {
                            journeyLoading.classList.add('hidden');
                        }, 600);
                    }
                }, 800);
            }

        }, 1500);

    }, 300);
}
function showPersonalizedSolution(industry, goal) {
    // Reveal tailored milestone in sidebar
    const tailoredMilestone = document.getElementById('milestone-tailored');
    if (tailoredMilestone) tailoredMilestone.classList.remove('hidden');

    // 1. Update the Hero section for personalization
    const heroTitle = document.querySelector('#main-site h1');
    const heroSub = document.getElementById('hero-subheadline');
    const badge = document.getElementById('hero-industry-badge');

    if (badge) badge.textContent = industry;

    // Clear dynamic text and set a static personalized one
    const dynamicContainer = document.getElementById('dynamic-text-container');
    if (dynamicContainer) {
        dynamicContainer.innerHTML = `<div class="w-full h-full flex items-center justify-center text-center text-orange-500 animate-fade-in-up">${industry}</div>`;
    }

    if (heroTitle) {
        heroTitle.innerHTML = `The perfect solution for <span class="text-orange-500">${industry}</span> teams`;
    }

    if (heroSub) {
        heroSub.textContent = `We've tailored HappyFox to help you achieve your goal: ${goal}. Here's your personalized setup.`;
    }

    // 2. Filter or highlight relevant products
    const products = document.querySelectorAll('#products-section .glass-card');
    products.forEach(card => {
        // Highlighting effect
        card.style.transition = 'all 0.5s ease';
        card.style.borderColor = 'rgba(255, 102, 0, 0.2)';
        card.style.transform = 'scale(0.98)';
        card.style.opacity = '0.7';
    });

    // Pick 3 "Recommended" products based on industry/goal (simplified logic)
    const recommendedIndices = [0, 1, 5]; // Help Desk, AI, Service Desk
    recommendedIndices.forEach(idx => {
        if (products[idx]) {
            products[idx].style.opacity = '1';
            products[idx].style.transform = 'scale(1.02)';
            products[idx].style.borderColor = 'rgba(255, 102, 0, 0.6)';
            products[idx].style.boxShadow = '0 0 30px rgba(255, 102, 0, 0.1)';

            // Add a "Recommended" badge
            if (!products[idx].querySelector('.rec-badge')) {
                const badge = document.createElement('span');
                badge.className = 'rec-badge absolute top-4 right-4 text-[9px] uppercase tracking-widest text-orange-500 font-bold px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20';
                badge.textContent = 'Highly Recommended';
                products[idx].style.position = 'relative';
                products[idx].appendChild(badge);
            }
        }
    });

    // 3. Update Sidebar Milestones
    updateMilestones('tailored');

    // 4. Scroll to top to see the new hero
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    // ... (Existing product render code if needed)
}

// ============================================
// JOURNEY MODE FUNCTIONS
// ============================================

// DOM Elements for Journey Mode
const journeySidebar = document.getElementById('journey-sidebar');
const journeyNudge = document.getElementById('journey-nudge');
const mainSite = document.getElementById('main-site');
const browseModeBtn = document.getElementById('browse-mode-btn');
const journeyModeBtn = document.getElementById('journey-mode-btn');

// Initialize Journey Mode on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    initJourneyMode();
});

function initJourneyMode() {
    // Setup mode toggle buttons
    if (browseModeBtn) {
        browseModeBtn.addEventListener('click', () => setMode('browse'));
    }
    if (journeyModeBtn) {
        journeyModeBtn.addEventListener('click', () => setMode('journey'));
    }

    // Show smart nudge after scroll past hero section
    window.addEventListener('scroll', handleJourneyNudge, { passive: true });

    // Also show nudge after 15 seconds if user hasn't dismissed
    setTimeout(() => {
        if (!journeyNudgeDismissed && !journeyNudgeShown && currentMode === 'browse') {
            showJourneyNudge();
        }
    }, 15000);
}

// Mode Toggle
function setMode(mode) {
    currentMode = mode;

    if (mode === 'browse') {
        deactivateBrowseMode();
    } else {
        activateJourneyMode();
    }

    updateModeToggleUI();
}

function updateModeToggleUI() {
    if (browseModeBtn && journeyModeBtn) {
        if (currentMode === 'browse') {
            browseModeBtn.classList.add('active');
            journeyModeBtn.classList.remove('active');
        } else {
            browseModeBtn.classList.remove('active');
            journeyModeBtn.classList.add('active');
        }
    }
}

// Activate Journey Mode
window.activateJourneyMode = function () {
    currentMode = 'journey';
    currentJourneyStep = 'intro';

    // Show journey-end-section
    const endSection = document.getElementById('journey-end-section');
    if (endSection) endSection.classList.remove('hidden');

    // Hide nudge if visible
    dismissJourneyNudge();

    // Show sidebar with animation
    if (journeySidebar) {
        journeySidebar.classList.add('active');
    }

    // Adjust main content
    if (mainSite) {
        mainSite.classList.add('journey-active');
    }

    // Show Journey Mode sections
    const journeyEndSection = document.getElementById('journey-end-section');
    if (journeyEndSection) {
        journeyEndSection.classList.remove('hidden');
    }

    // Update toggle UI
    updateModeToggleUI();

    // Scroll to top for journey start
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Ensure floating UI shifts with sidebar immediately
    if (popup) {
        // Reset any manual positioning if necessary, but CSS handles the shift
    }

    // Update milestones
    updateMilestones('intro');

    // Animate welcome text word-by-word
    // setTimeout(() => {
    //     animateJourneyWelcome();
    // }, 600);
}

// Deactivate Journey Mode (Back to Browse)
function deactivateBrowseMode() {
    currentMode = 'browse';

    // Hide sidebar
    if (journeySidebar) {
        journeySidebar.classList.remove('active');
    }

    // Reset main content
    if (mainSite) {
        mainSite.classList.remove('journey-active');
    }

    // Hide Journey Mode sections
    const journeyEndSection = document.getElementById('journey-end-section');
    const journeyQuestionsSection = document.getElementById('journey-questions-section');
    if (journeyEndSection) journeyEndSection.classList.add('hidden');
    if (journeyQuestionsSection) journeyQuestionsSection.classList.add('hidden');

    updateModeToggleUI();
}

// Smart Nudge Functions
function handleJourneyNudge() {
    if (journeyNudgeDismissed || journeyNudgeShown || currentMode === 'journey') return;

    const scrolled = window.scrollY;
    const heroHeight = window.innerHeight * 0.8;

    // Show nudge when user scrolls past 80% of hero
    if (scrolled > heroHeight) {
        showJourneyNudge();
    }
}

function showJourneyNudge() {
    if (journeyNudgeShown || journeyNudgeDismissed) return;
    journeyNudgeShown = true;

    if (journeyNudge) {
        journeyNudge.classList.add('show');
    }
}

window.dismissJourneyNudge = function () {
    journeyNudgeDismissed = true;

    if (journeyNudge) {
        journeyNudge.classList.remove('show');
    }
}

// Milestone Navigation
window.navigateToStep = function (step) {
    if (currentMode !== 'journey') return;

    currentJourneyStep = step;
    updateMilestones(step);

    // Scroll to appropriate section
    const sectionMap = {
        'intro': 0,
        'products': document.getElementById('products-section')?.offsetTop - 100,
        'questions': document.getElementById('main-footer')?.offsetTop - 300,
        'tailored': 0, // Tailored view is usually at the top/hero
        'demo': document.getElementById('main-footer')?.offsetTop
    };

    const scrollPosition = sectionMap[step] || 0;
    window.scrollTo({ top: scrollPosition, behavior: 'smooth' });
}

function updateMilestones(activeStep) {
    const milestones = document.querySelectorAll('.milestone');
    const steps = ['intro', 'products', 'questions', 'tailored', 'demo'];
    const activeStepIndex = steps.indexOf(activeStep);

    milestones.forEach((milestone) => {
        const dot = milestone.querySelector('.milestone-dot');
        const title = milestone.querySelector('p:first-child');

        // Get the step from data attribute instead of using array index
        const milestoneStep = milestone.dataset.step;
        const milestoneStepIndex = steps.indexOf(milestoneStep);

        // Skip if milestone doesn't have a valid step
        if (milestoneStepIndex === -1) return;

        milestone.classList.remove('active', 'completed');

        // Reset all dot classes first
        if (dot) {
            dot.classList.remove('bg-green-600', 'border-green-600', 'text-white');
            dot.classList.remove('bg-orange-500', 'border-orange-500');
        }
        if (title) {
            title.classList.remove('text-white');
        }

        if (milestoneStepIndex < activeStepIndex) {
            // Completed
            milestone.classList.add('completed');
            if (dot) {
                dot.classList.remove('bg-neutral-800', 'border-neutral-700', 'text-neutral-500');
                dot.classList.add('bg-green-600', 'border-green-600', 'text-white');
            }
            if (title) {
                title.classList.remove('text-neutral-400');
                title.classList.add('text-white');
            }
        } else if (milestoneStepIndex === activeStepIndex) {
            // Active
            milestone.classList.add('active');
            if (dot) {
                dot.classList.remove('bg-neutral-800', 'border-neutral-700', 'text-neutral-500');
            }
            if (title) {
                title.classList.remove('text-neutral-400');
                title.classList.add('text-white');
            }
        } else {
            // Upcoming
            if (dot) {
                dot.classList.add('bg-neutral-800', 'border-neutral-700', 'text-neutral-500');
            }
            if (title) {
                title.classList.add('text-neutral-400');
                title.classList.remove('text-white');
            }
        }
    });
}

// Restart Journey
window.restartJourney = function () {
    currentJourneyStep = 'intro';
    userSelection = { industry: '', goal: '' };

    updateMilestones('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Re-animate welcome
    setTimeout(() => {
        animateJourneyWelcome();
    }, 600);
}

// Word-by-Word Animation for Journey Welcome
function animateJourneyWelcome() {
    const heroTitle = document.querySelector('#main-site h1');
    if (!heroTitle || heroTitle.dataset.animated === 'true') return;

    // Mark as animated to prevent re-animation
    heroTitle.dataset.animated = 'true';

    const text = heroTitle.innerText.trim();
    const words = text.split(/\s+/); // Split by any whitespace (robust)

    heroTitle.innerHTML = '';
    heroTitle.style.perspective = '400px';

    words.forEach((word, index) => {
        const span = document.createElement('span');
        span.className = 'word-animate inline-block';
        span.textContent = word;
        // Use margin-right for reliable spacing between inline-block elements
        span.style.marginRight = '0.25em';
        span.style.animationDelay = `${index * 80}ms`;
        heroTitle.appendChild(span);
    });
}

// Track scroll position for milestone updates in Journey Mode
window.addEventListener('scroll', () => {
    if (currentMode !== 'journey') return;

    const scrollY = window.scrollY;
    const productsSection = document.getElementById('products-section');
    const awardsSection = document.getElementById('awards-section');
    const journeyEndSection = document.getElementById('journey-end-section');

    let newStep = 'intro';

    // Use journey-end-section for demo, awards for questions
    if (journeyEndSection && scrollY > journeyEndSection.offsetTop - 300) {
        newStep = 'demo';
    } else if (awardsSection && scrollY > awardsSection.offsetTop + awardsSection.offsetHeight - 200) {
        newStep = 'questions';
    } else if (awardsSection && scrollY > awardsSection.offsetTop - 200) {
        newStep = 'questions';
    } else if (productsSection && scrollY > productsSection.offsetTop - 200) {
        newStep = 'products';
    }

    if (newStep !== currentJourneyStep) {
        currentJourneyStep = newStep;
        updateMilestones(newStep);
    }
}, { passive: true });

// ============================================
// QUERY HANDLING SYSTEM
// ============================================

let userQueries = [];

// Initialize query input handlers
document.addEventListener('DOMContentLoaded', () => {
    // Sidebar input
    const sidebarInput = document.getElementById('sidebar-input');
    const sidebarSubmitBtn = document.getElementById('sidebar-submit-btn');

    if (sidebarInput && sidebarSubmitBtn) {
        sidebarSubmitBtn.addEventListener('click', () => handleQuerySubmit(sidebarInput));
        sidebarInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleQuerySubmit(sidebarInput);
        });
    }

    // Main Journey Q&A input
    const journeyInput = document.getElementById('journey-input');
    const journeySubmitBtn = document.getElementById('journey-submit-btn');

    if (journeyInput && journeySubmitBtn) {
        journeySubmitBtn.addEventListener('click', () => handleQuerySubmit(journeyInput));
        journeyInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleQuerySubmit(journeyInput);
        });
    }
});

// Handle query submission
function handleQuerySubmit(inputElement) {
    const query = inputElement.value.trim();
    if (!query) return;

    // Clear input
    inputElement.value = '';

    // Add query to history
    addQueryToHistory(query);

    // Show loading animation
    showJourneyLoading(query);

    // Process query and show results
    setTimeout(() => {
        hideJourneyLoading();
        showQueryResults(query);
    }, 2000); // Simulate processing time
}

// Add query to sidebar history
function addQueryToHistory(query) {
    userQueries.push(query);

    const queryHistory = document.getElementById('query-history');
    const queryList = document.getElementById('query-list');

    if (!queryHistory || !queryList) return;

    // Show query history container
    queryHistory.classList.remove('hidden');

    // Create query item
    const queryItem = document.createElement('div');
    queryItem.className = 'query-item flex items-center gap-3 p-2 rounded-lg bg-neutral-800/50 border border-neutral-700 cursor-pointer hover:bg-neutral-700/50 hover:border-orange-500/30 transition-all animate-fade-in';
    queryItem.innerHTML = `
        <div class="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0">
            <iconify-icon icon="solar:chat-line-linear" class="text-orange-500 text-xs"></iconify-icon>
        </div>
        <p class="text-xs text-white truncate flex-1">${query}</p>
    `;

    // Add click handler to re-show results
    queryItem.addEventListener('click', () => {
        showJourneyLoading(query);
        setTimeout(() => {
            hideJourneyLoading();
            showQueryResults(query);
        }, 1000);
    });

    // Add to list (at top)
    queryList.insertBefore(queryItem, queryList.firstChild);

    // Animate in
    queryItem.style.opacity = '0';
    queryItem.style.transform = 'translateX(-20px)';
    setTimeout(() => {
        queryItem.style.transition = 'all 0.4s ease-out';
        queryItem.style.opacity = '1';
        queryItem.style.transform = 'translateX(0)';
    }, 50);
}

// Show loading overlay
function showJourneyLoading(query) {
    const loading = document.getElementById('journey-loading');
    const loadingText = document.getElementById('journey-loading-text');

    if (loading && loadingText) {
        loadingText.textContent = `"${query}"`;
        loading.classList.remove('hidden');
        loading.classList.add('flex');

        // Animate in
        loading.style.opacity = '0';
        setTimeout(() => {
            loading.style.transition = 'opacity 0.3s ease-out';
            loading.style.opacity = '1';
        }, 50);
    }
}

// Hide loading overlay
function hideJourneyLoading() {
    const loading = document.getElementById('journey-loading');
    if (loading) {
        loading.style.opacity = '0';
        setTimeout(() => {
            loading.classList.add('hidden');
            loading.classList.remove('flex');
        }, 300);
    }
}

// Show query results
function showQueryResults(query) {
    const questionsSection = document.getElementById('journey-questions-section');
    const cardsDisplay = document.getElementById('journey-cards-display');

    if (!questionsSection || !cardsDisplay) return;

    // Show the Q&A section
    questionsSection.classList.remove('hidden');

    // Find matching products based on query
    const matchedProducts = findMatchingProducts(query);

    // Render cards
    cardsDisplay.innerHTML = '';
    cardsDisplay.classList.remove('hidden');

    // Add section header
    const header = document.createElement('div');
    header.className = 'text-center mb-8';
    header.innerHTML = `
        <h3 class="text-xl font-medium text-white mb-2">Based on "${query}"</h3>
        <p class="text-neutral-400 text-sm">Here's what we recommend for you</p>
    `;
    cardsDisplay.appendChild(header);

    // Create cards grid
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-1 md:grid-cols-3 gap-4';

    matchedProducts.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'glass-card rounded-xl p-6 text-left cursor-pointer group';
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.innerHTML = `
            <div class="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 mb-4 group-hover:bg-orange-500/20 transition-colors">
                <iconify-icon icon="${product.icon}" width="20"></iconify-icon>
            </div>
            <h4 class="text-white font-medium mb-2">${product.name}</h4>
            <p class="text-neutral-500 text-sm">${product.desc}</p>
        `;

        // Staggered animation
        setTimeout(() => {
            card.style.transition = 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);

        grid.appendChild(card);
    });

    cardsDisplay.appendChild(grid);

    // Add Book Demo CTA
    const ctaDiv = document.createElement('div');
    ctaDiv.className = 'mt-12 p-8 glass-card rounded-2xl text-center';
    ctaDiv.style.opacity = '0';
    ctaDiv.innerHTML = `
        <h3 class="text-2xl font-medium text-white mb-3">Ready to see it in action?</h3>
        <p class="text-neutral-400 text-sm mb-6">Book a personalized demo and discover how HappyFox can transform your support.</p>
        <button class="bg-gradient-to-b from-orange-500 to-orange-600 text-white px-8 py-3 rounded-xl font-medium text-sm hover:from-orange-400 hover:to-orange-500 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 mx-auto">
            <iconify-icon icon="solar:calendar-bold" width="18"></iconify-icon>
            Book Your Demo
        </button>
    `;

    setTimeout(() => {
        ctaDiv.style.transition = 'all 0.6s ease-out';
        ctaDiv.style.opacity = '1';
    }, matchedProducts.length * 100 + 200);

    cardsDisplay.appendChild(ctaDiv);

    // Scroll to results
    questionsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Update step to questions
    currentJourneyStep = 'questions';
    updateMilestones('questions');
}

// Find matching products based on query keywords
function findMatchingProducts(query) {
    const queryLower = query.toLowerCase();

    // Keyword mappings
    const productKeywords = {
        'Help Desk': ['help desk', 'ticket', 'support', 'customer service', 'helpdesk'],
        'HappyFox AI': ['ai', 'artificial intelligence', 'smart', 'intelligent', 'automation'],
        'Chatbot': ['chat', 'bot', 'chatbot', 'self-service', 'automated'],
        'Live Chat': ['live chat', 'real-time', 'instant', 'messaging'],
        'Service Desk': ['it', 'itsm', 'service desk', 'internal', 'employee'],
        'Workflows': ['workflow', 'automation', 'process', 'automate'],
        'Business Intelligence': ['analytics', 'reports', 'dashboard', 'insights', 'data']
    };

    const matched = [];

    for (const [productName, keywords] of Object.entries(productKeywords)) {
        if (keywords.some(keyword => queryLower.includes(keyword))) {
            const product = products.find(p => p.name === productName);
            if (product) matched.push(product);
        }
    }

    // If no matches, return top 3 products
    if (matched.length === 0) {
        return products.slice(0, 3);
    }

    // Return up to 3 matched products
    return matched.slice(0, 3);
}

// --- Template Personalization Logic ---

let industryQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = {};

async function loadIndustryQuestions(industry) {
    try {
        // Determine path based on current location
        const isTemplate = window.location.pathname.includes('/templates/');
        // If we are in a subfolder like /templates/, data is one level up.
        // If we serve from root, and templates are just files, it might be tricky.
        // Assuming typical structure: root/index.html -> data/goals.json. root/templates/file.html -> ../data/goals.json.
        const dataPath = isTemplate ? '../data/goals.json' : 'data/goals.json';

        const response = await fetch(dataPath);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const data = await response.json();
        if (data[industry] && data[industry].questions) {
            industryQuestions = data[industry].questions;
            currentQuestionIndex = 0;
            userAnswers = {};
            renderCurrentQuestion();

            // Show popup logic for templates
            const goalPopup = document.getElementById('goal-popup');
            if (goalPopup) {
                // Initialize scroll trigger for this specific popup
                window.addEventListener('scroll', () => {
                    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
                    if (scrollPercent > 20 && !hasPopupShown) { // Show earlier on templates (20%)
                        goalPopup.classList.remove('translate-y-[110%]');
                        goalPopup.classList.add('translate-y-0');
                        hasPopupShown = true;
                    }
                }, { passive: true });
            }
        }
    } catch (e) {
        console.error("Failed to load goals", e);
    }
}

function renderCurrentQuestion() {
    const container = document.getElementById('goal-cards-container');
    const toggleBtnText = document.querySelector('#goal-popup button span'); // "What's your goal?" text

    // Check if we are in the template popup structure
    // Template structure: 
    // <div id="goal-popup"> ... <div id="goal-cards-container"> ... <button id="goal-prev-btn"> ... 

    if (!container || !industryQuestions.length) return;

    // Handle Success State or End of Queue
    if (currentQuestionIndex >= industryQuestions.length) {
        container.innerHTML = `
            <div class="glass-card p-6 md:p-8 rounded-2xl text-center animate-fade-in-up w-full h-full flex flex-col items-center justify-center bg-neutral-900/90 border border-green-500/20">
                <div class="w-12 h-12 md:w-16 md:h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
                    <iconify-icon icon="solar:check-circle-bold" width="32"></iconify-icon>
                </div>
                <h3 class="text-xl md:text-2xl font-bold text-white mb-2">Perfect Match Found!</h3>
                <p class="text-neutral-400 text-sm md:text-base mb-6">Based on your needs, we have a tailored demo ready.</p>
                <button onclick="document.getElementById('demo').scrollIntoView({behavior: 'smooth'}); toggleGoalPopup()" class="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-neutral-200 transition-colors shadow-lg shadow-white/10">
                    Book Personalized Demo
                </button>
            </div>
        `;
        if (toggleBtnText) toggleBtnText.textContent = "All Set!";

        // Hide nav buttons if they exist
        const prevBtn = document.getElementById('goal-prev-btn');
        const nextBtn = document.getElementById('goal-next-btn');
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';

        return;
    }

    const q = industryQuestions[currentQuestionIndex];
    if (toggleBtnText) toggleBtnText.textContent = q.question;

    // Render Cards in a horizontal layout
    container.innerHTML = `
        <div class="flex gap-4 overflow-x-auto pb-4 px-4 h-full items-center snap-x snap-mandatory scrollbar-hide" style="justify-content: flex-start; md:justify-content: center;">
            ${q.options.map(opt => `
                <div class="snap-center shrink-0 w-[260px] h-[300px] glass-card bg-neutral-900/80 backdrop-blur border border-white/10 rounded-2xl p-6 cursor-pointer hover:bg-white/5 hover:border-white/20 transition-all flex flex-col justify-between group"
                     onclick="selectOption('${q.id}', '${opt.id}')">
                    <div>
                        <div class="w-12 h-12 rounded-xl bg-${opt.color || 'blue'}-500/10 flex items-center justify-center mb-4 group-hover:bg-${opt.color || 'blue'}-500/20 transition-colors">
                             <iconify-icon icon="${opt.icon}" class="text-3xl text-${opt.color || 'blue'}-500"></iconify-icon>
                        </div>
                        <h3 class="text-lg font-bold text-white mb-2 group-hover:text-${opt.color || 'blue'}-400 transition-colors">${opt.title}</h3>
                        <p class="text-neutral-400 text-sm leading-relaxed">${opt.subtitle}</p>
                    </div>
                    <div class="flex items-center gap-2 text-xs font-medium text-neutral-500 group-hover:text-white transition-colors mt-4">
                        <span>Select</span>
                        <iconify-icon icon="solar:arrow-right-linear" class="group-hover:translate-x-1 transition-transform"></iconify-icon>
                    </div>
                </div>
            `).join('')}
        </div>
    `;

    // Reset Buttons Visibility
    const prevBtn = document.getElementById('goal-prev-btn');
    if (prevBtn) {
        prevBtn.style.display = currentQuestionIndex > 0 ? 'flex' : 'none';
        prevBtn.onclick = () => { currentQuestionIndex--; renderCurrentQuestion(); };
    }
}

function selectOption(questionId, optionId) {
    userAnswers[questionId] = optionId;

    // Animate transition
    const container = document.getElementById('goal-cards-container');
    if (container) {
        container.style.opacity = '0';
        container.style.transform = 'translateY(10px)';
        container.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    }

    setTimeout(() => {
        currentQuestionIndex++;
        renderCurrentQuestion();
        if (container) {
            container.style.opacity = '1';
            container.style.transform = 'translateY(0)';
        }
    }, 300);
}

function toggleGoalPopup() {
    const popup = document.getElementById('goal-popup');
    if (popup) {
        // Check if fully visible (translate-y-0)
        if (popup.classList.contains('translate-y-0')) {
            popup.classList.remove('translate-y-0');
            popup.classList.add('translate-y-[85%]'); // Collapsed/Peek state
        } else {
            // Show full
            popup.classList.remove('translate-y-[110%]', 'translate-y-[85%]');
            popup.classList.add('translate-y-0');
        }
    }
}
