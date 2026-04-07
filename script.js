// ============================================================================
// Roznama - Bilingual Newspaper System with Database Integration
// ============================================================================

// ====== GLOBAL CONFIGURATION ======
const CONFIG = {
    API_BASE_URL: 'api/',
    ITEMS_PER_PAGE: 8,
    DEFAULT_CATEGORY: 'all',
    THEME_KEY: 'roznama_theme',
    FAVORITES_KEY: 'roznama_favorites',
    LANGUAGE_KEY: 'roznama_language',
    SCROLL_THRESHOLD: 100,
    DEBOUNCE_DELAY: 150
};

// ====== APPLICATION STATE ======
const APP_STATE = {
    // User preferences
    theme: localStorage.getItem(CONFIG.THEME_KEY) || 'light',
    favorites: JSON.parse(localStorage.getItem(CONFIG.FAVORITES_KEY) || '[]'),
    language: localStorage.getItem(CONFIG.LANGUAGE_KEY) || 'en',
    
    // Content state
    categories: [],
    newspapers: [],
    filteredNewspapers: [],
    featuredNewspapers: [],
    dailyQuotes: {
        en: [
            'YOU CAN MAKE LIFE LOOK EASY',
            'CHALLENGES ARE OPPORTUNITIES IN DISGUISE',
            'EVERY DAY IS A FRESH START',
            'YOUR ATTITUDE DETERMINES YOUR DIRECTION',
            'SMALL STEPS LEAD TO BIG CHANGES',
            'BELIEVE YOU CAN AND YOU ARE HALFWAY THERE',
            'TODAY\'S EFFORT IS TOMORROW\'S SUCCESS',
            'GRATITUDE TURNS WHAT WE HAVE INTO ENOUGH'
        ],
        ur: [
            'آپ زندگی کو آسان بنا سکتے ہیں',
            'چیلنجز بھیس میں مواقع ہوتے ہیں',
            'ہر دن ایک نئی شروعات ہے',
            'آپ کا رویہ آپ کی سمت کا تعین کرتا ہے',
            'چھوٹے قدم بڑی تبدیلیوں کا سبب بنتے ہیں',
            'یقین رکھیں آپ کر سکتے ہیں، آدھی راہ طے ہے',
            'آج کی محنت کل کی کامیابی ہے',
            'شکر گزاری جو ہمارے پاس ہے اسے کافی بنا دیتی ہے'
        ]
    },
    currentQuoteIndex: 0,
    
    // UI state
    currentView: 'grid',
    selectedCategory: CONFIG.DEFAULT_CATEGORY,
    currentPage: 1,
    isLoading: false,
    hasMore: true,
    searchQuery: '',
    
    // Scroll state
    lastScrollY: 0,
    isHeaderVisible: true,
    quoteAutoChangeInterval: null
};

// ====== DOM ELEMENTS CACHE ======
const DOM = {
    // Loading screen
    loadingScreen: document.getElementById('loadingScreen'),
    loadingProgress: document.querySelector('.loading-progress'),
    
    // Header elements
    mainHeader: document.getElementById('mainHeader'),
    currentTime: document.getElementById('currentTime'),
    dateDay: document.getElementById('dateDay'),
    dateFull: document.getElementById('dateFull'),
    
    // Navigation
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    navMenu: document.getElementById('navMenu'),
    navLinks: document.querySelectorAll('.nav-link'),
    
    // Search
    searchToggle: document.getElementById('searchToggle'),
    searchOverlay: document.getElementById('searchOverlay'),
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    closeSearch: document.getElementById('closeSearch'),
    searchSuggestions: document.getElementById('searchSuggestions'),
    
    // Theme toggle
    themeToggle: document.getElementById('themeToggle'),
    
    // Daily message
    quoteText: document.getElementById('quoteText'),
    shareQuote: document.getElementById('shareQuote'),
    saveQuote: document.getElementById('saveQuote'),
    nextQuote: document.getElementById('nextQuote'),
    
    // Content containers
    newspapersGrid: document.getElementById('newspapersGrid'),
    categoriesGrid: document.getElementById('categoriesGrid'),
    newspapersList: document.getElementById('newspapersList'),
    
    // Filters and controls
    categoryFilter: document.getElementById('categoryFilter'),
    loadMore: document.getElementById('loadMore'),
    viewButtons: document.querySelectorAll('.view-btn'),
    
    // Statistics
    newspaperCount: document.getElementById('newspaperCount'),
    categoryCount: document.getElementById('categoryCount'),
    downloadCount: document.getElementById('downloadCount'),
    statNumbers: document.querySelectorAll('.stat-number[data-count]'),
    
    // Modal
    newspaperModal: document.getElementById('newspaperModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalPreview: document.getElementById('modalPreview'),
    closeModal: document.getElementById('closeModal'),
    readFullBtn: document.getElementById('readFullBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    favoriteBtn: document.getElementById('favoriteBtn'),
    
    // Newsletter
    newsletterForm: document.getElementById('newsletterForm'),
    
    // UI elements
    backToTop: document.getElementById('backToTop'),
    toastContainer: document.getElementById('toastContainer'),
    
    // Language switcher
    langButtons: document.querySelectorAll('.lang-btn')
};

// ====== UTILITY FUNCTIONS ======
const UTILS = {
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    formatDate(dateString, lang = 'en') {
        if (!dateString) return lang === 'en' ? 'N/A' : 'دستياب نہيں';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return lang === 'en' ? 'N/A' : 'دستياب نہيں';
            
            if (lang === 'ur') {
                const months = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
                const days = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];
                return `${days[date.getDay()]}، ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
            }
            
            const options = { month: 'short', day: 'numeric', year: 'numeric' };
            return date.toLocaleDateString('en-US', options);
        } catch (e) {
            return lang === 'en' ? 'N/A' : 'دستياب نہيں';
        }
    },

    formatTime(date = new Date(), lang = 'en') {
        if (lang === 'ur') {
            let hours = date.getHours();
            const minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'بعد دوپہر' : 'صبح';
            hours = hours % 12;
            hours = hours ? hours : 12;
            const minutesStr = minutes < 10 ? '0' + minutes : minutes;
            return `${hours}:${minutesStr} ${ampm}`;
        }
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    },

    sanitize(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    showLoading(element) {
        if (element) {
            const originalHTML = element.innerHTML;
            element.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            element.disabled = true;
            return () => {
                element.innerHTML = originalHTML;
                element.disabled = false;
            };
        }
        return () => {};
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // Toggle visibility of English/Urdu elements
    toggleLanguageElements(lang) {
        const enElements = document.querySelectorAll('[class$="-en"], [class*="-en "]');
        const urElements = document.querySelectorAll('[class$="-ur"], [class*="-ur "]');
        
        if (lang === 'en') {
            enElements.forEach(el => el.style.display = '');
            urElements.forEach(el => el.style.display = 'none');
        } else {
            enElements.forEach(el => el.style.display = 'none');
            urElements.forEach(el => el.style.display = '');
        }
        
        // Update loading screen text
        const loadingTitleEn = document.querySelector('.loading-title-en');
        const loadingTitleUr = document.querySelector('.loading-title-ur');
        const loadingTextEn = document.querySelector('.loading-text-en');
        const loadingTextUr = document.querySelector('.loading-text-ur');
        
        if (loadingTitleEn && loadingTitleUr) {
            if (lang === 'en') {
                loadingTitleEn.style.display = '';
                loadingTitleUr.style.display = 'none';
                loadingTextEn.style.display = '';
                loadingTextUr.style.display = 'none';
            } else {
                loadingTitleEn.style.display = 'none';
                loadingTitleUr.style.display = '';
                loadingTextEn.style.display = 'none';
                loadingTextUr.style.display = '';
            }
        }
        
        // Update weather info
        const weatherEn = document.querySelector('.weather-text-en');
        const weatherUr = document.querySelector('.weather-text-ur');
        if (weatherEn && weatherUr) {
            if (lang === 'en') {
                weatherEn.style.display = '';
                weatherUr.style.display = 'none';
            } else {
                weatherEn.style.display = 'none';
                weatherUr.style.display = '';
            }
        }
        
        // Update edition labels
        const editionLabelEn = document.querySelector('.edition-label-en');
        const editionLabelUr = document.querySelector('.edition-label-ur');
        const priceEn = document.querySelector('.price-en');
        const priceUr = document.querySelector('.price-ur');
        
        if (editionLabelEn && editionLabelUr) {
            if (lang === 'en') {
                editionLabelEn.style.display = '';
                editionLabelUr.style.display = 'none';
                priceEn.style.display = '';
                priceUr.style.display = 'none';
            } else {
                editionLabelEn.style.display = 'none';
                editionLabelUr.style.display = '';
                priceEn.style.display = 'none';
                priceUr.style.display = '';
            }
        }
    }
};

// ====== TOAST NOTIFICATION SYSTEM ======
const Toast = {
    show(message, type = 'info', duration = 3000) {
        if (!DOM.toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas fa-${this.getIcon(type)}"></i><span>${UTILS.sanitize(message)}</span>`;
        
        DOM.toastContainer.appendChild(toast);
        
        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(0)';
            toast.style.opacity = '1';
        });
        
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            toast.style.opacity = '0';
            setTimeout(() => {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 300);
        }, duration);
    },

    getIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    },

    success(message, duration) { this.show(message, 'success', duration); },
    error(message, duration) { this.show(message, 'error', duration); },
    warning(message, duration) { this.show(message, 'warning', duration); },
    info(message, duration) { this.show(message, 'info', duration); }
};

// ====== API SERVICE ======
const API = {
    async fetch(endpoint, options = {}) {
        const url = CONFIG.API_BASE_URL + endpoint;
        try {
            const response = await fetch(url, {
                headers: { 'Accept': 'application/json', ...options.headers },
                ...options
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!data.success) throw new Error(data.message || 'Request failed');
            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            Toast.error(APP_STATE.language === 'en' ? 'Unable to load data' : 'ڈیٹا لوڈ نہیں ہو سکا');
            return { success: false, data: null };
        }
    },

    async getNewspapers(category = 'all', page = 1, limit = 8, lang = 'en') {
        const params = new URLSearchParams({
            category, page: page.toString(), limit: limit.toString(), lang
        });
        return this.fetch(`get_newspapers.php?${params}`);
    },

    async getFeatured(lang = 'en') {
        return this.fetch(`get_featured.php?lang=${lang}`);
    },

    async getCategories(lang = 'en') {
        return this.fetch(`get_categories.php?lang=${lang}`);
    },

    async getNewspaper(slug, lang = 'en') {
        return this.fetch(`get_newspaper.php?slug=${encodeURIComponent(slug)}&lang=${lang}`);
    },

    async getStats() {
        return this.fetch('get_stats.php');
    },

    async subscribeNewsletter(email) {
        return this.fetch('subscribe.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
    },

    downloadPDF(id, filename = 'newspaper.pdf') {
        try {
            const url = `${CONFIG.API_BASE_URL}download_pdf.php?id=${id}`;
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Download error:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Unable to download PDF' : 'PDF ڈاؤن لوڈ نہیں ہو سکا');
        }
    },

    viewPDF(id) {
        try {
            const url = `${CONFIG.API_BASE_URL}view_pdf.php?id=${id}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        } catch (error) {
            console.error('View error:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Unable to open PDF' : 'PDF نہیں کھل سکا');
        }
    },

    async search(query, lang = 'en') {
        const allNewspapers = await this.getNewspapers('all', 1, 100, lang);
        if (allNewspapers.success) {
            const titleField = lang === 'en' ? 'title_en' : 'title_ur';
            const descField = lang === 'en' ? 'description_en' : 'description_ur';
            const results = allNewspapers.data.filter(paper => 
                (paper[titleField] && paper[titleField].toLowerCase().includes(query.toLowerCase())) ||
                (paper[descField] && paper[descField].toLowerCase().includes(query.toLowerCase())) ||
                (paper.category_name && paper.category_name.toLowerCase().includes(query.toLowerCase()))
            );
            return { success: true, data: results };
        }
        return { success: false, data: [] };
    }
};

// ====== ANIMATION HELPERS ======
const Animations = {
    async typewriter(element, text, speed = 50) {
        if (!element) return;
        element.textContent = '';
        for (let i = 0; i < text.length; i++) {
            element.textContent += text.charAt(i);
            await new Promise(resolve => setTimeout(resolve, speed));
        }
    },

    animateCount(element, target, duration = 2000) {
        if (!element || isNaN(target)) return;
        const start = parseInt(element.textContent.replace(/,/g, '')) || 0;
        const increment = target - start;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (increment * easeOutQuart));
            element.textContent = current.toLocaleString();
            if (progress < 1) requestAnimationFrame(animate);
            else element.textContent = target.toLocaleString();
        };
        requestAnimationFrame(animate);
    }
};

// ====== CONTENT RENDERERS ======
const Renderer = {
    renderNewspaperCard(paper, lang = 'en') {
        const isFavorite = APP_STATE.favorites.includes(paper.newspaper_id);
        const title = lang === 'en' ? paper.title_en : (paper.title_ur || paper.title_en);
        const description = lang === 'en' ? paper.description_en : (paper.description_ur || paper.description_en);
        const featuredImage = paper.featured_image_url || 'https://via.placeholder.com/400x300?text=Roznama';
        
        return `
            <div class="newspaper-card ${paper.is_featured ? 'featured' : ''}" 
                 data-id="${paper.newspaper_id}" data-slug="${paper.slug}">
                <div class="card-image">
                    <img src="${featuredImage}" alt="${UTILS.sanitize(title)}" loading="lazy">
                    <span class="card-category">${UTILS.sanitize(paper.category_name)}</span>
                    ${paper.is_featured ? '<span class="featured-badge">' + (lang === 'en' ? 'FEATURED' : 'نمایاں') + '</span>' : ''}
                </div>
                <div class="card-content">
                    <h3 class="card-title">${UTILS.sanitize(title)}</h3>
                    <div class="card-meta">
                        <span><i class="far fa-calendar-alt"></i> ${UTILS.formatDate(paper.publication_date, lang)}</span>
                        <span><i class="far fa-file-alt"></i> ${paper.pages || 12} ${lang === 'en' ? 'pages' : 'صفحات'}</span>
                        <span><i class="far fa-eye"></i> ${(paper.view_count || 0).toLocaleString()}</span>
                    </div>
                    <p class="card-description">${UTILS.sanitize(description?.substring(0, 120) || '')}...</p>
                    <div class="card-actions">
                        <button class="card-btn read" data-slug="${paper.slug}">
                            <i class="fas fa-book-open"></i> ${lang === 'en' ? 'Read' : 'پڑھیں'}
                        </button>
                        <button class="card-btn download" data-id="${paper.newspaper_id}">
                            <i class="fas fa-download"></i> ${lang === 'en' ? 'Download' : 'ڈاؤن لوڈ'}
                        </button>
                        <button class="card-btn favorite ${isFavorite ? 'active' : ''}" data-id="${paper.newspaper_id}">
                            <i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    renderCategoryCard(category, lang = 'en') {
        const name = lang === 'en' ? category.name_en : (category.name_ur || category.name_en);
        return `
            <div class="category-card" data-category="${category.slug}"
                 style="border-top-color: ${category.color_code || '#8b0000'}">
                <div class="category-icon"><i class="${category.icon_class || 'fas fa-folder'}"></i></div>
                <div class="category-name">${UTILS.sanitize(name)}</div>
                <div class="category-count">${category.newspaper_count || 0} ${lang === 'en' ? 'newspapers' : 'اخبارات'}</div>
            </div>
        `;
    },

    renderNewspaperListItem(paper, lang = 'en') {
        const isFavorite = APP_STATE.favorites.includes(paper.newspaper_id);
        const title = lang === 'en' ? paper.title_en : (paper.title_ur || paper.title_en);
        const description = lang === 'en' ? paper.description_en : (paper.description_ur || paper.description_en);
        const featuredImage = paper.featured_image_url || 'https://via.placeholder.com/150x100?text=Roznama';
        
        return `
            <div class="list-item" data-id="${paper.newspaper_id}" data-slug="${paper.slug}">
                <div class="list-image"><img src="${featuredImage}" alt="${UTILS.sanitize(title)}" loading="lazy"></div>
                <div class="list-content">
                    <div class="list-category">${UTILS.sanitize(paper.category_name)}</div>
                    <h3 class="list-title">${UTILS.sanitize(title)}</h3>
                    <p class="list-description">${UTILS.sanitize(description?.substring(0, 150) || '')}...</p>
                    <div class="list-meta">
                        <span><i class="far fa-calendar-alt"></i> ${UTILS.formatDate(paper.publication_date, lang)}</span>
                        <span><i class="fas fa-download"></i> ${(paper.download_count || 0).toLocaleString()}</span>
                        <span><i class="far fa-eye"></i> ${(paper.view_count || 0).toLocaleString()}</span>
                    </div>
                </div>
                <div class="list-actions">
                    <button class="card-btn read" data-slug="${paper.slug}" title="${lang === 'en' ? 'Read' : 'پڑھیں'}"><i class="fas fa-book-open"></i></button>
                    <button class="card-btn download" data-id="${paper.newspaper_id}" title="${lang === 'en' ? 'Download' : 'ڈاؤن لوڈ'}"><i class="fas fa-download"></i></button>
                    <button class="card-btn favorite ${isFavorite ? 'active' : ''}" data-id="${paper.newspaper_id}">
                        <i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                </div>
            </div>
        `;
    },

    renderModalContent(paper, lang = 'en') {
        const title = lang === 'en' ? paper.title_en : (paper.title_ur || paper.title_en);
        const description = lang === 'en' ? paper.description_en : (paper.description_ur || paper.description_en);
        const featuredImage = paper.featured_image_url || 'https://via.placeholder.com/800x400?text=Roznama';
        
        return `
            <div class="modal-preview-content">
                <div class="preview-header">
                    <span class="preview-category">${UTILS.sanitize(paper.category_name)}</span>
                    <span class="preview-date">${UTILS.formatDate(paper.publication_date, lang)}</span>
                </div>
                <div class="preview-image"><img src="${featuredImage}" alt="${UTILS.sanitize(title)}"></div>
                <div class="preview-info">
                    <div class="info-item"><i class="fas fa-file-alt"></i> <span>${paper.pages || 12} ${lang === 'en' ? 'pages' : 'صفحات'}</span></div>
                    <div class="info-item"><i class="fas fa-download"></i> <span>${(paper.download_count || 0).toLocaleString()} ${lang === 'en' ? 'downloads' : 'ڈاؤن لوڈز'}</span></div>
                    <div class="info-item"><i class="far fa-eye"></i> <span>${(paper.view_count || 0).toLocaleString()} ${lang === 'en' ? 'views' : 'ملاحظات'}</span></div>
                </div>
                <div class="preview-description"><p>${UTILS.sanitize(description || '')}</p></div>
                ${paper.content_preview ? `<div class="preview-content">${paper.content_preview}</div>` : ''}
            </div>
        `;
    },

    renderNoResults(message = 'No newspapers found') {
        const lang = APP_STATE.language;
        const msg = lang === 'en' ? message : 'کوئی اخبارات نہیں ملے';
        const subMsg = lang === 'en' ? 'Try adjusting your search or browse by category.' : 'اپنی تلاش کو ایڈجسٹ کریں یا زمرہ کے لحاظ سے براؤز کریں۔';
        return `<div class="no-results"><i class="fas fa-newspaper fa-3x"></i><h3>${UTILS.sanitize(msg)}</h3><p>${subMsg}</p></div>`;
    },

    renderLoadingSkeleton(type = 'grid', count = 6) {
        const skeletons = [];
        for (let i = 0; i < count; i++) {
            if (type === 'grid') {
                skeletons.push(`<div class="newspaper-card skeleton"><div class="card-image skeleton-shimmer"></div><div class="card-content"><div class="skeleton-line" style="width:80%;height:24px;margin-bottom:12px"></div><div class="skeleton-line" style="width:60%;height:16px;margin-bottom:8px"></div><div class="skeleton-line" style="width:100%;height:60px;margin-bottom:16px"></div><div class="card-actions"><div class="skeleton-line" style="width:100%;height:40px"></div></div></div></div>`);
            } else {
                skeletons.push(`<div class="list-item skeleton"><div class="list-image skeleton-shimmer"></div><div class="list-content"><div class="skeleton-line" style="width:70%;height:24px;margin-bottom:12px"></div><div class="skeleton-line" style="width:50%;height:16px;margin-bottom:8px"></div><div class="skeleton-line" style="width:100%;height:48px"></div></div></div>`);
            }
        }
        return skeletons.join('');
    }
};

// ====== APPLICATION CORE ======
const App = {
    async init() {
        try {
            this.setupDates();
            this.setupTheme();
            this.setupLanguage();
            this.setupEventListeners();
            this.startLoadingAnimation();
            
            await Promise.all([
                this.loadCategories(),
                this.loadFeaturedNewspapers(),
                this.loadDailyQuotes(),
                this.loadStats()
            ]);
            await this.loadNewspapers();
            
            this.initQuoteAutoChanger();
            this.hideLoadingScreen();
            
            setTimeout(() => {
                Toast.success(APP_STATE.language === 'en' ? 'Welcome to Roznama! 📰' : 'روزنامہ میں خوش آمدید! 📰', 2000);
            }, 500);
        } catch (error) {
            console.error('App initialization error:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Failed to initialize application' : 'ایپلیکیشن شروع نہیں ہو سکی');
            this.hideLoadingScreen();
        }
    },

    setupDates() {
        const now = new Date();
        const lang = APP_STATE.language;
        
        if (DOM.dateDay) {
            if (lang === 'ur') {
                const days = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];
                DOM.dateDay.textContent = days[now.getDay()];
            } else {
                DOM.dateDay.textContent = now.toLocaleDateString('en-US', { weekday: 'long' });
            }
        }
        
        if (DOM.dateFull) {
            DOM.dateFull.textContent = UTILS.formatDate(now.toISOString(), lang);
        }
        
        this.updateClock();
        setInterval(() => this.updateClock(), 60000);
    },

    updateClock() {
        if (DOM.currentTime) {
            DOM.currentTime.textContent = UTILS.formatTime(new Date(), APP_STATE.language);
        }
    },

    setupTheme() {
        document.documentElement.setAttribute('data-theme', APP_STATE.theme);
        if (DOM.themeToggle) {
            const icon = APP_STATE.theme === 'dark' ? 'fa-sun' : 'fa-moon';
            DOM.themeToggle.innerHTML = `<i class="fas ${icon}"></i>`;
        }
    },

    setupLanguage() {
        const lang = APP_STATE.language;
        document.documentElement.lang = lang;
        document.body.dir = lang === 'ur' ? 'rtl' : 'ltr';
        
        // Update active state on language buttons
        DOM.langButtons.forEach(btn => {
            if (btn.dataset.lang === lang) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Toggle all English/Urdu elements
        UTILS.toggleLanguageElements(lang);
        
        // Update dates with new language
        this.setupDates();
        
        // Reload content with new language
        this.refreshContent();
    },

    refreshContent() {
        this.loadCategories();
        this.loadFeaturedNewspapers();
        this.loadNewspapers();
        this.updateDailyMessage();
    },

    toggleTheme() {
        APP_STATE.theme = APP_STATE.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', APP_STATE.theme);
        localStorage.setItem(CONFIG.THEME_KEY, APP_STATE.theme);
        if (DOM.themeToggle) {
            const icon = APP_STATE.theme === 'dark' ? 'fa-sun' : 'fa-moon';
            DOM.themeToggle.innerHTML = `<i class="fas ${icon}"></i>`;
        }
        Toast.info(APP_STATE.language === 'en' ? `${APP_STATE.theme === 'dark' ? 'Dark' : 'Light'} theme activated` : `${APP_STATE.theme === 'dark' ? 'ڈارک' : 'لائٹ'} تھیم فعال ہوگیا`);
    },

    switchLanguage(lang) {
        if (lang === APP_STATE.language) return;
        APP_STATE.language = lang;
        localStorage.setItem(CONFIG.LANGUAGE_KEY, lang);
        this.setupLanguage();
    },

    setupEventListeners() {
        // Mobile menu
        if (DOM.mobileMenuBtn) {
            DOM.mobileMenuBtn.addEventListener('click', () => this.toggleMobileMenu());
        }
        
        // Navigation links
        DOM.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });
        
        // Search functionality
        if (DOM.searchToggle) DOM.searchToggle.addEventListener('click', () => this.showSearch());
        if (DOM.closeSearch) DOM.closeSearch.addEventListener('click', () => this.hideSearch());
        if (DOM.searchBtn) DOM.searchBtn.addEventListener('click', () => this.performSearch());
        if (DOM.searchInput) {
            DOM.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.performSearch();
            });
            DOM.searchInput.addEventListener('input', UTILS.debounce((e) => this.handleSearchInput(e), CONFIG.DEBOUNCE_DELAY));
        }
        
        // Theme toggle
        if (DOM.themeToggle) DOM.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Daily message buttons
        if (DOM.shareQuote) DOM.shareQuote.addEventListener('click', () => this.shareDailyMessage());
        if (DOM.saveQuote) DOM.saveQuote.addEventListener('click', () => this.saveDailyMessage());
        if (DOM.nextQuote) DOM.nextQuote.addEventListener('click', () => this.showNextMessage());
        
        // View controls
        DOM.viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchView(e));
        });
        
        // Category filter
        if (DOM.categoryFilter) DOM.categoryFilter.addEventListener('change', (e) => this.handleCategoryFilter(e));
        
        // Load more button
        if (DOM.loadMore) DOM.loadMore.addEventListener('click', () => this.loadMoreNewspapers());
        
        // Modal
        if (DOM.closeModal) DOM.closeModal.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === DOM.newspaperModal) this.closeModal();
        });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && DOM.newspaperModal && DOM.newspaperModal.style.display === 'flex') {
                this.closeModal();
            }
        });
        
        // Newsletter form
        if (DOM.newsletterForm) DOM.newsletterForm.addEventListener('submit', (e) => this.handleNewsletterSubmit(e));
        
        // Back to top
        if (DOM.backToTop) DOM.backToTop.addEventListener('click', () => this.scrollToTop());
        
        // Window events
        window.addEventListener('scroll', UTILS.throttle(() => this.handleScroll(), 100));
        window.addEventListener('resize', UTILS.debounce(() => this.handleResize(), 250));
        
        // Language switcher
        DOM.langButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchLanguage(btn.dataset.lang);
            });
        });
        
        // Category cards (delegated)
        if (DOM.categoriesGrid) {
            DOM.categoriesGrid.addEventListener('click', (e) => {
                const card = e.target.closest('.category-card');
                if (card) this.selectCategory(card.dataset.category);
            });
        }
        
        // Newspaper actions (delegated)
        if (DOM.newspapersGrid) DOM.newspapersGrid.addEventListener('click', (e) => this.handleNewspaperAction(e));
        if (DOM.newspapersList) DOM.newspapersList.addEventListener('click', (e) => this.handleNewspaperAction(e));
    },

    handleNewspaperAction(e) {
        const button = e.target.closest('.card-btn');
        if (!button) return;
        const id = button.dataset.id;
        const slug = button.dataset.slug;
        
        button.style.transform = 'scale(0.95)';
        setTimeout(() => { if (button) button.style.transform = 'scale(1)'; }, 200);
        
        if (button.classList.contains('read') && slug) {
            this.openNewspaperModal(slug);
        } else if (button.classList.contains('download') && id) {
            API.downloadPDF(id);
        } else if (button.classList.contains('favorite') && id) {
            this.toggleFavorite(id, button);
        }
    },

    toggleMobileMenu() {
        if (DOM.navMenu) DOM.navMenu.classList.toggle('active');
        if (DOM.mobileMenuBtn) {
            const isActive = DOM.navMenu && DOM.navMenu.classList.contains('active');
            DOM.mobileMenuBtn.innerHTML = isActive ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        }
    },

    handleNavClick(e) {
        e.preventDefault();
        const targetId = e.currentTarget.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            DOM.navLinks.forEach(link => link.classList.remove('active'));
            e.currentTarget.classList.add('active');
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (DOM.navMenu && DOM.navMenu.classList.contains('active')) this.toggleMobileMenu();
        }
    },

    showSearch() {
        if (DOM.searchOverlay) {
            DOM.searchOverlay.style.display = 'flex';
            setTimeout(() => { if (DOM.searchInput) DOM.searchInput.focus(); }, 100);
            requestAnimationFrame(() => { if (DOM.searchOverlay) DOM.searchOverlay.style.opacity = '1'; });
        }
    },

    hideSearch() {
        if (DOM.searchOverlay) {
            DOM.searchOverlay.style.opacity = '0';
            setTimeout(() => {
                if (DOM.searchOverlay) DOM.searchOverlay.style.display = 'none';
                if (DOM.searchInput) DOM.searchInput.value = '';
            }, 300);
        }
    },

    async handleSearchInput(e) {
        const query = e.target.value.trim();
        if (query.length > 2) {
            await this.showSearchSuggestions(query);
        } else {
            this.clearSearchSuggestions();
        }
    },

    async showSearchSuggestions(query) {
        if (!DOM.searchSuggestions) return;
        const result = await API.search(query, APP_STATE.language);
        if (result.success && result.data.length > 0) {
            const titleField = APP_STATE.language === 'en' ? 'title_en' : 'title_ur';
            const suggestions = result.data.slice(0, 5).map(paper => 
                `<span class="suggestion-tag" data-slug="${paper.slug}">${UTILS.sanitize(paper[titleField])}</span>`
            ).join('');
            DOM.searchSuggestions.innerHTML = `<div class="suggestion-title">${APP_STATE.language === 'en' ? 'Search Results:' : 'تلاش کے نتائج:'}</div><div class="suggestion-tags">${suggestions}</div>`;
            DOM.searchSuggestions.querySelectorAll('.suggestion-tag').forEach(tag => {
                tag.addEventListener('click', (e) => {
                    const slug = e.target.dataset.slug;
                    this.hideSearch();
                    this.openNewspaperModal(slug);
                });
            });
        } else {
            this.clearSearchSuggestions();
        }
    },

    clearSearchSuggestions() {
        if (DOM.searchSuggestions) {
            const popularSearches = APP_STATE.language === 'en' 
                ? ['Politics', 'Business', 'Sports', 'Technology', 'Health']
                : ['سیاست', 'کاروبار', 'کھیل', 'ٹیکنالوجی', 'صحت'];
            DOM.searchSuggestions.innerHTML = `
                <div class="suggestion-title">${APP_STATE.language === 'en' ? 'Popular Searches:' : 'مشہور تلاشیں:'}</div>
                <div class="suggestion-tags">${popularSearches.map(s => `<span class="suggestion-tag">${s}</span>`).join('')}</div>
            `;
        }
    },

    async performSearch() {
        const query = DOM.searchInput ? DOM.searchInput.value.trim() : '';
        if (!query) {
            Toast.warning(APP_STATE.language === 'en' ? 'Please enter a search term' : 'براہ کرم تلاش کی اصطلاح درج کریں');
            return;
        }
        this.hideSearch();
        const result = await API.search(query, APP_STATE.language);
        if (result.success && result.data.length > 0) {
            APP_STATE.filteredNewspapers = result.data;
            APP_STATE.selectedCategory = 'search';
            APP_STATE.currentPage = 1;
            APP_STATE.hasMore = false;
            this.renderNewspapersList();
            if (DOM.newspapersList) DOM.newspapersList.scrollIntoView({ behavior: 'smooth' });
            Toast.success(`${APP_STATE.language === 'en' ? 'Found' : 'ملے'} ${result.data.length} ${APP_STATE.language === 'en' ? 'newspapers' : 'اخبارات'} "${query}"`);
        } else {
            Toast.warning(APP_STATE.language === 'en' ? `No newspapers found for "${query}"` : `"${query}" کے لیے کوئی اخبارات نہیں ملے`);
        }
    },

    switchView(e) {
        const view = e.currentTarget.dataset.view;
        APP_STATE.currentView = view;
        DOM.viewButtons.forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
        if (view === 'grid') {
            this.renderFeaturedNewspapers();
        } else {
            this.renderNewspapersList();
        }
    },

    handleCategoryFilter(e) {
        this.selectCategory(e.target.value);
    },

    async selectCategory(category) {
        APP_STATE.selectedCategory = category;
        APP_STATE.currentPage = 1;
        APP_STATE.hasMore = true;
        if (DOM.categoryFilter) DOM.categoryFilter.value = category;
        const newspapersSection = document.getElementById('newspapers');
        if (newspapersSection) newspapersSection.scrollIntoView({ behavior: 'smooth' });
        await this.loadNewspapers();
    },

    async loadMoreNewspapers() {
        if (APP_STATE.isLoading || !APP_STATE.hasMore) return;
        APP_STATE.isLoading = true;
        APP_STATE.currentPage++;
        const restoreButton = UTILS.showLoading(DOM.loadMore);
        
        try {
            const result = await API.getNewspapers(APP_STATE.selectedCategory, APP_STATE.currentPage, CONFIG.ITEMS_PER_PAGE, APP_STATE.language);
            if (result.success && result.data.length > 0) {
                APP_STATE.filteredNewspapers.push(...result.data);
                this.renderNewspapersList(true);
                APP_STATE.hasMore = result.pagination && APP_STATE.currentPage < result.pagination.total_pages;
                if (!APP_STATE.hasMore && DOM.loadMore) DOM.loadMore.style.display = 'none';
            } else {
                APP_STATE.hasMore = false;
                if (DOM.loadMore) DOM.loadMore.style.display = 'none';
            }
        } catch (error) {
            console.error('Error loading more newspapers:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Failed to load more newspapers' : 'مزید اخبارات لوڈ نہیں ہو سکے');
        } finally {
            APP_STATE.isLoading = false;
            restoreButton();
        }
    },

    async openNewspaperModal(slug) {
        if (!slug) return;
        const restoreButton = UTILS.showLoading(DOM.readFullBtn);
        
        try {
            const result = await API.getNewspaper(slug, APP_STATE.language);
            if (result.success && result.data) {
                const paper = result.data;
                const isFavorite = APP_STATE.favorites.includes(paper.newspaper_id);
                const title = APP_STATE.language === 'en' ? paper.title_en : (paper.title_ur || paper.title_en);
                
                if (DOM.modalTitle) DOM.modalTitle.textContent = UTILS.sanitize(title);
                if (DOM.modalPreview) DOM.modalPreview.innerHTML = Renderer.renderModalContent(paper, APP_STATE.language);
                
                if (DOM.favoriteBtn) {
                    DOM.favoriteBtn.innerHTML = isFavorite 
                        ? `<i class="fas fa-heart"></i> ${APP_STATE.language === 'en' ? 'Remove Favorite' : 'پسندیدہ سے ہٹائیں'}`
                        : `<i class="far fa-heart"></i> ${APP_STATE.language === 'en' ? 'Add to Favorites' : 'پسندیدہ میں شامل کریں'}`;
                }
                
                if (DOM.readFullBtn) DOM.readFullBtn.onclick = () => {
                    API.viewPDF(paper.newspaper_id);
                    this.closeModal();
                };
                if (DOM.downloadBtn) DOM.downloadBtn.onclick = () => {
                    API.downloadPDF(paper.newspaper_id, `${paper.slug}.pdf`);
                    this.closeModal();
                };
                if (DOM.favoriteBtn) DOM.favoriteBtn.onclick = () => {
                    this.toggleFavorite(paper.newspaper_id, DOM.favoriteBtn);
                };
                
                if (DOM.newspaperModal) {
                    DOM.newspaperModal.style.display = 'flex';
                    document.body.style.overflow = 'hidden';
                    requestAnimationFrame(() => { if (DOM.newspaperModal) DOM.newspaperModal.style.opacity = '1'; });
                }
            } else {
                Toast.error(APP_STATE.language === 'en' ? 'Newspaper not found' : 'اخبار نہیں ملا');
            }
        } catch (error) {
            console.error('Error opening newspaper:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Failed to load newspaper' : 'اخبار لوڈ نہیں ہو سکا');
        } finally {
            restoreButton();
        }
    },

    closeModal() {
        if (!DOM.newspaperModal) return;
        DOM.newspaperModal.style.opacity = '0';
        setTimeout(() => {
            if (DOM.newspaperModal) DOM.newspaperModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }, 300);
    },

    toggleFavorite(id, button = null) {
        const index = APP_STATE.favorites.indexOf(id);
        if (index === -1) {
            APP_STATE.favorites.push(id);
            Toast.success(APP_STATE.language === 'en' ? 'Added to favorites!' : 'پسندیدہ میں شامل کر دیا گیا!');
            if (button) button.innerHTML = `<i class="fas fa-heart"></i> ${APP_STATE.language === 'en' ? 'Remove Favorite' : 'پسندیدہ سے ہٹائیں'}`;
        } else {
            APP_STATE.favorites.splice(index, 1);
            Toast.info(APP_STATE.language === 'en' ? 'Removed from favorites' : 'پسندیدہ سے ہٹا دیا گیا');
            if (button) button.innerHTML = `<i class="far fa-heart"></i> ${APP_STATE.language === 'en' ? 'Add to Favorites' : 'پسندیدہ میں شامل کریں'}`;
        }
        if (button) button.classList.toggle('active', index === -1);
        document.querySelectorAll(`.card-btn.favorite[data-id="${id}"]`).forEach(btn => {
            btn.innerHTML = index === -1 ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
            btn.classList.toggle('active', index === -1);
        });
        localStorage.setItem(CONFIG.FAVORITES_KEY, JSON.stringify(APP_STATE.favorites));
    },

    async handleNewsletterSubmit(e) {
        e.preventDefault();
        const emailInput = e.target.querySelector('input[type="email"]');
        const email = emailInput?.value.trim() || '';
        
        if (!email) {
            Toast.warning(APP_STATE.language === 'en' ? 'Please enter your email address' : 'براہ کرم اپنا ای میل پتہ درج کریں');
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Toast.warning(APP_STATE.language === 'en' ? 'Please enter a valid email address' : 'براہ کرم ایک درست ای میل پتہ درج کریں');
            return;
        }
        
        const restoreButton = UTILS.showLoading(e.target.querySelector('.subscribe-btn'));
        try {
            const result = await API.subscribeNewsletter(email);
            if (result.success) {
                Toast.success(result.message || (APP_STATE.language === 'en' ? 'Successfully subscribed!' : 'کامیابی سے سبسکرائب ہوگیا!'));
                e.target.reset();
            } else {
                Toast.error(result.message || (APP_STATE.language === 'en' ? 'Subscription failed' : 'سبسکرپشن ناکام'));
            }
        } catch (error) {
            console.error('Newsletter error:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Failed to subscribe' : 'سبسکرائب کرنے میں ناکامی');
        } finally {
            restoreButton();
        }
    },

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (DOM.backToTop) {
            DOM.backToTop.style.transform = 'scale(0.9)';
            setTimeout(() => { if (DOM.backToTop) DOM.backToTop.style.transform = 'scale(1)'; }, 200);
        }
    },

    handleScroll() {
        const currentScrollY = window.scrollY;
        if (DOM.backToTop) DOM.backToTop.style.display = currentScrollY > 300 ? 'flex' : 'none';
        if (DOM.mainHeader) {
            if (currentScrollY > 50) DOM.mainHeader.classList.add('header-scrolled');
            else DOM.mainHeader.classList.remove('header-scrolled');
        }
        if (currentScrollY > APP_STATE.lastScrollY && currentScrollY > CONFIG.SCROLL_THRESHOLD) {
            if (APP_STATE.isHeaderVisible && DOM.mainHeader) {
                DOM.mainHeader.style.transform = 'translateY(-100%)';
                APP_STATE.isHeaderVisible = false;
            }
        } else if (currentScrollY < APP_STATE.lastScrollY) {
            if (!APP_STATE.isHeaderVisible && DOM.mainHeader) {
                DOM.mainHeader.style.transform = 'translateY(0)';
                APP_STATE.isHeaderVisible = true;
            }
        }
        APP_STATE.lastScrollY = currentScrollY;
    },

    handleResize() {
        if (window.innerWidth > 992 && DOM.navMenu && DOM.navMenu.classList.contains('active')) {
            this.toggleMobileMenu();
        }
    },

    // Data Loading Methods
    async loadCategories() {
        try {
            const result = await API.getCategories(APP_STATE.language);
            if (result.success) {
                APP_STATE.categories = result.data;
                this.renderCategories();
                if (DOM.categoryCount) Animations.animateCount(DOM.categoryCount, result.data.length);
                if (DOM.categoryFilter) {
                    const allOption = APP_STATE.language === 'en' ? 'All Categories' : 'تمام زمرہ جات';
                    const options = `<option value="all">${allOption}</option>` + 
                        result.data.map(cat => `<option value="${cat.slug}">${cat.name}</option>`).join('');
                    DOM.categoryFilter.innerHTML = options;
                }
            }
        } catch (error) { console.error('Error loading categories:', error); }
    },

    async loadFeaturedNewspapers() {
        try {
            const result = await API.getFeatured(APP_STATE.language);
            if (result.success) {
                APP_STATE.featuredNewspapers = result.data;
                this.renderFeaturedNewspapers();
            }
        } catch (error) { console.error('Error loading featured newspapers:', error); }
    },

    async loadNewspapers() {
        if (APP_STATE.isLoading) return;
        APP_STATE.isLoading = true;
        APP_STATE.currentPage = 1;
        if (DOM.newspapersList) DOM.newspapersList.innerHTML = Renderer.renderLoadingSkeleton('list', 4);
        
        try {
            const result = await API.getNewspapers(APP_STATE.selectedCategory, APP_STATE.currentPage, CONFIG.ITEMS_PER_PAGE, APP_STATE.language);
            if (result.success) {
                APP_STATE.filteredNewspapers = result.data;
                APP_STATE.hasMore = result.pagination && APP_STATE.currentPage < result.pagination.total_pages;
                this.renderNewspapersList();
                if (DOM.loadMore) DOM.loadMore.style.display = APP_STATE.hasMore ? 'block' : 'none';
            }
        } catch (error) {
            console.error('Error loading newspapers:', error);
            Toast.error(APP_STATE.language === 'en' ? 'Failed to load newspapers' : 'اخبارات لوڈ نہیں ہو سکے');
            if (DOM.newspapersList) DOM.newspapersList.innerHTML = Renderer.renderNoResults('Unable to load newspapers');
        } finally { APP_STATE.isLoading = false; }
    },

    async loadDailyQuotes() {
        this.updateDailyMessage();
    },

    async loadStats() {
        try {
            const result = await API.getStats();
            if (result.success) {
                if (DOM.newspaperCount) Animations.animateCount(DOM.newspaperCount, result.data.total_newspapers || 0);
                if (DOM.downloadCount) Animations.animateCount(DOM.downloadCount, result.data.total_downloads || 0);
                DOM.statNumbers.forEach((stat, index) => {
                    const values = [
                        result.data.total_newspapers || 10247,
                        result.data.total_downloads || 1248567,
                        result.data.total_readers || 89234,
                        result.data.years_of_history || 148
                    ];
                    if (values[index] !== undefined) Animations.animateCount(stat, values[index]);
                });
            }
        } catch (error) {
            console.error('Error loading stats:', error);
            if (DOM.newspaperCount) Animations.animateCount(DOM.newspaperCount, 10247);
            if (DOM.categoryCount) Animations.animateCount(DOM.categoryCount, APP_STATE.categories.length);
            if (DOM.downloadCount) Animations.animateCount(DOM.downloadCount, 1248567);
        }
    },

    // Rendering Methods
    renderCategories() {
        if (!DOM.categoriesGrid) return;
        if (APP_STATE.categories.length === 0) {
            DOM.categoriesGrid.innerHTML = Renderer.renderNoResults(APP_STATE.language === 'en' ? 'No categories available' : 'کوئی زمرہ دستیاب نہیں');
            return;
        }
        DOM.categoriesGrid.innerHTML = APP_STATE.categories.map((cat, i) => 
            Renderer.renderCategoryCard(cat, APP_STATE.language).replace('<div class="category-card"', `<div class="category-card" style="animation-delay: ${i * 100}ms"`)
        ).join('');
    },

    renderFeaturedNewspapers() {
        if (!DOM.newspapersGrid) return;
        if (APP_STATE.featuredNewspapers.length === 0) {
            DOM.newspapersGrid.innerHTML = Renderer.renderNoResults(APP_STATE.language === 'en' ? 'No featured newspapers' : 'کوئی نمایاں اخبارات نہیں');
            return;
        }
        DOM.newspapersGrid.innerHTML = APP_STATE.featuredNewspapers.map((paper, i) => 
            Renderer.renderNewspaperCard(paper, APP_STATE.language).replace('<div class="newspaper-card"', `<div class="newspaper-card" style="animation-delay: ${i * 100}ms"`)
        ).join('');
    },

    renderNewspapersList(append = false) {
        if (!DOM.newspapersList) return;
        if (APP_STATE.filteredNewspapers.length === 0) {
            DOM.newspapersList.innerHTML = Renderer.renderNoResults(APP_STATE.language === 'en' ? 'No newspapers found' : 'کوئی اخبارات نہیں ملے');
            return;
        }
        const html = APP_STATE.filteredNewspapers.map((paper, i) => 
            Renderer.renderNewspaperListItem(paper, APP_STATE.language)
        ).join('');
        if (append) {
            DOM.newspapersList.insertAdjacentHTML('beforeend', html);
        } else {
            DOM.newspapersList.innerHTML = html;
            if (DOM.newspapersList) DOM.newspapersList.scrollTop = 0;
        }
    },

    // Daily Message Methods
    updateDailyMessage() {
        if (!DOM.quoteText) return;
        const quotes = APP_STATE.dailyQuotes[APP_STATE.language];
        const quote = quotes[APP_STATE.currentQuoteIndex % quotes.length];
        Animations.typewriter(DOM.quoteText, quote, 50);
    },

    showNextMessage() {
        if (DOM.quoteText) {
            DOM.quoteText.style.opacity = '0';
            DOM.quoteText.style.transform = 'translateY(20px)';
        }
        setTimeout(() => {
            const quotes = APP_STATE.dailyQuotes[APP_STATE.language];
            APP_STATE.currentQuoteIndex = (APP_STATE.currentQuoteIndex + 1) % quotes.length;
            this.updateDailyMessage();
            setTimeout(() => {
                if (DOM.quoteText) {
                    DOM.quoteText.style.opacity = '1';
                    DOM.quoteText.style.transform = 'translateY(0)';
                }
            }, 50);
        }, 300);
        if (DOM.nextQuote) {
            DOM.nextQuote.style.transform = 'translateX(10px)';
            setTimeout(() => { if (DOM.nextQuote) DOM.nextQuote.style.transform = 'translateX(0)'; }, 200);
        }
    },

    initQuoteAutoChanger() {
        if (APP_STATE.quoteAutoChangeInterval) clearInterval(APP_STATE.quoteAutoChangeInterval);
        APP_STATE.quoteAutoChangeInterval = setInterval(() => this.showNextMessage(), 10000);
    },

    shareDailyMessage() {
        const quotes = APP_STATE.dailyQuotes[APP_STATE.language];
        const quote = quotes[APP_STATE.currentQuoteIndex % quotes.length];
        const shareText = APP_STATE.language === 'en' 
            ? `Today's Daily Message from Roznama: "${quote}"`
            : `روزنامہ کا آج کا روزانہ پیغام: "${quote}"`;
        
        if (navigator.share) {
            navigator.share({ title: 'Daily Message - Roznama', text: shareText, url: window.location.href })
                .then(() => Toast.success(APP_STATE.language === 'en' ? 'Message shared successfully!' : 'پیغام کامیابی سے شیئر ہوگیا!'))
                .catch(() => this.copyToClipboard(shareText));
        } else {
            this.copyToClipboard(shareText);
        }
        if (DOM.shareQuote) {
            DOM.shareQuote.style.transform = 'scale(0.95)';
            setTimeout(() => { if (DOM.shareQuote) DOM.shareQuote.style.transform = 'scale(1)'; }, 200);
        }
    },

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            Toast.success(APP_STATE.language === 'en' ? 'Message copied to clipboard!' : 'پیغام کلپ بورڈ پر کاپی ہوگیا!');
        }).catch(() => {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                Toast.success(APP_STATE.language === 'en' ? 'Message copied to clipboard!' : 'پیغام کلپ بورڈ پر کاپی ہوگیا!');
            } catch (err) {
                Toast.error(APP_STATE.language === 'en' ? 'Failed to copy message' : 'پیغام کاپی کرنے میں ناکامی');
            }
            document.body.removeChild(textArea);
        });
    },

    saveDailyMessage() {
        const savedMessages = JSON.parse(localStorage.getItem('roznama_saved_messages') || '[]');
        const quotes = APP_STATE.dailyQuotes[APP_STATE.language];
        const messageToSave = {
            quote: quotes[APP_STATE.currentQuoteIndex % quotes.length],
            date: new Date().toISOString(),
            id: UTILS.generateId(),
            language: APP_STATE.language
        };
        const today = new Date().toDateString();
        const alreadySaved = savedMessages.some(msg => 
            msg.quote === messageToSave.quote && new Date(msg.date).toDateString() === today
        );
        if (!alreadySaved) {
            savedMessages.push(messageToSave);
            localStorage.setItem('roznama_saved_messages', JSON.stringify(savedMessages));
            Toast.success(APP_STATE.language === 'en' ? 'Message saved to favorites!' : 'پیغام پسندیدہ میں محفوظ ہوگیا!');
            if (DOM.saveQuote) {
                DOM.saveQuote.innerHTML = `<i class="fas fa-check"></i> ${APP_STATE.language === 'en' ? 'Saved!' : 'محفوظ!'}`;
                DOM.saveQuote.style.background = 'var(--accent-gold)';
                DOM.saveQuote.style.color = 'white';
                setTimeout(() => {
                    if (DOM.saveQuote) {
                        DOM.saveQuote.innerHTML = `<i class="fas fa-bookmark"></i> ${APP_STATE.language === 'en' ? 'Save' : 'محفوظ کریں'}`;
                        DOM.saveQuote.style.background = '';
                        DOM.saveQuote.style.color = '';
                    }
                }, 2000);
            }
        } else {
            Toast.info(APP_STATE.language === 'en' ? 'Message already saved today!' : 'پیغام آج پہلے ہی محفوظ ہے!');
        }
    },

    startLoadingAnimation() {
        if (!DOM.loadingProgress) return;
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress > 90) {
                clearInterval(interval);
                if (DOM.loadingProgress) DOM.loadingProgress.style.width = '100%';
            } else if (DOM.loadingProgress) {
                DOM.loadingProgress.style.width = `${progress}%`;
            }
        }, 100);
    },

    hideLoadingScreen() {
        if (!DOM.loadingScreen) return;
        DOM.loadingScreen.style.opacity = '0';
        DOM.loadingScreen.style.transform = 'scale(1.1)';
        setTimeout(() => {
            if (DOM.loadingScreen) DOM.loadingScreen.style.display = 'none';
            document.body.style.overflow = 'auto';
        }, 600);
    }
};

// ====== STYLES FOR LOADING SKELETONS ======
const addSkeletonStyles = () => {
    const style = document.createElement('style');
    style.textContent = `
        .skeleton {
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
            border-radius: 8px;
            overflow: hidden;
        }
        .skeleton-shimmer {
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
            animation: shimmer 2s infinite;
        }
        .skeleton-line {
            background-color: #e0e0e0;
            border-radius: 4px;
            margin-bottom: 8px;
        }
        @keyframes loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
        @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }
        @media (prefers-reduced-motion: reduce) {
            .skeleton, .skeleton-shimmer { animation: none; }
        }
        .no-results { text-align: center; padding: 60px 20px; }
        .no-results i { font-size: 4rem; color: #8b0000; margin-bottom: 20px; }
        .no-results h3 { font-size: 1.5rem; margin-bottom: 10px; }
        .no-results p { color: #666; }
        .language-switcher { display: flex; gap: 10px; margin-right: 15px; }
        .lang-btn { padding: 5px 12px; background: rgba(255,255,255,0.2); color: white; border: none; border-radius: 5px; cursor: pointer; transition: all 0.3s; font-size: 13px; }
        .lang-btn:hover { background: #b8860b; }
        .lang-btn.active { background: #b8860b; font-weight: bold; }
        [dir="rtl"] .card-meta, [dir="rtl"] .list-meta { flex-direction: row-reverse; }
        [dir="rtl"] .card-actions, [dir="rtl"] .list-actions { flex-direction: row-reverse; }
        [dir="rtl"] .card-btn i, [dir="rtl"] .list-actions i { margin-left: 8px; margin-right: 0; }
    `;
    document.head.appendChild(style);
};

// ====== INITIALIZATION ======
document.addEventListener('DOMContentLoaded', () => {
    addSkeletonStyles();
    App.init();
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    setTimeout(() => { document.body.style.opacity = '1'; }, 100);
});

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    Toast.error(APP_STATE.language === 'en' ? 'An unexpected error occurred' : 'ایک غیر متوقع خرابی پیش آگئی');
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    Toast.error(APP_STATE.language === 'en' ? 'An unexpected error occurred' : 'ایک غیر متوقع خرابی پیش آگئی');
});