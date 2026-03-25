// app.js - FilmyBazaar Complete Optimized Version with Custom Scrollbars & Auto Hero
// Fixed for Cloudflare/anti-bot pages AND First-Load Initialization
// VERSION: 2.1.3 - Added enhanced search suggestions (10+ items) and continue watching section
// REMOVED: Auto-switch server option - user must manually select server

(function() {
    // ============ VERSION MANAGEMENT & CACHE CLEARING SYSTEM ============
    const APP_VERSION = '2.1.3';
    const VERSION_STORAGE_KEY = 'filmybazaar_app_version';
    
    // Check if already initialized to prevent double loading
    if (window.filmyBazaarInitialized === true) {
        console.log('FilmyBazaar already initialized, skipping...');
        return;
    }
    
    // Mark as initializing immediately
    window.filmyBazaarInitialized = false;
    window.filmyBazaarLoaded = true;
    
    // Full Cache Clearing Function
    function clearAllCaches() {
        console.log('Clearing all caches for version update...');
        
        try {
            const allKeys = Object.keys(localStorage);
            allKeys.forEach(key => {
                if (key.includes('filmybazaar') || 
                    key.includes('cache') ||
                    key.includes('tmdb') ||
                    key.includes('wishlist') ||
                    key.includes('history') ||
                    key.includes('content') ||
                    key.includes('report')) {
                    try {
                        localStorage.removeItem(key);
                    } catch(e) {}
                }
            });
            
            try {
                sessionStorage.clear();
            } catch(e) {}
            
            if (window.memoryCache && typeof window.memoryCache.clear === 'function') {
                window.memoryCache.clear();
            }
            
            if (window.indexedDB) {
                const dbNames = ['filmybazaar_db', 'tmdb_cache', 'video_cache'];
                dbNames.forEach(dbName => {
                    try {
                        window.indexedDB.deleteDatabase(dbName);
                    } catch(e) {}
                });
            }
            
            if ('caches' in window) {
                caches.keys().then(cacheNames => {
                    cacheNames.forEach(cacheName => {
                        if (cacheName.includes('filmybazaar') || cacheName.includes('video')) {
                            caches.delete(cacheName);
                        }
                    });
                }).catch(() => {});
            }
            
            const appSpecificKeys = [
                'trending_movies', 'trending_tv', 'web_series', 
                'recommendations', 'backend_connection'
            ];
            appSpecificKeys.forEach(key => {
                try {
                    localStorage.removeItem(key);
                } catch(e) {}
            });
            
            if (typeof allMovies !== 'undefined') allMovies = [];
            if (typeof allTVShows !== 'undefined') allTVShows = [];
            if (typeof newContentIds !== 'undefined') newContentIds = new Set();
            if (typeof newContentExpiry !== 'undefined') newContentExpiry = {};
            
            console.log('All caches cleared successfully');
            return true;
        } catch (error) {
            console.error('Error clearing caches:', error);
            return false;
        }
    }
    
    // Check version and clear caches if changed
    function checkAndHandleVersionChange() {
        const storedVersion = localStorage.getItem(VERSION_STORAGE_KEY);
        
        if (!storedVersion || storedVersion !== APP_VERSION) {
            console.log(`Version update detected: ${storedVersion || 'none'} -> ${APP_VERSION}`);
            clearAllCaches();
            localStorage.setItem(VERSION_STORAGE_KEY, APP_VERSION);
            
            setTimeout(() => {
                showVersionUpdateNotification(storedVersion || '1.0');
            }, 500);
            return true;
        }
        return false;
    }
    
    // Show version update notification
    function showVersionUpdateNotification(oldVersion) {
        const notification = document.createElement('div');
        notification.className = 'version-update-notification';
        notification.innerHTML = `
            <div class="version-update-content">
                <span class="update-icon">✨</span>
                <div class="update-text">
                    <strong>FilmyBazaar Updated!</strong>
                    <span>v${oldVersion} → v${APP_VERSION}</span>
                    <span>Enhanced search • Continue watching (10 items)</span>
                </div>
                <button class="update-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="update-progress">
                <div class="update-progress-bar"></div>
            </div>
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            .version-update-notification {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 10001;
                animation: slideInRight 0.5s ease;
                max-width: 380px;
                width: calc(100% - 40px);
            }
            
            .version-update-content {
                background: linear-gradient(135deg, #ff6b6b, #ff4757);
                color: white;
                padding: 15px 20px;
                border-radius: 15px 15px 0 0;
                display: flex;
                align-items: center;
                gap: 15px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                border: 1px solid rgba(255,255,255,0.2);
                border-bottom: none;
            }
            
            .update-icon {
                font-size: 30px;
                animation: bounce 0.5s ease;
            }
            
            .update-text {
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            
            .update-text strong {
                font-size: 16px;
                font-weight: bold;
            }
            
            .update-text span {
                font-size: 12px;
                opacity: 0.9;
            }
            
            .update-close {
                background: rgba(255,255,255,0.2);
                border: none;
                color: white;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            
            .update-close:hover {
                background: rgba(255,255,255,0.4);
                transform: scale(1.1);
            }
            
            .update-progress {
                height: 4px;
                background: rgba(255,255,255,0.2);
                border-radius: 0 0 15px 15px;
                overflow: hidden;
            }
            
            .update-progress-bar {
                width: 100%;
                height: 100%;
                background: #ffd700;
                animation: progressShrink 6s ease forwards;
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-5px); }
            }
            
            @keyframes progressShrink {
                0% { width: 100%; }
                100% { width: 0%; }
            }
            
            @media (max-width: 768px) {
                .version-update-notification {
                    left: 20px;
                    right: 20px;
                    bottom: 80px;
                    max-width: none;
                }
                
                .version-update-content {
                    padding: 12px 15px;
                }
                
                .update-icon {
                    font-size: 24px;
                }
                
                .update-text strong {
                    font-size: 14px;
                }
                
                .update-text span {
                    font-size: 11px;
                }
            }
        `;
        
        if (!document.querySelector('#version-update-styles')) {
            style.id = 'version-update-styles';
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification && notification.parentNode) {
                notification.style.opacity = '0';
                notification.style.transition = 'opacity 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 8000);
    }
    
    // ============ REPORT FUNCTIONALITY ============
    
    const REPORTS_STORAGE_KEY = 'filmybazaar_reports';
    
    function submitReport(contentId, contentType, contentTitle, issueType, message, additionalInfo = '') {
        try {
            let reports = [];
            const stored = localStorage.getItem(REPORTS_STORAGE_KEY);
            if (stored) {
                try {
                    reports = JSON.parse(stored);
                } catch(e) { reports = []; }
            }
            
            const newReport = {
                id: Date.now() + '_' + Math.random().toString(36).substr(2, 8),
                contentId: contentId,
                contentType: contentType,
                contentTitle: contentTitle,
                issueType: issueType,
                message: message || '',
                additionalInfo: additionalInfo,
                timestamp: Date.now(),
                status: 'pending',
                userAgent: navigator.userAgent,
                pageUrl: window.location.href
            };
            
            reports.unshift(newReport);
            
            if (reports.length > 500) {
                reports = reports.slice(0, 500);
            }
            
            localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
            
            showNotification('Report submitted successfully! Thank you for your feedback.', 'success');
            return true;
        } catch (error) {
            console.error('Error submitting report:', error);
            showNotification('Failed to submit report. Please try again.', 'error');
            return false;
        }
    }
    
    function showReportDialog(contentId, contentType, contentTitle) {
        let reportModal = document.getElementById('reportIssueModal');
        if (!reportModal) {
            reportModal = document.createElement('div');
            reportModal.id = 'reportIssueModal';
            reportModal.className = 'modal';
            reportModal.innerHTML = `
                <div class="modal-overlay" style="position: fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.8); backdrop-filter:blur(5px); z-index:1999;"></div>
                <div class="modal-container" style="position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); width:90%; max-width:500px; background:linear-gradient(135deg,#1e272e,#2f3640); border:2px solid #ff6b6b; border-radius:20px; z-index:2000; padding:20px;">
                    <h3 style="color:white; margin-bottom:15px;"><i class="fas fa-flag"></i> Report Issue</h3>
                    <p style="color:#bdc3c7; margin-bottom:15px;" id="reportContentTitle"></p>
                    <select id="reportIssueType" style="width:100%; padding:12px; margin-bottom:15px; background:#2f3640; color:white; border:1px solid #ff6b6b; border-radius:10px;">
                        <option value="Not Playing">❌ Not Playing</option>
                        <option value="Buffering">🔄 Buffering / Lag</option>
                        <option value="Wrong Content">📺 Wrong Content / Episode</option>
                        <option value="Audio Issue">🔊 Audio Issue</option>
                        <option value="Subtitle Issue">📝 Subtitle Issue</option>
                        <option value="Server Down">🌐 Server Not Working</option>
                        <option value="Other">❓ Other Issue</option>
                    </select>
                    <textarea id="reportMessage" placeholder="Describe the issue in detail..." style="width:100%; padding:12px; margin-bottom:15px; background:#2f3640; color:white; border:1px solid #ff6b6b; border-radius:10px; min-height:100px; resize:vertical;"></textarea>
                    <div style="display:flex; gap:10px; justify-content:flex-end;">
                        <button id="cancelReportBtn" style="padding:10px 20px; background:transparent; border:2px solid #ff6b6b; color:white; border-radius:10px; cursor:pointer;">Cancel</button>
                        <button id="submitReportBtn" style="padding:10px 20px; background:#ff6b6b; border:none; color:white; border-radius:10px; cursor:pointer;"><i class="fas fa-paper-plane"></i> Submit Report</button>
                    </div>
                </div>
            `;
            document.body.appendChild(reportModal);
            
            reportModal.querySelector('.modal-overlay').addEventListener('click', () => {
                reportModal.style.display = 'none';
            });
            
            document.getElementById('cancelReportBtn').addEventListener('click', () => {
                reportModal.style.display = 'none';
            });
            
            document.getElementById('submitReportBtn').addEventListener('click', () => {
                const issueType = document.getElementById('reportIssueType').value;
                const message = document.getElementById('reportMessage').value;
                
                if (!message.trim()) {
                    showNotification('Please describe the issue', 'warning');
                    return;
                }
                
                submitReport(contentId, contentType, contentTitle, issueType, message);
                reportModal.style.display = 'none';
                document.getElementById('reportMessage').value = '';
            });
        }
        
        const titleSpan = document.getElementById('reportContentTitle');
        if (titleSpan) titleSpan.innerHTML = `<i class="fas fa-film"></i> <strong>${escapeHtml(contentTitle)}</strong>`;
        reportModal.style.display = 'block';
    }
    
    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    // ============ END REPORT FUNCTIONALITY ============

    // Global variables
    let currentPage = 1;
    let currentTvPage = 1;
    let isLoading = false;
    let hasMore = true;
    let currentGenre = 'all';
    let currentMediaType = 'movie';
    let allMovies = [];
    let allTVShows = [];
    let currentMovieId = null;
    let currentVideoTime = 0;
    let videoPlayer = null;
    let searchTimeout = null;
    let backendAvailable = false;
    let searchSuggestionTimeout = null;
    let currentAudio = null;
    let touchStartY = 0;
    let touchStartX = 0;
    let isScrolling = false;
    let scrollTimeout = null;
    let currentSources = [];
    let currentVideoIframe = null;
    let welcomeMessageTimeout = null;
    let appInitialized = false;
    let preferredServer = null;
    let serverLatencies = {};
    let currentContentData = null;
    let connectionSpeed = 'unknown';
    let lastServerSwitch = 0;
    let isVideoPlayerActive = false;
    let lastViewedContent = null;
    let heroRotationInterval = null;
    let serverFailCount = {};
    let bufferingDetected = false;
    let lastBufferingTime = 0;
    let bufferingCount = 0;
    let loadSuccessCount = {};
    let retryCount = 0;
    let maxRetries = 5;
    let retryInterval = null;

    // Voice search variables
    let voiceRecognition = null;
    let isVoiceSearchActive = false;
    let voiceButton = null;
    let voiceModal = null;

    // Connection monitoring variables
    let reconnectAttempts = 0;
    let reconnectTimeout = null;
    let lastValidTime = 0;
    let bufferingCheckInterval = null;
    let connectionMonitorInterval = null;
    let isReconnecting = false;
    let currentVideoServer = null;
    let currentVideoContentId = null;
    let currentVideoType = null;
    let currentVideoSeason = 1;
    let currentVideoEpisode = 1;

    // New content tracking
    let newContentIds = new Set();
    let newContentExpiry = {};

    // Touch event tracking for mobile
    let touchEventActive = false;
    let touchPrevented = false;

    // Server configuration
    const STREAMING_SERVERS = {
        'vidlux': {
            url: 'https://vidlux.online/embed/',
            name: 'VidLux',
            icon: '🎬',
            color: '#ff6b6b',
            priority: 1,
            active: true,
            type: 'both',
            description: 'Fast streaming • High quality'
        },
        'vsembed_ru': {
            url: 'https://vsembed.ru/embed/',
            name: 'vsembed.ru',
            icon: '🇷🇺',
            color: '#ff8e8e',
            priority: 2,
            active: true,
            type: 'both',
            description: 'Russian server • Reliable'
        },
        'vidrock': {
            url: 'https://vidrock.net/embed/',
            name: 'VidRock',
            icon: '🪨',
            color: '#4caf50',
            priority: 3,
            active: true,
            type: 'both',
            description: 'Fast & Stable • HD Quality'
        }
    };

    // Configuration
    const APP_CONFIG = {
        TMDB_API_KEY: '3fd2be6f0c70a2a598f084ddfb75487c',
        TMDB_BASE_URL: 'https://api.themoviedb.org/3',
        TMDB_IMAGE_BASE: 'https://image.tmdb.org/t/p/',
        BACKEND_URL: window.location.origin,
        POSTER_SIZES: {
            small: 'w185',
            medium: 'w342',
            large: 'w500',
            original: 'original'
        },
        CACHE_DURATION: 3600000,
        NEW_CONTENT_DAYS: 7,
        HERO_ROTATION_INTERVAL: 30 * 60 * 1000,
        BUFFER_OPTIMIZATION: {
            PRELOAD_NEXT: false,
            CONNECTION_TIMEOUT: 15000,
            RETRY_DELAY: 1000,
            MAX_RETRIES: 3,
            QUALITY_ADAPTATION: true,
            BUFFER_DETECTION: true,
            CLEANUP_INTERVAL: 30000,
            MAX_FAILS_BEFORE_SWITCH: 999,
            AUTO_RECONNECT: false,
            RECONNECT_DELAY: 3000,
            MAX_RECONNECT_ATTEMPTS: 2
        },
        STORAGE_KEYS: {
            WISHLIST: 'filmybazaar_wishlist',
            CONTINUE_WATCHING: 'filmybazaar_continue_watching',
            WATCH_HISTORY: 'filmybazaar_watch_history',
            CACHE: 'filmybazaar_cache',
            NEW_CONTENT: 'filmybazaar_new_content',
            LAST_SERVER: 'filmybazaar_last_server',
            SERVER_FAILS: 'filmybazaar_server_fails',
            SERVER_SUCCESS: 'filmybazaar_server_success',
            SEARCH_HISTORY: 'filmybazaar_search_history'
        },
        INITIAL_LOAD_COUNT: 20,
        MAX_RETRIES: 1
    };

    // Memory cache for faster access
    const memoryCache = new Map();

    const cache = {
        get: (key) => {
            if (memoryCache.has(key)) {
                const { value, timestamp } = memoryCache.get(key);
                if (Date.now() - timestamp < APP_CONFIG.CACHE_DURATION) {
                    return value;
                }
                memoryCache.delete(key);
            }
            
            const cached = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CACHE);
            if (cached) {
                try {
                    const data = JSON.parse(cached);
                    if (data[key] && Date.now() - data[key].timestamp < APP_CONFIG.CACHE_DURATION) {
                        memoryCache.set(key, { value: data[key].value, timestamp: data[key].timestamp });
                        return data[key].value;
                    }
                } catch (e) {}
            }
            return null;
        },
        set: (key, value) => {
            memoryCache.set(key, { value, timestamp: Date.now() });
            try {
                const cached = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CACHE);
                const data = cached ? JSON.parse(cached) : {};
                data[key] = { value, timestamp: Date.now() };
                localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CACHE, JSON.stringify(data));
            } catch (e) {}
        },
        clear: () => {
            memoryCache.clear();
            localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.CACHE);
        }
    };

    // Search History Functions
    function addToSearchHistory(query) {
        if (!query || query.trim().length === 0) return;
        
        let searchHistory = getSearchHistory();
        const entry = { query: query.trim(), timestamp: Date.now() };
        
        const existingIndex = searchHistory.findIndex(item => item.query.toLowerCase() === query.toLowerCase());
        if (existingIndex !== -1) {
            searchHistory.splice(existingIndex, 1);
        }
        
        searchHistory.unshift(entry);
        
        if (searchHistory.length > 20) {
            searchHistory = searchHistory.slice(0, 20);
        }
        
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(searchHistory));
        return searchHistory;
    }
    
    function getSearchHistory() {
        return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.SEARCH_HISTORY) || '[]');
    }
    
    function clearSearchHistory() {
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.SEARCH_HISTORY);
        hideSearchHistory();
    }
    
    function showSearchHistory() {
        const searchHistory = getSearchHistory();
        let suggestionsContainer = document.getElementById('searchSuggestions');
        
        if (!suggestionsContainer) {
            suggestionsContainer = document.createElement('div');
            suggestionsContainer.id = 'searchSuggestions';
            suggestionsContainer.className = 'search-suggestions';
            const searchContainer = document.querySelector('.search-container');
            if (searchContainer) searchContainer.appendChild(suggestionsContainer);
        }
        
        if (searchHistory.length === 0) {
            suggestionsContainer.innerHTML = `
                <div style="padding: 20px; text-align: center; color: var(--text-secondary);">
                    <i class="fas fa-history" style="font-size: 24px; margin-bottom: 10px; display: block;"></i>
                    No search history yet
                </div>
            `;
        } else {
            suggestionsContainer.innerHTML = `
                <div style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center;">
                    <span style="color: var(--text-secondary); font-size: 12px;">Recent Searches</span>
                    <button id="clearSearchHistoryBtn" style="background: transparent; border: none; color: #ff6b6b; font-size: 12px; cursor: pointer;">Clear All</button>
                </div>
                ${searchHistory.map(item => `
                    <div class="history-item" data-query="${escapeHtml(item.query)}" style="
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 12px 15px;
                        cursor: pointer;
                        transition: background 0.3s ease;
                        border-bottom: 1px solid rgba(255,255,255,0.05);
                    ">
                        <i class="fas fa-history" style="color: var(--text-secondary); font-size: 14px;"></i>
                        <span style="color: var(--text); flex: 1;">${escapeHtml(item.query)}</span>
                        <i class="fas fa-search" style="color: var(--text-secondary); font-size: 12px;"></i>
                    </div>
                `).join('')}
            `;
            
            suggestionsContainer.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', () => {
                    const query = item.dataset.query;
                    const searchInput = document.getElementById('searchInput');
                    if (searchInput) {
                        searchInput.value = query;
                        searchInput.dispatchEvent(new Event('input'));
                        performSearch(query);
                    }
                    hideSearchSuggestions();
                });
            });
            
            const clearBtn = document.getElementById('clearSearchHistoryBtn');
            if (clearBtn) {
                clearBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    clearSearchHistory();
                    showSearchHistory();
                });
            }
        }
        
        suggestionsContainer.style.display = 'block';
        suggestionsContainer.style.maxHeight = window.innerWidth <= 768 ? '300px' : '400px';
        suggestionsContainer.style.overflowY = 'auto';
    }
    
    function hideSearchHistory() {
        const suggestions = document.getElementById('searchSuggestions');
        if (suggestions && suggestions.innerHTML.includes('Recent Searches')) {
            // Only hide if it's history, not search results
            if (!suggestions.innerHTML.includes('suggestion-item')) {
                suggestions.style.display = 'none';
            }
        }
    }
    
    async function performSearch(query) {
        if (!query || query.trim().length === 0) return;
        
        addToSearchHistory(query);
        
        try {
            const [movieRes, tvRes] = await Promise.all([
                fetch(`${APP_CONFIG.TMDB_BASE_URL}/search/movie?api_key=${APP_CONFIG.TMDB_API_KEY}&query=${encodeURIComponent(query)}`),
                fetch(`${APP_CONFIG.TMDB_BASE_URL}/search/tv?api_key=${APP_CONFIG.TMDB_API_KEY}&query=${encodeURIComponent(query)}`)
            ]);
            
            const [movieData, tvData] = await Promise.all([
                movieRes.json(),
                tvRes.json()
            ]);
            
            const allResults = [
                ...(movieData.results || []).map(m => ({...m, media_type: 'movie'})),
                ...(tvData.results || []).map(t => ({...t, media_type: 'tv'}))
            ].sort((a, b) => b.popularity - a.popularity);
            
            if (allResults.length > 0) {
                showSearchResults(allResults, query);
            } else {
                showNoResultsMessage();
            }
        } catch (error) {
            console.error('Search error:', error);
            showNotification('Search failed. Please try again.', 'error');
        }
    }
    
    function showSearchResults(items, query) {
        let suggestionsContainer = document.getElementById('searchSuggestions');
        
        if (!suggestionsContainer) {
            suggestionsContainer = document.createElement('div');
            suggestionsContainer.id = 'searchSuggestions';
            suggestionsContainer.className = 'search-suggestions';
            const searchContainer = document.querySelector('.search-container');
            if (searchContainer) searchContainer.appendChild(suggestionsContainer);
        }
        
        // Show up to 15 search results
        const displayItems = items.slice(0, 15);
        
        suggestionsContainer.innerHTML = `
            <div style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.1);">
                <span style="color: var(--text-secondary); font-size: 12px;">Search Results (${displayItems.length})</span>
            </div>
            ${displayItems.map(item => {
                const title = item.title || item.name || 'Unknown';
                const year = item.release_date ? item.release_date.split('-')[0] : (item.first_air_date ? item.first_air_date.split('-')[0] : 'N/A');
                const type = item.media_type === 'movie' ? '🎬 Movie' : '📺 TV';
                const poster = item.poster_path 
                    ? `${APP_CONFIG.TMDB_IMAGE_BASE}w92${item.poster_path}`
                    : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'46\' height=\'69\' viewBox=\'0 0 46 69\'%3E%3Crect width=\'46\' height=\'69\' fill=\'%23333\'/%3E%3C/svg%3E';
                
                const highlightedTitle = title.replace(new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 
                    match => `<span style="color: var(--primary); font-weight: bold;">${match}</span>`
                );
                
                return `
                    <div class="suggestion-item" data-id="${item.id}" data-type="${item.media_type}" style="
                        display: flex;
                        gap: 12px;
                        padding: 12px 15px;
                        cursor: pointer;
                        transition: background 0.3s ease;
                        border-bottom: 1px solid rgba(255,255,255,0.05);
                    ">
                        <img src="${poster}" alt="${title}" style="width: 45px; height: 68px; object-fit: cover; border-radius: 5px;">
                        <div style="flex: 1;">
                            <div style="color: var(--text); font-weight: 500;">${highlightedTitle}</div>
                            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${year} • ${type}</div>
                            <div style="font-size: 11px; color: var(--primary); margin-top: 3px;">
                                <i class="fas fa-star" style="font-size: 10px;"></i> ${item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}
                            </div>
                        </div>
                        <i class="fas fa-play-circle" style="color: var(--primary); font-size: 20px; align-self: center;"></i>
                    </div>
                `;
            }).join('')}
        `;
        
        suggestionsContainer.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const id = item.dataset.id;
                const type = item.dataset.type;
                
                if (id && type) {
                    hideSearchSuggestions();
                    const searchContainer = document.querySelector('.search-container');
                    if (searchContainer) searchContainer.classList.remove('active');
                    showContentDetails(id, type);
                }
            });
        });
        
        suggestionsContainer.style.display = 'block';
        suggestionsContainer.style.maxHeight = window.innerWidth <= 768 ? '400px' : '500px';
        suggestionsContainer.style.overflowY = 'auto';
    }
    
    function showNoResultsMessage() {
        let suggestionsContainer = document.getElementById('searchSuggestions');
        
        if (!suggestionsContainer) {
            suggestionsContainer = document.createElement('div');
            suggestionsContainer.id = 'searchSuggestions';
            suggestionsContainer.className = 'search-suggestions';
            const searchContainer = document.querySelector('.search-container');
            if (searchContainer) searchContainer.appendChild(suggestionsContainer);
        }
        
        suggestionsContainer.innerHTML = `
            <div style="padding: 30px 20px; text-align: center; color: var(--text-secondary);">
                <i class="fas fa-search" style="font-size: 40px; margin-bottom: 15px; display: block; opacity: 0.5;"></i>
                <p>No results found</p>
                <p style="font-size: 12px; margin-top: 5px;">Try different keywords</p>
            </div>
        `;
        
        suggestionsContainer.style.display = 'block';
        
        setTimeout(() => {
            if (suggestionsContainer.style.display === 'block') {
                suggestionsContainer.style.display = 'none';
            }
        }, 3000);
    }
    
    function hideSearchSuggestions() {
        const suggestions = document.getElementById('searchSuggestions');
        if (suggestions) suggestions.style.display = 'none';
    }

    // Load server fail counts
    function loadServerFailCounts() {
        const savedFails = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.SERVER_FAILS);
        if (savedFails) {
            try {
                serverFailCount = JSON.parse(savedFails);
            } catch (e) {
                serverFailCount = {};
            }
        }
        
        const savedSuccess = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.SERVER_SUCCESS);
        if (savedSuccess) {
            try {
                loadSuccessCount = JSON.parse(savedSuccess);
            } catch (e) {
                loadSuccessCount = {};
            }
        }
    }

    function saveServerFailCounts() {
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.SERVER_FAILS, JSON.stringify(serverFailCount));
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.SERVER_SUCCESS, JSON.stringify(loadSuccessCount));
    }

    function incrementServerFail(server) {
        if (!serverFailCount[server]) {
            serverFailCount[server] = 0;
        }
        serverFailCount[server]++;
        saveServerFailCounts();
    }

    function resetServerFail(server) {
        if (!loadSuccessCount[server]) {
            loadSuccessCount[server] = 0;
        }
        loadSuccessCount[server]++;
        
        if (serverFailCount[server] > 0) {
            serverFailCount[server] = Math.max(0, serverFailCount[server] - 1);
        }
        
        saveServerFailCounts();
    }

    // New content manager
    const newContentManager = {
        init: function() {
            const saved = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.NEW_CONTENT);
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    newContentIds = new Set(data.ids || []);
                    newContentExpiry = data.expiry || {};
                    this.cleanup();
                } catch (e) {}
            }
            setInterval(() => this.cleanup(), 3600000);
        },
        
        add: function(contentId, type, releaseDate) {
            const id = `${type}_${contentId}`;
            if (releaseDate) {
                const release = new Date(releaseDate);
                const now = new Date();
                const daysDiff = (now - release) / (1000 * 60 * 60 * 24);
                if (daysDiff <= APP_CONFIG.NEW_CONTENT_DAYS) {
                    newContentIds.add(id);
                    newContentExpiry[id] = Date.now() + (APP_CONFIG.NEW_CONTENT_DAYS * 24 * 60 * 60 * 1000);
                    this.save();
                }
            }
        },
        
        check: function(contentId, type) {
            const id = `${type}_${contentId}`;
            return newContentIds.has(id);
        },
        
        cleanup: function() {
            const now = Date.now();
            let changed = false;
            for (const [id, expiry] of Object.entries(newContentExpiry)) {
                if (now > expiry) {
                    newContentIds.delete(id);
                    delete newContentExpiry[id];
                    changed = true;
                }
            }
            if (changed) this.save();
        },
        
        save: function() {
            localStorage.setItem(APP_CONFIG.STORAGE_KEYS.NEW_CONTENT, JSON.stringify({
                ids: Array.from(newContentIds),
                expiry: newContentExpiry
            }));
        }
    };

    // Cloudflare check
    function isCloudflarePage() {
        const bodyText = document.body?.innerText || '';
        const titleText = document.title || '';
        
        if (titleText.includes('Checking your browser') || 
            titleText.includes('Just a moment') ||
            bodyText.includes('Checking your browser before accessing') ||
            bodyText.includes('DDoS protection') ||
            bodyText.includes('Cloudflare') ||
            document.querySelector('#challenge-form') ||
            document.querySelector('#cf-challenge') ||
            document.querySelector('.cf-browser-verification')) {
            return true;
        }
        return false;
    }

    function waitForCloudflareToComplete() {
        return new Promise((resolve) => {
            if (!isCloudflarePage()) {
                resolve(true);
                return;
            }
            
            console.log('Cloudflare challenge detected, waiting for completion...');
            
            const loadingDiv = document.createElement('div');
            loadingDiv.id = 'cloudflare-waiting';
            loadingDiv.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(135deg, #1e272e, #2f3640);
                border: 2px solid #ff6b6b;
                border-radius: 20px;
                padding: 30px 50px;
                text-align: center;
                z-index: 999999;
                box-shadow: 0 20px 40px rgba(0,0,0,0.5);
                color: white;
                font-family: Arial, sans-serif;
            `;
            loadingDiv.innerHTML = `
                <div style="font-size: 48px; margin-bottom: 20px;">🔄</div>
                <div style="font-size: 18px; margin-bottom: 10px;">Security Check in Progress</div>
                <div style="font-size: 14px; color: #bdc3c7;">Please wait while we verify your browser...</div>
                <div style="margin-top: 20px;">
                    <div class="spinner" style="
                        width: 40px;
                        height: 40px;
                        border: 4px solid rgba(255,107,107,0.3);
                        border-top-color: #ff6b6b;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto;
                    "></div>
                </div>
            `;
            
            if (!document.querySelector('#spinner-animation-style')) {
                const style = document.createElement('style');
                style.id = 'spinner-animation-style';
                style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
                document.head.appendChild(style);
            }
            
            document.body.appendChild(loadingDiv);
            
            const checkInterval = setInterval(() => {
                if (!isCloudflarePage()) {
                    clearInterval(checkInterval);
                    if (loadingDiv) loadingDiv.remove();
                    console.log('Cloudflare challenge completed');
                    resolve(true);
                }
            }, 1000);
            
            const observer = new MutationObserver(() => {
                if (!isCloudflarePage()) {
                    observer.disconnect();
                    clearInterval(checkInterval);
                    if (loadingDiv) loadingDiv.remove();
                    console.log('Cloudflare challenge completed (DOM change detected)');
                    resolve(true);
                }
            });
            
            observer.observe(document.body, { childList: true, subtree: true });
            
            setTimeout(() => {
                clearInterval(checkInterval);
                observer.disconnect();
                if (loadingDiv) loadingDiv.remove();
                console.log('Cloudflare timeout, attempting to continue anyway');
                resolve(true);
            }, 30000);
        });
    }

    // Casting functions (disabled)
    function initializeCasting() {
        console.log('Casting feature disabled due to CSP restrictions');
        return;
    }

    // Voice search functions
    function initializeVoiceSearch() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.log('Voice recognition not supported');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        voiceRecognition = new SpeechRecognition();
        voiceRecognition.continuous = false;
        voiceRecognition.interimResults = false;
        voiceRecognition.lang = 'en-US';

        voiceRecognition.onstart = () => {
            isVoiceSearchActive = true;
            updateVoiceButtonState(true);
            showVoiceModal('Listening...', '🎤');
        };

        voiceRecognition.onend = () => {
            isVoiceSearchActive = false;
            updateVoiceButtonState(false);
            hideVoiceModal();
        };

        voiceRecognition.onerror = (event) => {
            console.error('Voice recognition error:', event.error);
            isVoiceSearchActive = false;
            updateVoiceButtonState(false);
            hideVoiceModal();
            
            if (event.error === 'no-speech') {
                showNotification('No speech detected', 'warning');
            } else {
                showNotification('Voice recognition error', 'error');
            }
        };

        voiceRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log('Voice recognized:', transcript);
            
            showVoiceModal('Processing: "' + transcript + '"', '🔍');
            
            setTimeout(() => {
                performVoiceSearch(transcript);
            }, 1000);
        };

        addVoiceSearchButton();
        createVoiceModal();
    }

    function addVoiceSearchButton() {
        const searchContainer = document.querySelector('.search-container');
        if (!searchContainer) return;

        voiceButton = document.createElement('button');
        voiceButton.id = 'voiceSearchBtn';
        voiceButton.className = 'voice-search-btn';
        voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
        voiceButton.title = 'Voice Search';
        voiceButton.addEventListener('click', toggleVoiceSearch);

        searchContainer.appendChild(voiceButton);

        const style = document.createElement('style');
        style.textContent = `
            .voice-search-btn {
                position: absolute;
                right: 50px;
                top: 50%;
                transform: translateY(-50%);
                background: transparent;
                border: none;
                color: var(--text);
                font-size: 20px;
                cursor: pointer;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
                z-index: 10;
            }

            .voice-search-btn:hover {
                background: var(--primary);
                transform: translateY(-50%) scale(1.1);
            }

            .voice-search-btn.listening {
                background: var(--primary);
                animation: pulse 1.5s infinite;
                color: white;
            }

            .voice-search-btn:active {
                transform: translateY(-50%) scale(0.95);
            }

            .voice-search-btn i {
                pointer-events: none;
            }

            .voice-modal {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(135deg, var(--surface), var(--secondary));
                border: 3px solid var(--primary);
                border-radius: 30px;
                padding: 30px 50px;
                z-index: 10000;
                text-align: center;
                box-shadow: 0 20px 40px rgba(0,0,0,0.5);
                display: none;
                animation: bounceIn 0.5s ease;
            }

            .voice-modal.show {
                display: block;
            }

            .voice-modal-icon {
                font-size: 60px;
                margin-bottom: 20px;
                animation: pulse 1s infinite;
            }

            .voice-modal-text {
                color: var(--text);
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 10px;
            }

            .voice-modal-subtext {
                color: var(--text-secondary);
                font-size: 14px;
            }

            @keyframes bounceIn {
                0% {
                    opacity: 0;
                    transform: translate(-50%, -50%) scale(0.3);
                }
                50% {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(1.05);
                }
                70% {
                    transform: translate(-50%, -50%) scale(0.9);
                }
                100% {
                    transform: translate(-50%, -50%) scale(1);
                }
            }
        `;
        document.head.appendChild(style);
    }

    function createVoiceModal() {
        voiceModal = document.createElement('div');
        voiceModal.id = 'voiceModal';
        voiceModal.className = 'voice-modal';
        voiceModal.innerHTML = `
            <div class="voice-modal-icon" id="voiceModalIcon">🎤</div>
            <div class="voice-modal-text" id="voiceModalText">Listening...</div>
            <div class="voice-modal-subtext" id="voiceModalSubtext">Speak clearly into your microphone</div>
        `;
        document.body.appendChild(voiceModal);
    }

    function showVoiceModal(text, icon) {
        if (!voiceModal) return;
        
        document.getElementById('voiceModalIcon').textContent = icon || '🎤';
        document.getElementById('voiceModalText').textContent = text || 'Listening...';
        document.getElementById('voiceModalSubtext').textContent = 'Speak clearly into your microphone';
        
        voiceModal.classList.add('show');
    }

    function hideVoiceModal() {
        if (!voiceModal) return;
        voiceModal.classList.remove('show');
    }

    function updateVoiceButtonState(isListening) {
        if (!voiceButton) return;
        
        if (isListening) {
            voiceButton.classList.add('listening');
            voiceButton.innerHTML = '<i class="fas fa-microphone-slash"></i>';
        } else {
            voiceButton.classList.remove('listening');
            voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
        }
    }

    function toggleVoiceSearch() {
        if (!voiceRecognition) {
            showNotification('Voice search not supported in your browser', 'warning');
            return;
        }

        if (isVoiceSearchActive) {
            voiceRecognition.stop();
        } else {
            try {
                voiceRecognition.start();
            } catch (error) {
                console.error('Voice start error:', error);
                showNotification('Could not start voice recognition', 'error');
            }
        }
    }

    async function performVoiceSearch(query) {
        if (!query || query.trim().length === 0) {
            showNotification('No search query', 'warning');
            return;
        }

        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = query;
            searchInput.dispatchEvent(new Event('input'));
            performSearch(query);
        }

        try {
            const [movieRes, tvRes] = await Promise.all([
                fetch(`${APP_CONFIG.TMDB_BASE_URL}/search/movie?api_key=${APP_CONFIG.TMDB_API_KEY}&query=${encodeURIComponent(query)}`),
                fetch(`${APP_CONFIG.TMDB_BASE_URL}/search/tv?api_key=${APP_CONFIG.TMDB_API_KEY}&query=${encodeURIComponent(query)}`)
            ]);

            const [movieData, tvData] = await Promise.all([
                movieRes.json(),
                tvRes.json()
            ]);

            const allResults = [
                ...(movieData.results || []).map(m => ({...m, media_type: 'movie'})),
                ...(tvData.results || []).map(t => ({...t, media_type: 'tv'}))
            ].sort((a, b) => b.popularity - a.popularity);

            if (allResults.length > 0) {
                showVoiceModal(`Found ${allResults.length} results`, '✅');
                setTimeout(() => {
                    hideVoiceModal();
                    showContentDetails(allResults[0].id, allResults[0].media_type);
                }, 1500);
            } else {
                showVoiceModal('No results found', '😕');
                setTimeout(hideVoiceModal, 2000);
            }
        } catch (error) {
            console.error('Voice search error:', error);
            showVoiceModal('Search failed', '❌');
            setTimeout(hideVoiceModal, 2000);
        }
    }

    // Social sharing functions
    function addSocialSharing(content) {
        const shareContainer = document.createElement('div');
        shareContainer.className = 'social-share-container';
        
        const title = content.title || content.name;
        const shareUrl = window.location.href;
        const shareText = `Check out "${title}" on FilmyBazaar! 🎬`;

        shareContainer.innerHTML = `
            <div class="social-share-buttons">
                <button class="share-btn facebook" onclick="shareOnFacebook('${encodeURIComponent(shareUrl)}', '${encodeURIComponent(shareText)}')">
                    <i class="fab fa-facebook-f"></i>
                </button>
                <button class="share-btn twitter" onclick="shareOnTwitter('${encodeURIComponent(shareText)}', '${encodeURIComponent(shareUrl)}')">
                    <i class="fab fa-twitter"></i>
                </button>
                <button class="share-btn whatsapp" onclick="shareOnWhatsApp('${encodeURIComponent(shareText)}', '${encodeURIComponent(shareUrl)}')">
                    <i class="fab fa-whatsapp"></i>
                </button>
                <button class="share-btn telegram" onclick="shareOnTelegram('${encodeURIComponent(shareUrl)}', '${encodeURIComponent(shareText)}')">
                    <i class="fab fa-telegram-plane"></i>
                </button>
                <button class="share-btn copy" onclick="copyToClipboard('${shareUrl.replace(/'/g, "\\'")}')">
                    <i class="fas fa-link"></i>
                </button>
            </div>
        `;

        const detailInfo = document.querySelector('.movie-detail-info');
        if (detailInfo) {
            detailInfo.appendChild(shareContainer);
        }

        addShareStyles();
    }

    function addShareStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .social-share-container {
                margin: 20px 0;
                padding: 15px;
                background: var(--surface);
                border-radius: 10px;
            }

            .social-share-container h3 {
                color: var(--text);
                margin-bottom: 15px;
                font-size: 16px;
            }

            .social-share-buttons {
                display: flex;
                gap: 10px;
                flex-wrap: wrap;
                justify-content: center;
            }

            .share-btn {
                width: 45px;
                height: 45px;
                border-radius: 50%;
                border: none;
                color: white;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
            }

            .share-btn:hover {
                transform: translateY(-3px);
                box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            }

            .share-btn.facebook {
                background: #1877f2;
            }

            .share-btn.twitter {
                background: #1da1f2;
            }

            .share-btn.whatsapp {
                background: #25d366;
            }

            .share-btn.telegram {
                background: #0088cc;
            }

            .share-btn.copy {
                background: var(--primary);
            }

            .share-btn:active {
                transform: translateY(0);
            }

            @media (max-width: 768px) {
                .share-btn {
                    width: 40px;
                    height: 40px;
                    font-size: 18px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    window.shareOnFacebook = function(url, text) {
        const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`;
        window.open(shareUrl, '_blank', 'width=600,height=400');
    };

    window.shareOnTwitter = function(text, url) {
        const shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
        window.open(shareUrl, '_blank', 'width=600,height=400');
    };

    window.shareOnWhatsApp = function(text, url) {
        const shareUrl = `https://wa.me/?text=${text}%20${url}`;
        window.open(shareUrl, '_blank');
    };

    window.shareOnTelegram = function(url, text) {
        const shareUrl = `https://t.me/share/url?url=${url}&text=${text}`;
        window.open(shareUrl, '_blank');
    };

    window.copyToClipboard = function(text) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Link copied to clipboard!', 'success');
        }).catch(() => {
            showNotification('Failed to copy link', 'error');
        });
    };

    // Mobile touch prevention
    function setupMobileTouchPrevention() {
        const isMobile = window.innerWidth <= 768;
        if (!isMobile) return;

        touchStartY = 0;
        touchStartX = 0;
        touchEventActive = false;
        touchPrevented = false;

        document.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
            touchStartX = e.touches[0].clientX;
            touchEventActive = true;
            touchPrevented = false;
            
            if (scrollTimeout) clearTimeout(scrollTimeout);
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            if (!touchStartY || !touchEventActive) return;
            
            const touchY = e.touches[0].clientY;
            const touchX = e.touches[0].clientX;
            const deltaY = Math.abs(touchY - touchStartY);
            const deltaX = Math.abs(touchX - touchStartX);
            
            if (deltaY > 10 || deltaX > 10) {
                isScrolling = true;
            }
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            scrollTimeout = setTimeout(() => { 
                isScrolling = false;
                touchEventActive = false;
            }, 100);
        }, { passive: true });
    }

    function createTouchHandler(handler) {
        return function(e) {
            if (isScrolling) {
                return;
            }
            
            if (handler && typeof handler === 'function') {
                handler(e);
            }
        };
    }

    function waitForElements(selector, timeout = 5000) {
        return new Promise((resolve) => {
            if (document.querySelector(selector)) {
                resolve(true);
                return;
            }
            
            const observer = new MutationObserver((mutations, obs) => {
                if (document.querySelector(selector)) {
                    obs.disconnect();
                    resolve(true);
                }
            });
            
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
            
            setTimeout(() => {
                observer.disconnect();
                resolve(false);
            }, timeout);
        });
    }

    async function initializeApp() {
        if (window.filmyBazaarInitialized === true) {
            console.log('FilmyBazaar already initialized, skipping...');
            return;
        }
        
        console.log('Starting initialization...');
        
        await waitForCloudflareToComplete();
        
        const elementsToWait = [
            '#heroBanner',
            '#trendingSlider',
            '#movieGrid',
            '#tvGrid',
            '.search-container',
            '#movieModal'
        ];
        
        for (const selector of elementsToWait) {
            await waitForElements(selector, 3000);
        }
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        window.filmyBazaarInitialized = true;
        console.log('Initializing FilmyBazaar...');

        const loadingScreen = document.getElementById('loadingScreen');
        
        newContentManager.init();
        loadServerFailCounts();
        detectConnectionSpeed();
        
        if (loadingScreen) {
            loadingScreen.style.transition = 'opacity 0.5s ease';
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.classList.add('hide');
                loadingScreen.style.display = 'none';
            }, 500);
        }
        
        try { setupEventListeners(); } catch(e) { console.error('Error in setupEventListeners:', e); }
        try { setupInfiniteScroll(); } catch(e) { console.error('Error in setupInfiniteScroll:', e); }
        try { loadWishlist(); } catch(e) { console.error('Error in loadWishlist:', e); }
        try { loadContinueWatching(); } catch(e) { console.error('Error in loadContinueWatching:', e); }
        try { setupNavigation(); } catch(e) { console.error('Error in setupNavigation:', e); }
        try { setupVideoPlayerControls(); } catch(e) { console.error('Error in setupVideoPlayerControls:', e); }
        try { setupSearchAutocomplete(); } catch(e) { console.error('Error in setupSearchAutocomplete:', e); }
        try { setupMediaTypeToggle(); } catch(e) { console.error('Error in setupMediaTypeToggle:', e); }
        try { setupMobileSearch(); } catch(e) { console.error('Error in setupMobileSearch:', e); }
        try { setupMobileTouchPrevention(); } catch(e) { console.error('Error in setupMobileTouchPrevention:', e); }
        try { setupAutoUpdate(); } catch(e) { console.error('Error in setupAutoUpdate:', e); }
        try { setupCacheCleanup(); } catch(e) { console.error('Error in setupCacheCleanup:', e); }
        try { createServerSelectionModal(); } catch(e) { console.error('Error in createServerSelectionModal:', e); }
        try { startBufferMonitoring(); } catch(e) { console.error('Error in startBufferMonitoring:', e); }
        
        try { initializeCasting(); } catch(e) { console.error('Error in initializeCasting:', e); }
        try { initializeVoiceSearch(); } catch(e) { console.error('Error in initializeVoiceSearch:', e); }
        
        try { loadTrendingMovies(); } catch(e) { console.error('Error in loadTrendingMovies:', e); }
        try { loadTrendingTVShows(); } catch(e) { console.error('Error in loadTrendingTVShows:', e); }
        
        setTimeout(() => {
            try { loadAIRecommendations(); } catch(e) { console.error('Error in loadAIRecommendations:', e); }
            try { loadPopularWebSeries(); } catch(e) { console.error('Error in loadPopularWebSeries:', e); }
            try { loadAllMovies(); } catch(e) { console.error('Error in loadAllMovies:', e); }
            try { loadAllTVShows(); } catch(e) { console.error('Error in loadAllTVShows:', e); }
        }, 500);
        
        try { startHeroRotation(); } catch(e) { console.error('Error in startHeroRotation:', e); }
        
        appInitialized = true;
        console.log('FilmyBazaar initialization complete!');
        
        setTimeout(() => {
            showNotification('Welcome to FilmyBazaar! 🎬', 'success');
        }, 1000);
    }

    function startBufferMonitoring() {
        setInterval(() => {
            if (isVideoPlayerActive && bufferingCount > 5) {
                showNotification('Experiencing buffering? Try switching servers manually', 'warning');
                bufferingCount = 0;
            }
        }, 15000);
    }

    function detectBuffering() {
        const now = Date.now();
        if (now - lastBufferingTime < 3000) {
            bufferingCount++;
        } else {
            bufferingCount = 1;
        }
        lastBufferingTime = now;
        
        if (bufferingCount > 8 && window.lastVideoParams) {
            const { server } = window.lastVideoParams;
            incrementServerFail(server);
            
            if (bufferingCount > 10) {
                showNotification('Buffering detected! Consider switching servers manually.', 'warning');
            }
        }
    }

    function startHeroRotation() {
        loadRandomHeroContent();
        
        if (heroRotationInterval) {
            clearInterval(heroRotationInterval);
        }
        heroRotationInterval = setInterval(() => {
            loadRandomHeroContent();
        }, APP_CONFIG.HERO_ROTATION_INTERVAL);
    }

    async function loadRandomHeroContent() {
        try {
            const isMovie = Math.random() > 0.5;
            let endpoint, type;
            
            if (isMovie) {
                endpoint = 'movie';
                type = 'movie';
            } else {
                endpoint = 'tv';
                type = 'tv';
            }
            
            const response = await fetch(
                `${APP_CONFIG.TMDB_BASE_URL}/${endpoint}/popular?api_key=${APP_CONFIG.TMDB_API_KEY}&language=en-US&page=1`
            );
            const data = await response.json();
            
            if (data.results && data.results.length > 0) {
                const randomIndex = Math.floor(Math.random() * Math.min(10, data.results.length));
                const featured = data.results[randomIndex];
                
                const detailsResponse = await fetch(
                    `${APP_CONFIG.TMDB_BASE_URL}/${endpoint}/${featured.id}?api_key=${APP_CONFIG.TMDB_API_KEY}&append_to_response=videos`
                );
                const details = await detailsResponse.json();
                
                updateHeroBannerWithFade(details, type);
            }
        } catch (error) {
            console.error('Error loading random hero content:', error);
        }
    }

    function updateHeroBannerWithFade(item, type) {
        const heroBanner = document.getElementById('heroBanner');
        const heroTitle = document.getElementById('heroTitle');
        const heroDesc = document.getElementById('heroDesc');
        const heroButtons = document.querySelector('.hero-buttons');
        
        if (!heroBanner || !heroTitle || !heroDesc) return;
        
        heroBanner.classList.add('fade-out');
        heroTitle.classList.add('fade-out');
        heroDesc.classList.add('fade-out');
        if (heroButtons) heroButtons.classList.add('fade-out');
        
        setTimeout(() => {
            const title = item.title || item.name;
            const backdrop = item.backdrop_path || item.poster_path;
            const posterUrl = backdrop 
                ? `${APP_CONFIG.TMDB_IMAGE_BASE}${APP_CONFIG.POSTER_SIZES.original}${backdrop}`
                : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1920\' height=\'1080\' viewBox=\'0 0 1920 1080\'%3E%3Crect width=\'1920\' height=\'1080\' fill=\'%23192a56\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23ffffff\' font-family=\'Arial\' font-size=\'48\'%3EFeatured%3C/text%3E%3C/svg%3E';
            
            heroBanner.style.backgroundImage = `url(${posterUrl})`;
            heroTitle.textContent = title;
            heroDesc.textContent = item.overview ? item.overview.substring(0, 200) + '...' : 'No description available';
            
            heroBanner.dataset.contentId = item.id;
            heroBanner.dataset.contentType = type;
            heroBanner.dataset.contentData = JSON.stringify(item);
            
            if (item.videos && item.videos.results) {
                const trailer = item.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
                if (trailer) {
                    heroBanner.dataset.trailerKey = trailer.key;
                }
            }
            
            heroBanner.classList.remove('fade-out');
            heroTitle.classList.remove('fade-out');
            heroDesc.classList.remove('fade-out');
            if (heroButtons) heroButtons.classList.remove('fade-out');
        }, 300);
    }

    function detectConnectionSpeed() {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (connection) {
            const downlink = connection.downlink || 10;
            if (downlink < 1.5) connectionSpeed = 'slow';
            else if (downlink < 4) connectionSpeed = 'medium';
            else connectionSpeed = 'fast';
            console.log(`Connection speed detected: ${connectionSpeed} (${downlink} Mbps)`);
            
            if (connectionSpeed === 'slow') {
                APP_CONFIG.BUFFER_OPTIMIZATION.CONNECTION_TIMEOUT = 25000;
            } else if (connectionSpeed === 'medium') {
                APP_CONFIG.BUFFER_OPTIMIZATION.CONNECTION_TIMEOUT = 20000;
            } else {
                APP_CONFIG.BUFFER_OPTIMIZATION.CONNECTION_TIMEOUT = 15000;
            }
        } else {
            connectionSpeed = 'medium';
            APP_CONFIG.BUFFER_OPTIMIZATION.CONNECTION_TIMEOUT = 20000;
        }
    }

    function setupCacheCleanup() {
        setInterval(() => {
            memoryCache.clear();
            try {
                const cached = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CACHE);
                if (cached) {
                    const data = JSON.parse(cached);
                    const now = Date.now();
                    let changed = false;
                    Object.keys(data).forEach(key => {
                        if (now - data[key].timestamp > APP_CONFIG.CACHE_DURATION * 2) {
                            delete data[key];
                            changed = true;
                        }
                    });
                    if (changed) {
                        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CACHE, JSON.stringify(data));
                    }
                }
            } catch (e) {}
        }, APP_CONFIG.BUFFER_OPTIMIZATION.CLEANUP_INTERVAL);
    }

    function setupAutoUpdate() {
        setInterval(checkForNewContent, 60 * 60 * 1000);
    }

    async function checkForNewContent() {
        try {
            const [moviesResponse, tvResponse] = await Promise.all([
                fetch(`${APP_CONFIG.TMDB_BASE_URL}/movie/now_playing?api_key=${APP_CONFIG.TMDB_API_KEY}&language=en-US&page=1`),
                fetch(`${APP_CONFIG.TMDB_BASE_URL}/tv/on_the_air?api_key=${APP_CONFIG.TMDB_API_KEY}&language=en-US&page=1`)
            ]);
            
            const [moviesData, tvData] = await Promise.all([
                moviesResponse.json(),
                tvResponse.json()
            ]);
            
            if (moviesData.results) {
                moviesData.results.forEach(movie => {
                    newContentManager.add(movie.id, 'movie', movie.release_date);
                });
            }
            
            if (tvData.results) {
                tvData.results.forEach(tv => {
                    newContentManager.add(tv.id, 'tv', tv.first_air_date);
                });
            }
            
            if (appInitialized) {
                refreshContentDisplays();
            }
            
            showNotification('New content added!', 'success');
        } catch (error) {
            console.error('Error checking new content:', error);
        }
    }

    function refreshContentDisplays() {
        if (document.getElementById('trendingSlider')?.children.length === 0) {
            loadTrendingMovies();
        }
        if (document.getElementById('trendingTVSlider')?.children.length === 0) {
            loadTrendingTVShows();
        }
        if (document.getElementById('webSeriesSlider')?.children.length === 0) {
            loadPopularWebSeries();
        }
        if (document.getElementById('aiRecommendationsSlider')?.children.length === 0) {
            loadAIRecommendations();
        }
    }

    async function checkBackendConnection() {
        const cacheKey = 'backend_connection';
        const cached = cache.get(cacheKey);
        if (cached !== null) {
            backendAvailable = cached;
            return;
        }
        
        try {
            const possiblePorts = [5500, 5501, 5502, 5503, 3000, 3001, 3002, 3003, 3004, 3005];
            const currentPort = window.location.port || '80';
            
            try {
                const url = `${window.location.protocol}//${window.location.hostname}:${currentPort}/health`;
                const response = await fetch(url, { 
                    method: 'GET',
                    headers: { 'Accept': 'application/json' },
                    signal: AbortSignal.timeout(1000)
                });
                if (response.ok) {
                    APP_CONFIG.BACKEND_URL = `${window.location.protocol}//${window.location.hostname}:${currentPort}`;
                    backendAvailable = true;
                    cache.set(cacheKey, true);
                    return;
                }
            } catch (e) {}

            for (const port of possiblePorts) {
                if (port.toString() === currentPort) continue;
                try {
                    const url = `${window.location.protocol}//${window.location.hostname}:${port}/health`;
                    const response = await fetch(url, { 
                        method: 'GET',
                        headers: { 'Accept': 'application/json' },
                        signal: AbortSignal.timeout(1000)
                    });
                    if (response.ok) {
                        APP_CONFIG.BACKEND_URL = `${window.location.protocol}//${window.location.hostname}:${port}`;
                        backendAvailable = true;
                        cache.set(cacheKey, true);
                        return;
                    }
                } catch (e) {}
            }
            
            backendAvailable = false;
            cache.set(cacheKey, false);
        } catch (error) {
            backendAvailable = false;
            cache.set(cacheKey, false);
        }
    }

    async function loadTrendingMovies() {
        const cacheKey = 'trending_movies';
        let data = cache.get(cacheKey);
        
        if (data) {
            displayMoviesInSlider(data, 'trendingSlider', 'movie');
            return;
        }
        
        try {
            const response = await fetch(
                `${APP_CONFIG.TMDB_BASE_URL}/trending/movie/week?api_key=${APP_CONFIG.TMDB_API_KEY}`
            );
            const result = await response.json();
            cache.set(cacheKey, result.results);
            displayMoviesInSlider(result.results, 'trendingSlider', 'movie');
        } catch (error) {
            console.error('Error loading trending movies:', error);
            const slider = document.getElementById('trendingSlider');
            if (slider) slider.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Unable to load</p>';
        }
    }

    async function loadTrendingTVShows() {
        const cacheKey = 'trending_tv';
        let data = cache.get(cacheKey);
        
        if (data) {
            displayMoviesInSlider(data, 'trendingTVSlider', 'tv');
            return;
        }
        
        try {
            const response = await fetch(
                `${APP_CONFIG.TMDB_BASE_URL}/trending/tv/week?api_key=${APP_CONFIG.TMDB_API_KEY}`
            );
            const result = await response.json();
            cache.set(cacheKey, result.results);
            displayMoviesInSlider(result.results, 'trendingTVSlider', 'tv');
        } catch (error) {
            console.error('Error loading trending TV shows:', error);
            const slider = document.getElementById('trendingTVSlider');
            if (slider) slider.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Unable to load</p>';
        }
    }

    async function loadPopularWebSeries() {
        const cacheKey = 'web_series';
        let data = cache.get(cacheKey);
        
        if (data) {
            displayMoviesInSlider(data, 'webSeriesSlider', 'tv');
            return;
        }
        
        try {
            const response = await fetch(
                `${APP_CONFIG.TMDB_BASE_URL}/discover/tv?api_key=${APP_CONFIG.TMDB_API_KEY}&with_original_language=en&sort_by=popularity.desc&with_genres=18,10765`
            );
            const result = await response.json();
            cache.set(cacheKey, result.results);
            displayMoviesInSlider(result.results, 'webSeriesSlider', 'tv');
        } catch (error) {
            console.error('Error loading web series:', error);
            const slider = document.getElementById('webSeriesSlider');
            if (slider) slider.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Unable to load</p>';
        }
    }

    async function loadAIRecommendations() {
        const cacheKey = 'recommendations';
        let data = cache.get(cacheKey);
        
        if (data) {
            displayMoviesInSlider(data, 'aiRecommendationsSlider', 'movie');
            return;
        }
        
        try {
            const history = getWatchHistory();
            let recommendations = [];
            
            if (history.length > 0) {
                let validId = null;
                for (const item of history) {
                    if (item.id && !isNaN(parseInt(item.id)) && item.type === 'movie') {
                        validId = item.id;
                        break;
                    }
                }
                
                if (validId) {
                    try {
                        const response = await fetch(
                            `${APP_CONFIG.TMDB_BASE_URL}/movie/${validId}/similar?api_key=${APP_CONFIG.TMDB_API_KEY}`
                        );
                        const data = await response.json();
                        recommendations = data.results ? data.results.slice(0, 10) : [];
                    } catch (e) {
                        console.log('No similar movies found, using top rated instead');
                    }
                }
            }
            
            if (recommendations.length === 0) {
                const response = await fetch(
                    `${APP_CONFIG.TMDB_BASE_URL}/movie/top_rated?api_key=${APP_CONFIG.TMDB_API_KEY}&language=en-US&page=1`
                );
                const data = await response.json();
                recommendations = data.results ? data.results.slice(0, 10) : [];
            }
            
            if (recommendations.length > 0) {
                cache.set(cacheKey, recommendations);
                displayMoviesInSlider(recommendations, 'aiRecommendationsSlider', 'movie');
            } else {
                const slider = document.getElementById('aiRecommendationsSlider');
                if (slider) slider.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No recommendations available</p>';
            }
        } catch (error) {
            console.error('Error loading AI recommendations:', error);
            const slider = document.getElementById('aiRecommendationsSlider');
            if (slider) slider.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Unable to load recommendations</p>';
        }
    }

    async function loadAllMovies(reset = false) {
        if (isLoading || !hasMore) return;
        
        isLoading = true;
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) spinner.style.display = 'block';
        
        try {
            let url;
            if (currentGenre === 'all') {
                url = `${APP_CONFIG.TMDB_BASE_URL}/discover/movie?api_key=${APP_CONFIG.TMDB_API_KEY}&language=en-US&sort_by=popularity.desc&page=${currentPage}`;
            } else {
                const genreMap = {
                    'action': 28, 'comedy': 35, 'drama': 18, 'sci-fi': 878, 'horror': 27,
                    'romance': 10749, 'thriller': 53, 'documentary': 99, 'animation': 16,
                    'adventure': 12, 'fantasy': 14, 'mystery': 9648, 'crime': 80,
                    'family': 10751, 'war': 10752, 'history': 36, 'music': 10402, 'western': 37
                };
                const genreId = genreMap[currentGenre];
                url = `${APP_CONFIG.TMDB_BASE_URL}/discover/movie?api_key=${APP_CONFIG.TMDB_API_KEY}&with_genres=${genreId}&page=${currentPage}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (reset) {
                allMovies = data.results;
                const movieGrid = document.getElementById('movieGrid');
                if (movieGrid) movieGrid.innerHTML = '';
            } else {
                allMovies = [...allMovies, ...data.results];
            }
            
            displayMoviesInGrid(data.results, 'movieGrid', 'movie');
            
            currentPage++;
            hasMore = data.page < data.total_pages;
            const movieCount = document.getElementById('movieCount');
            if (movieCount) movieCount.textContent = `(${allMovies.length} movies)`;
        } catch (error) {
            console.error('Error loading movies:', error);
            hasMore = false;
            const movieGrid = document.getElementById('movieGrid');
            if (movieGrid) movieGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">Unable to load movies</p>';
        } finally {
            isLoading = false;
            if (spinner) spinner.style.display = 'none';
        }
    }

    async function loadAllTVShows(reset = false) {
        if (isLoading || !hasMore) return;
        
        isLoading = true;
        const spinner = document.getElementById('tvLoadingSpinner');
        if (spinner) spinner.style.display = 'block';
        
        try {
            let url;
            if (currentGenre === 'all') {
                url = `${APP_CONFIG.TMDB_BASE_URL}/discover/tv?api_key=${APP_CONFIG.TMDB_API_KEY}&language=en-US&sort_by=popularity.desc&page=${currentTvPage}`;
            } else {
                const genreMap = {
                    'action': 10759, 'comedy': 35, 'drama': 18, 'sci-fi': 10765, 'horror': 9648,
                    'romance': 10749, 'thriller': 80, 'documentary': 99, 'animation': 16,
                    'adventure': 10759, 'fantasy': 10765, 'mystery': 9648, 'crime': 80,
                    'family': 10751, 'war': 10768, 'history': 36, 'music': 10402, 'western': 37
                };
                const genreId = genreMap[currentGenre];
                url = `${APP_CONFIG.TMDB_BASE_URL}/discover/tv?api_key=${APP_CONFIG.TMDB_API_KEY}&with_genres=${genreId}&page=${currentTvPage}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (reset) {
                allTVShows = data.results;
                const tvGrid = document.getElementById('tvGrid');
                if (tvGrid) tvGrid.innerHTML = '';
            } else {
                allTVShows = [...allTVShows, ...data.results];
            }
            
            displayMoviesInGrid(data.results, 'tvGrid', 'tv');
            
            currentTvPage++;
            hasMore = data.page < data.total_pages;
        } catch (error) {
            console.error('Error loading TV shows:', error);
            hasMore = false;
            const tvGrid = document.getElementById('tvGrid');
            if (tvGrid) tvGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">Unable to load TV shows</p>';
        } finally {
            isLoading = false;
            if (spinner) spinner.style.display = 'none';
        }
    }

    function displayMoviesInSlider(items, containerId, type = 'movie') {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!items || items.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No content available</p>';
            return;
        }
        
        container.innerHTML = '';
        
        items.slice(0, 20).forEach(item => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            card.dataset.contentId = item.id;
            card.dataset.contentType = type;
            card.dataset.releaseDate = item.release_date || item.first_air_date || '';
            
            const isNew = newContentManager.check(item.id, type);
            
            card.innerHTML = createContentCard(item, type, isNew);
            container.appendChild(card);
            
            let touchMoved = false;
            let touchStartTime = 0;
            
            card.addEventListener('touchstart', (e) => {
                touchMoved = false;
                touchStartTime = Date.now();
                touchStartY = e.touches[0].clientY;
                touchStartX = e.touches[0].clientX;
            }, { passive: true });

            card.addEventListener('touchmove', (e) => {
                if (!touchStartY) return;
                const touchY = e.touches[0].clientY;
                const touchX = e.touches[0].clientX;
                const deltaY = Math.abs(touchY - touchStartY);
                const deltaX = Math.abs(touchX - touchStartX);
                if (deltaY > 10 || deltaX > 10) touchMoved = true;
            }, { passive: true });

            card.addEventListener('touchend', (e) => {
                const touchDuration = Date.now() - touchStartTime;
                
                if (!touchMoved && touchDuration < 300 && !isScrolling) {
                    const contentId = card.dataset.contentId;
                    const contentType = card.dataset.contentType;
                    showContentDetails(contentId, contentType);
                }
                
                setTimeout(() => {
                    touchMoved = false;
                }, 100);
            }, { passive: true });

            card.addEventListener('click', (e) => {
                if (isScrolling) {
                    return;
                }
                const contentId = card.dataset.contentId;
                const contentType = card.dataset.contentType;
                showContentDetails(contentId, contentType);
            });
        });
    }

    function displayMoviesInGrid(items, gridId, type = 'movie') {
        const grid = document.getElementById(gridId);
        if (!grid || !items || items.length === 0) return;
        
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            card.dataset.contentId = item.id;
            card.dataset.contentType = type;
            card.dataset.releaseDate = item.release_date || item.first_air_date || '';
            
            const isNew = newContentManager.check(item.id, type);
            
            card.innerHTML = createContentCard(item, type, isNew);
            grid.appendChild(card);
            
            let touchMoved = false;
            let touchStartTime = 0;
            
            card.addEventListener('touchstart', (e) => {
                touchMoved = false;
                touchStartTime = Date.now();
                touchStartY = e.touches[0].clientY;
                touchStartX = e.touches[0].clientX;
            }, { passive: true });

            card.addEventListener('touchmove', (e) => {
                if (!touchStartY) return;
                const touchY = e.touches[0].clientY;
                const touchX = e.touches[0].clientX;
                const deltaY = Math.abs(touchY - touchStartY);
                const deltaX = Math.abs(touchX - touchStartX);
                if (deltaY > 10 || deltaX > 10) touchMoved = true;
            }, { passive: true });

            card.addEventListener('touchend', (e) => {
                const touchDuration = Date.now() - touchStartTime;
                
                if (!touchMoved && touchDuration < 300 && !isScrolling) {
                    showContentDetails(item.id, type);
                }
                
                setTimeout(() => {
                    touchMoved = false;
                }, 100);
            }, { passive: true });

            card.addEventListener('click', (e) => {
                if (isScrolling) {
                    return;
                }
                showContentDetails(item.id, type);
            });
        });
    }

    function createContentCard(item, type = 'movie', isNew = false) {
        const title = item.title || item.name || 'Unknown';
        const posterPath = item.poster_path 
            ? `${APP_CONFIG.TMDB_IMAGE_BASE}${APP_CONFIG.POSTER_SIZES.medium}${item.poster_path}`
            : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'450\' viewBox=\'0 0 300 450\'%3E%3Crect width=\'300\' height=\'450\' fill=\'%23192a56\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23ffffff\' font-family=\'Arial\' font-size=\'16\'%3ENo Poster%3C/text%3E%3C/svg%3E';
        
        const year = item.release_date ? item.release_date.split('-')[0] : (item.first_air_date ? item.first_air_date.split('-')[0] : 'N/A');
        const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
        const typeIcon = type === 'movie' ? '🎬' : '📺';
        const newBadge = isNew ? '<span class="new-badge">NEW</span>' : '';
        
        return `
            <img class="movie-poster" src="${posterPath}" alt="${title}" loading="lazy" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'450\' viewBox=\'0 0 300 450\'%3E%3Crect width=\'300\' height=\'450\' fill=\'%23192a56\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23ffffff\' font-family=\'Arial\' font-size=\'16\'%3ENo Poster%3C/text%3E%3C/svg%3E'">
            ${newBadge}
            <div class="movie-info">
                <div class="movie-title">${title}</div>
                <div class="movie-year">${year} ${typeIcon}</div>
            </div>
            <div class="movie-rating">
                <i class="fas fa-star" style="color: var(--accent);"></i> ${rating}
            </div>
        `;
    }

    function createServerSelectionModal() {
        if (document.getElementById('serverSelectionModal')) return;
        
        const modal = document.createElement('div');
        modal.id = 'serverSelectionModal';
        modal.className = 'modal';
        
        modal.innerHTML = `
            <div class="modal-overlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(5px); z-index: 1999;"></div>
            <div class="modal-container" style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 90%;
                max-width: 480px;
                max-height: 85vh;
                background: linear-gradient(135deg, #1e272e, #2f3640);
                border: 2px solid #ff6b6b;
                border-radius: 20px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.5);
                z-index: 2000;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            ">
                <div style="
                    padding: 20px;
                    text-align: center;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                    background: rgba(0,0,0,0.2);
                    flex-shrink: 0;
                ">
                    <h2 style="color: white; margin: 0; font-size: 24px;">🎬 Select Server</h2>
                    <p style="color: #bdc3c7; margin-top: 8px; font-size: 14px;">Choose your preferred streaming source</p>
                </div>
                
                <div id="serverSelectionContent" style="
                    padding: 20px;
                    overflow-y: auto;
                    flex: 1;
                ">
                </div>
                
                <div style="
                    padding: 20px;
                    text-align: center;
                    border-top: 1px solid rgba(255,255,255,0.1);
                    background: rgba(0,0,0,0.2);
                    flex-shrink: 0;
                ">
                    <button id="closeServerModal" style="
                        padding: 12px 30px;
                        background: transparent;
                        color: white;
                        border: 2px solid #ff6b6b;
                        border-radius: 10px;
                        cursor: pointer;
                        font-size: 16px;
                        font-weight: 600;
                        transition: all 0.3s ease;
                        min-width: 120px;
                    ">Cancel</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        document.getElementById('closeServerModal').addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        modal.querySelector('.modal-overlay').addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    function showServerSelectionModal(contentData) {
        const modal = document.getElementById('serverSelectionModal');
        if (!modal) return;
        
        currentContentData = contentData;
        const contentDiv = document.getElementById('serverSelectionContent');
        
        const title = contentData.title || contentData.name || 'Content';
        const type = contentData.type || 'movie';
        const typeIcon = type === 'movie' ? '🎬' : '📺';
        const posterUrl = contentData.poster_path 
            ? `${APP_CONFIG.TMDB_IMAGE_BASE}w185${contentData.poster_path}`
            : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'185\' height=\'278\' viewBox=\'0 0 185 278\'%3E%3Crect width=\'185\' height=\'278\' fill=\'%23192a56\'/%3E%3C/svg%3E';
        
        const lastServer = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.LAST_SERVER) || 'vidlux';
        
        const sortedServers = Object.entries(STREAMING_SERVERS)
            .sort((a, b) => {
                const failA = serverFailCount[a[0]] || 0;
                const failB = serverFailCount[b[0]] || 0;
                const successA = loadSuccessCount[a[0]] || 0;
                const successB = loadSuccessCount[b[0]] || 0;
                
                if (successA !== successB) return successB - successA;
                if (failA !== failB) return failA - failB;
                return a[1].priority - b[1].priority;
            });
        
        let serversHtml = '';
        sortedServers.forEach(([key, server]) => {
            const failCount = serverFailCount[key] || 0;
            const successCount = loadSuccessCount[key] || 0;
            const isLastUsed = lastServer === key;
            const reliability = successCount > 0 ? Math.min(100, Math.round((successCount / (successCount + failCount + 1)) * 100)) : 50;
            
            serversHtml += `
                <div class="server-option" data-server="${key}" style="
                    background: ${isLastUsed ? `linear-gradient(135deg, ${server.color}20, ${server.color}10)` : 'rgba(255,255,255,0.05)'};
                    border: 2px solid ${isLastUsed ? server.color : 'rgba(255,255,255,0.1)'};
                    border-radius: 12px;
                    padding: 15px;
                    margin-bottom: 12px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                ">
                    <div style="
                        width: 45px;
                        height: 45px;
                        background: linear-gradient(135deg, ${server.color}, ${server.color}dd);
                        border-radius: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 22px;
                        box-shadow: 0 5px 15px ${server.color}40;
                        flex-shrink: 0;
                    ">${server.icon}</div>
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <span style="color: white; font-weight: 600; font-size: 16px;">${server.name}</span>
                            ${failCount > 2 ? '<span style="color: #ffa502; font-size: 12px;">(may be slow)</span>' : ''}
                            ${isLastUsed ? '<span style="background: ' + server.color + '; color: white; padding: 3px 8px; border-radius: 20px; font-size: 11px;">LAST</span>' : ''}
                            ${successCount > 5 ? '<span style="background: #00ff88; color: black; padding: 3px 8px; border-radius: 20px; font-size: 11px;">RELIABLE</span>' : ''}
                        </div>
                        <p style="color: #bdc3c7; margin: 5px 0 0 0; font-size: 13px;">${server.description}</p>
                        <div style="margin-top: 5px; display: flex; align-items: center; gap: 5px;">
                            <span style="color: #7f8c8d; font-size: 11px;">Reliability: ${reliability}%</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        const movieInfoHtml = `
            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px; background: rgba(0,0,0,0.3); padding: 12px; border-radius: 10px;">
                <img src="${posterUrl}" alt="${title}" style="width: 50px; height: 70px; border-radius: 8px; object-fit: cover; border: 2px solid #ff6b6b; flex-shrink: 0;">
                <div style="min-width: 0;">
                    <h3 style="color: white; margin: 0; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${title}</h3>
                    <p style="color: #bdc3c7; margin: 5px 0 0 0; font-size: 13px;">${typeIcon} ${type === 'movie' ? 'Movie' : 'TV Series'}</p>
                    <p style="color: #bdc3c7; margin: 3px 0 0 0; font-size: 11px;">⚡ ${connectionSpeed} connection</p>
                </div>
            </div>
        `;
        
        contentDiv.innerHTML = movieInfoHtml + serversHtml + `
            <p style="color: #7f8c8d; text-align: center; margin-top: 15px; font-size: 11px;">
                <i class="fas fa-info-circle"></i> Click to start streaming. Your choice will be saved.
            </p>
        `;
        
        const style = document.createElement('style');
        let hoverStyles = '';
        Object.keys(STREAMING_SERVERS).forEach(key => {
            hoverStyles += `
                .server-option[data-server="${key}"]:hover {
                    border-color: ${STREAMING_SERVERS[key].color} !important;
                    background: linear-gradient(135deg, ${STREAMING_SERVERS[key].color}30, ${STREAMING_SERVERS[key].color}20) !important;
                    transform: translateY(-2px);
                    box-shadow: 0 10px 20px rgba(0,0,0,0.3);
                }
            `;
        });
        style.textContent = hoverStyles;
        document.head.appendChild(style);
        
        document.querySelectorAll('.server-option').forEach(option => {
            option.addEventListener('click', () => {
                const server = option.dataset.server;
                if (!STREAMING_SERVERS[server].active) {
                    showNotification('This server is temporarily unavailable', 'warning');
                    return;
                }
                localStorage.setItem(APP_CONFIG.STORAGE_KEYS.LAST_SERVER, server);
                modal.style.display = 'none';
                
                if (currentContentData) {
                    if (currentContentData.type === 'movie') {
                        playContentWithServer(currentContentData.contentId, 'movie', server);
                    } else {
                        const season = currentContentData.season || 1;
                        const episode = currentContentData.episode || 1;
                        playContentWithServer(currentContentData.contentId, 'tv', server, season, episode);
                    }
                }
            });
        });
        
        modal.style.display = 'block';
    }

    function getMovieSourceWithServer(movieId, server = 'vidlux') {
        const baseUrl = STREAMING_SERVERS[server].url;
        return `${baseUrl}movie/${movieId}`;
    }

    function getTVSourceWithServer(tvId, season, episode, server = 'vidlux') {
        const baseUrl = STREAMING_SERVERS[server].url;
        return `${baseUrl}tv/${tvId}/${season}/${episode}`;
    }

    function startConnectionMonitoring(iframe, server, contentId, type, season, episode) {
        if (connectionMonitorInterval) clearInterval(connectionMonitorInterval);
        if (bufferingCheckInterval) clearInterval(bufferingCheckInterval);
        
        currentVideoServer = server;
        currentVideoContentId = contentId;
        currentVideoType = type;
        currentVideoSeason = season;
        currentVideoEpisode = episode;
        
        let noResponseCount = 0;
        
        connectionMonitorInterval = setInterval(() => {
            if (!iframe || !iframe.contentWindow) {
                console.log('Iframe lost');
                noResponseCount++;
                if (noResponseCount > 10) {
                    showNotification('Video connection lost. Please refresh the page or switch servers.', 'warning');
                }
                return;
            }
            
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                if (!iframeDoc) {
                    noResponseCount++;
                    if (noResponseCount > 5) {
                        showNotification('Server not responding. Consider switching to another server.', 'warning');
                        noResponseCount = 0;
                    }
                } else {
                    noResponseCount = 0;
                }
            } catch (e) {
                // Cross-origin errors are normal
            }
        }, 10000);
        
        bufferingCheckInterval = setInterval(() => {
            if (!iframe || !iframe.contentWindow) return;
        }, 5000);
    }

    async function playContentWithServer(contentId, type = 'movie', server = 'vidlux', season = 1, episode = 1) {
        try {
            const videoContainer = document.getElementById('videoContainer');
            if (!videoContainer) return;
            
            if (connectionMonitorInterval) clearInterval(connectionMonitorInterval);
            if (bufferingCheckInterval) clearInterval(bufferingCheckInterval);
            
            reconnectAttempts = 0;
            isReconnecting = false;
            
            isVideoPlayerActive = true;
            
            const now = Date.now();
            if (now - lastServerSwitch < 3000) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            lastServerSwitch = now;
            
            if (currentVideoIframe) {
                currentVideoIframe.onload = null;
                currentVideoIframe.onerror = null;
                currentVideoIframe.src = 'about:blank';
                if (currentVideoIframe.parentNode) {
                    currentVideoIframe.parentNode.removeChild(currentVideoIframe);
                }
                currentVideoIframe = null;
            }
            
            videoContainer.innerHTML = '';
            
            if (currentAudio) {
                currentAudio.pause();
                currentAudio = null;
            }
            
            if (welcomeMessageTimeout) {
                clearTimeout(welcomeMessageTimeout);
            }
            
            showNotification(`Loading from ${STREAMING_SERVERS[server].name}...`, 'info');
            
            const isMobile = window.innerWidth <= 768;
            
            const playerContainer = document.createElement('div');
            playerContainer.className = 'custom-video-player';
            playerContainer.style.cssText = `
                position: relative;
                width: 100%;
                background: black;
                height: ${isMobile ? '50vh' : '80vh'};
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            
            playerContainer.innerHTML = `
                <div style="text-align: center;">
                    <div class="loading-spinner" style="
                        width: 50px;
                        height: 50px;
                        border: 5px solid var(--surface);
                        border-top-color: ${STREAMING_SERVERS[server].color};
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 20px;
                    "></div>
                    <p style="color: var(--text);">Connecting to ${STREAMING_SERVERS[server].name}...</p>
                    <p style="color: var(--text-secondary); font-size: 12px; margin-top: 10px;">⚡ ${connectionSpeed} connection • Please wait</p>
                    <div class="progress-bar" style="
                        width: 200px;
                        height: 4px;
                        background: var(--surface);
                        border-radius: 2px;
                        margin: 20px auto 0;
                        overflow: hidden;
                    ">
                        <div class="progress-fill" style="
                            width: 0%;
                            height: 100%;
                            background: ${STREAMING_SERVERS[server].color};
                            transition: width 0.3s ease;
                        "></div>
                    </div>
                </div>
            `;
            
            videoContainer.appendChild(playerContainer);
            
            const progressFill = playerContainer.querySelector('.progress-fill');
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += 2;
                if (progressFill) {
                    progressFill.style.width = Math.min(progress, 90) + '%';
                }
                if (progress >= 90) clearInterval(progressInterval);
            }, 200);
            
            if (!document.querySelector('#spinner-style')) {
                const style = document.createElement('style');
                style.id = 'spinner-style';
                style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
                document.head.appendChild(style);
            }
            
            let source;
            if (type === 'movie') {
                source = getMovieSourceWithServer(contentId, server);
            } else {
                source = getTVSourceWithServer(contentId, season, episode, server);
            }
            
            source += '?t=' + Date.now();
            
            if (connectionSpeed === 'slow') {
                source += '&preferred_quality=480p';
            } else if (connectionSpeed === 'medium') {
                source += '&preferred_quality=720p';
            }
            
            const iframe = document.createElement('iframe');
            iframe.id = 'videoIframe';
            iframe.src = source;
            iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
            iframe.style.cssText = `
                width: 100%;
                height: 100%;
                border: none;
                opacity: 0;
                transition: opacity 0.5s ease;
            `;
            iframe.loading = "eager";
            
            if (isMobile) {
                iframe.setAttribute('webkit-playsinline', 'true');
                iframe.setAttribute('playsinline', 'true');
            }
            
            let loadTimeout = setTimeout(() => {
                clearInterval(progressInterval);
                console.log('Loading taking longer than expected, showing iframe anyway');
                iframe.style.opacity = '1';
                
                const spinner = playerContainer.querySelector('.loading-spinner');
                if (spinner) spinner.style.display = 'none';
                const loadingText = playerContainer.querySelector('p');
                if (loadingText) loadingText.style.display = 'none';
                const progressBar = playerContainer.querySelector('.progress-bar');
                if (progressBar) progressBar.style.display = 'none';
                
                startConnectionMonitoring(iframe, server, contentId, type, season, episode);
                
            }, APP_CONFIG.BUFFER_OPTIMIZATION.CONNECTION_TIMEOUT);
            
            iframe.onload = () => {
                clearTimeout(loadTimeout);
                clearInterval(progressInterval);
                iframe.style.opacity = '1';
                
                const spinner = playerContainer.querySelector('.loading-spinner');
                if (spinner) spinner.remove();
                const loadingText = playerContainer.querySelector('p');
                if (loadingText) loadingText.style.display = 'none';
                const progressBar = playerContainer.querySelector('.progress-bar');
                if (progressBar) progressBar.style.display = 'none';
                
                resetServerFail(server);
                
                if (progress < 50) {
                    showNotification(`Connected to ${STREAMING_SERVERS[server].name}`, 'success');
                }
                
                startConnectionMonitoring(iframe, server, contentId, type, season, episode);
            };
            
            iframe.onerror = (e) => {
                console.log(`Iframe loading event for ${server}:`, e);
                
                if (!iframe.dataset.errorCount) {
                    iframe.dataset.errorCount = '1';
                    
                    setTimeout(() => {
                        if (iframe && iframe.src) {
                            iframe.src = source.split('?')[0] + '?t=' + Date.now() + '&retry=1';
                        }
                    }, 2000);
                    
                    return;
                } 
                else if (iframe.dataset.errorCount === '1') {
                    iframe.dataset.errorCount = '2';
                    
                    setTimeout(() => {
                        if (iframe && iframe.src) {
                            iframe.src = source.split('?')[0] + '?t=' + Date.now() + '&retry=2';
                        }
                    }, 3000);
                    
                    return;
                }
                else if (iframe.dataset.errorCount === '2') {
                    iframe.dataset.errorCount = '3';
                    
                    incrementServerFail(server);
                    
                    playerContainer.innerHTML = `
                        <div style="text-align: center; color: var(--text); padding: 20px;">
                            <i class="fas fa-exclamation-circle" style="font-size: 48px; margin-bottom: 20px; color: #ffa502;"></i>
                            <p>Unable to connect to selected server.</p>
                            <p style="font-size: 14px; margin: 10px 0;">Please try another server manually:</p>
                            <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px; flex-wrap: wrap;">
                                <button onclick="window.retryWithServer('vidlux')" style="
                                    padding: 10px 20px;
                                    background: #ff6b6b;
                                    color: white;
                                    border: none;
                                    border-radius: 5px;
                                    cursor: pointer;
                                    font-weight: bold;
                                ">VidLux</button>
                                <button onclick="window.retryWithServer('vsembed_ru')" style="
                                    padding: 10px 20px;
                                    background: #ff8e8e;
                                    color: white;
                                    border: none;
                                    border-radius: 5px;
                                    cursor: pointer;
                                    font-weight: bold;
                                ">vsembed.ru</button>
                                <button onclick="window.retryWithServer('vidrock')" style="
                                    padding: 10px 20px;
                                    background: #4caf50;
                                    color: white;
                                    border: none;
                                    border-radius: 5px;
                                    cursor: pointer;
                                    font-weight: bold;
                                ">VidRock</button>
                            </div>
                        </div>
                    `;
                    
                    showNotification('Failed to load video. Please select a different server.', 'error');
                    return;
                }
                
                clearTimeout(loadTimeout);
                clearInterval(progressInterval);
                
                playerContainer.innerHTML = `
                    <div style="text-align: center; color: var(--text); padding: 20px;">
                        <i class="fas fa-exclamation-circle" style="font-size: 48px; margin-bottom: 20px; color: #ffa502;"></i>
                        <p>Unable to connect to selected server.</p>
                        <p style="font-size: 14px; margin: 10px 0;">Try another server:</p>
                        <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px; flex-wrap: wrap;">
                            <button onclick="window.retryWithServer('vidlux')" style="
                                padding: 10px 20px;
                                background: #ff6b6b;
                                color: white;
                                border: none;
                                border-radius: 5px;
                                cursor: pointer;
                                font-weight: bold;
                            ">VidLux</button>
                            <button onclick="window.retryWithServer('vsembed_ru')" style="
                                padding: 10px 20px;
                                background: #ff8e8e;
                                color: white;
                                border: none;
                                border-radius: 5px;
                                cursor: pointer;
                                font-weight: bold;
                            ">vsembed.ru</button>
                            <button onclick="window.retryWithServer('vidrock')" style="
                                padding: 10px 20px;
                                background: #4caf50;
                                color: white;
                                border: none;
                                border-radius: 5px;
                                cursor: pointer;
                                font-weight: bold;
                            ">VidRock</button>
                        </div>
                    </div>
                `;
                
                showNotification('Failed to load video after multiple attempts', 'error');
            };
            
            playerContainer.innerHTML = '';
            playerContainer.appendChild(iframe);
            currentVideoIframe = iframe;
            
            window.lastVideoParams = { contentId, type, season, episode, server };
            
            const modal = document.getElementById('videoPlayerModal');
            if (modal) {
                modal.classList.add('show');
                if (isMobile) document.body.style.overflow = 'hidden';
                
                document.body.classList.add('video-playing');
            }
            
            addToWatchHistory(contentId, type);
            addToContinueWatching(contentId, type, 0, 0);
            
        } catch (error) {
            console.error('Error in playContentWithServer:', error);
            if (!error.message || !error.message.includes('timeout')) {
                showNotification('Error playing video. Please try again.', 'error');
            }
        }
    }

    window.retryWithServer = function(server) {
        if (window.lastVideoParams) {
            const { contentId, type, season, episode } = window.lastVideoParams;
            playContentWithServer(contentId, type, server, season, episode);
        }
    };

    function closeVideoPlayer() {
        const modal = document.getElementById('videoPlayerModal');
        if (modal) {
            modal.classList.remove('show');
        }
        
        if (connectionMonitorInterval) clearInterval(connectionMonitorInterval);
        if (bufferingCheckInterval) clearInterval(bufferingCheckInterval);
        
        if (currentVideoIframe) {
            currentVideoIframe.onload = null;
            currentVideoIframe.onerror = null;
            try { currentVideoIframe.src = 'about:blank'; } catch (e) {}
            if (currentVideoIframe.parentNode) {
                currentVideoIframe.parentNode.removeChild(currentVideoIframe);
            }
            currentVideoIframe = null;
        }
        
        const videoContainer = document.getElementById('videoContainer');
        if (videoContainer) videoContainer.innerHTML = '';
        
        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }
        
        if (welcomeMessageTimeout) clearTimeout(welcomeMessageTimeout);
        
        document.body.classList.remove('video-playing');
        document.body.style.overflow = '';
        
        isVideoPlayerActive = false;
        bufferingCount = 0;
        reconnectAttempts = 0;
        isReconnecting = false;
        
        if (lastViewedContent) {
            setTimeout(() => {
                showContentDetails(lastViewedContent.id, lastViewedContent.type);
            }, 100);
        }
    }

    async function showContentDetails(contentId, type = 'movie') {
        try {
            lastViewedContent = { id: contentId, type: type };
            
            const endpoint = type === 'movie' ? 'movie' : 'tv';
            const response = await fetch(
                `${APP_CONFIG.TMDB_BASE_URL}/${endpoint}/${contentId}?api_key=${APP_CONFIG.TMDB_API_KEY}&append_to_response=credits,videos,similar`
            );
            const content = await response.json();
            
            const modalBody = document.getElementById('modalBody');
            if (!modalBody) return;
            
            const posterUrl = content.poster_path 
                ? `${APP_CONFIG.TMDB_IMAGE_BASE}${APP_CONFIG.POSTER_SIZES.large}${content.poster_path}`
                : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'500\' height=\'750\' viewBox=\'0 0 500 750\'%3E%3Crect width=\'500\' height=\'750\' fill=\'%23192a56\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23ffffff\' font-family=\'Arial\' font-size=\'24\'%3ENo Poster%3C/text%3E%3C/svg%3E';
            
            const trailer = content.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
            const cast = content.credits?.cast?.slice(0, 8) || [];
            const title = content.title || content.name;
            const releaseDate = content.release_date || content.first_air_date;
            const year = releaseDate ? releaseDate.split('-')[0] : 'N/A';
            const runtime = content.runtime ? content.runtime + ' min' : (content.episode_run_time ? content.episode_run_time[0] + ' min/ep' : 'N/A');
            const voteAverage = content.vote_average ? content.vote_average.toFixed(1) : 'N/A';
            const typeIcon = type === 'movie' ? '🎬 Movie' : '📺 TV Series';
            const seasons = content.seasons || [];
            
            const isNew = newContentManager.check(contentId, type);
            const newBadge = isNew ? '<span class="new-badge-large">NEW</span>' : '';
            
            let episodeSelectorHTML = '';
            if (type === 'tv' && seasons.length > 0) {
                episodeSelectorHTML = `
                    <div style="margin: 20px 0; background: var(--surface); padding: 15px; border-radius: 10px;">
                        <h3 style="color: var(--text); margin-bottom: 15px;">Select Season & Episode</h3>
                        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                            <select id="seasonSelect" style="padding: 12px; background: var(--secondary); color: white; border: 2px solid var(--primary); border-radius: 5px; flex: 1; font-size: 16px; cursor: pointer;">
                                <option value="">-- Select Season --</option>
                                ${seasons.filter(s => s.season_number > 0).map(season => `
                                    <option value="${season.season_number}">
                                        ${season.name || `Season ${season.season_number}`} (${season.episode_count || 0} episodes)
                                    </option>
                                `).join('')}
                            </select>
                            
                            <select id="episodeSelect" style="padding: 12px; background: var(--secondary); color: white; border: 2px solid var(--primary); border-radius: 5px; flex: 1; font-size: 16px; cursor: pointer;" disabled>
                                <option value="">-- Select Episode --</option>
                            </select>
                            
                            <button id="playSelectedBtn" class="btn btn-primary" style="padding: 12px 20px; background: var(--primary); color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; display: none;">
                                <i class="fas fa-play"></i> Play Selected
                            </button>
                        </div>
                    </div>
                `;
            }
            
            modalBody.innerHTML = `
                <div class="movie-detail">
                    <img class="movie-detail-poster" src="${posterUrl}" alt="${title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'500\' height=\'750\' viewBox=\'0 0 500 750\'%3E%3Crect width=\'500\' height=\'750\' fill=\'%23192a56\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23ffffff\' font-family=\'Arial\' font-size=\'24\'%3ENo Poster%3C/text%3E%3C/svg%3E'">
                    <div class="movie-detail-info">
                        <h2 style="color: var(--text);">${title} <span style="font-size: 16px; color: var(--primary);">${typeIcon}</span> ${newBadge}</h2>
                        <div class="movie-meta">
                            <span>${year}</span>
                            <span>${runtime}</span>
                            <span><i class="fas fa-star" style="color: var(--accent);"></i> ${voteAverage}</span>
                        </div>
                        <div class="movie-genres">
                            ${content.genres ? content.genres.map(g => `<span class="genre-tag">${g.name}</span>`).join('') : ''}
                        </div>
                        <p class="movie-description" style="color: var(--text-secondary);">${content.overview || 'No description available.'}</p>
                        
                        ${episodeSelectorHTML}
                        
                        <div style="display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">
                            <button class="btn btn-primary" id="watchNowDetailBtn">
                                <i class="fas fa-play"></i> Watch Now
                            </button>
                            ${trailer ? `
                                <button class="btn btn-secondary" id="trailerDetailBtn">
                                    <i class="fas fa-film"></i> Trailer
                                </button>
                            ` : ''}
                            <button class="btn btn-outline" id="wishlistDetailBtn">
                                <i class="fas fa-heart"></i> Wishlist
                            </button>
                            <button class="btn btn-outline" id="reportDetailBtn" style="background: transparent; border: 2px solid #ff4757; color: #ff4757;">
                                <i class="fas fa-flag"></i> Report Issue
                            </button>
                        </div>
                        
                        <div class="cast-section">
                            <h3 style="color: var(--text);">Cast</h3>
                            <div class="cast-grid">
                                ${cast.map(actor => `
                                    <div class="cast-item">
                                        <img class="cast-image" src="${actor.profile_path ? `${APP_CONFIG.TMDB_IMAGE_BASE}w185${actor.profile_path}` : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'80\' height=\'80\' viewBox=\'0 0 80 80\'%3E%3Ccircle cx=\'40\' cy=\'40\' r=\'40\' fill=\'%23333\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23fff\' font-size=\'12\'%3ENo Image%3C/text%3E%3C/svg%3E'}" alt="${actor.name}">
                                        <div class="cast-name">${actor.name}</div>
                                        <div class="cast-character">${actor.character || ''}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            addSocialSharing(content);
            
            const watchNowBtn = document.getElementById('watchNowDetailBtn');
            if (watchNowBtn) {
                watchNowBtn.addEventListener('click', () => {
                    document.getElementById('movieModal').classList.remove('show');
                    
                    const contentData = {
                        contentId: contentId,
                        type: type,
                        title: title,
                        poster_path: content.poster_path
                    };
                    
                    if (type === 'tv') {
                        const seasonSelect = document.getElementById('seasonSelect');
                        const episodeSelect = document.getElementById('episodeSelect');
                        if (seasonSelect && episodeSelect && seasonSelect.value && episodeSelect.value) {
                            contentData.season = seasonSelect.value;
                            contentData.episode = episodeSelect.value;
                        } else {
                            contentData.season = 1;
                            contentData.episode = 1;
                        }
                    }
                    
                    showServerSelectionModal(contentData);
                });
            }
            
            const trailerBtn = document.getElementById('trailerDetailBtn');
            if (trailerBtn && trailer) {
                trailerBtn.addEventListener('click', () => playTrailer(trailer.key));
            }
            
            const wishlistBtn = document.getElementById('wishlistDetailBtn');
            if (wishlistBtn) {
                wishlistBtn.addEventListener('click', () => {
                    toggleWishlist(contentId, title, posterUrl, type);
                });
            }
            
            const reportBtn = document.getElementById('reportDetailBtn');
            if (reportBtn) {
                reportBtn.addEventListener('click', () => {
                    showReportDialog(contentId, type, title);
                });
            }
            
            if (type === 'tv') {
                setupEpisodeSelector(contentId, type);
            }
            
            document.getElementById('movieModal').classList.add('show');
        } catch (error) {
            console.error('Error loading content details:', error);
            showNotification('Error loading details', 'error');
        }
    }

    function setupEpisodeSelector(contentId, type) {
        const seasonSelect = document.getElementById('seasonSelect');
        const episodeSelect = document.getElementById('episodeSelect');
        const playSelectedBtn = document.getElementById('playSelectedBtn');
        
        if (seasonSelect && episodeSelect) {
            let selectedSeason = null;
            let selectedEpisode = null;
            
            seasonSelect.addEventListener('change', async (e) => {
                const seasonNumber = e.target.value;
                selectedSeason = seasonNumber;
                
                if (!seasonNumber) {
                    episodeSelect.disabled = true;
                    episodeSelect.innerHTML = '<option value="">-- Select Episode --</option>';
                    if (playSelectedBtn) playSelectedBtn.style.display = 'none';
                    return;
                }
                
                try {
                    showNotification(`Loading Season ${seasonNumber} episodes...`, 'info');
                    
                    const response = await fetch(
                        `${APP_CONFIG.TMDB_BASE_URL}/tv/${contentId}/season/${seasonNumber}?api_key=${APP_CONFIG.TMDB_API_KEY}`
                    );
                    
                    if (!response.ok) throw new Error('Failed to load episodes');
                    
                    const seasonData = await response.json();
                    
                    episodeSelect.disabled = false;
                    
                    let episodeOptions = '<option value="">-- Select Episode --</option>';
                    if (seasonData.episodes && seasonData.episodes.length > 0) {
                        episodeOptions += seasonData.episodes.map(ep => 
                            `<option value="${ep.episode_number}">Episode ${ep.episode_number}: ${ep.name || `Episode ${ep.episode_number}`}</option>`
                        ).join('');
                    }
                    
                    episodeSelect.innerHTML = episodeOptions;
                    if (playSelectedBtn) playSelectedBtn.style.display = 'none';
                    
                } catch (error) {
                    console.error('Error loading episodes:', error);
                    showNotification('Error loading episodes', 'error');
                    episodeSelect.disabled = true;
                    episodeSelect.innerHTML = '<option value="">Failed to load episodes</option>';
                }
            });
            
            episodeSelect.addEventListener('change', (e) => {
                selectedEpisode = e.target.value;
                if (playSelectedBtn) {
                    playSelectedBtn.style.display = (selectedSeason && selectedEpisode) ? 'block' : 'none';
                }
            });
            
            if (playSelectedBtn) {
                playSelectedBtn.addEventListener('click', () => {
                    if (selectedSeason && selectedEpisode) {
                        document.getElementById('movieModal').classList.remove('show');
                        
                        const contentData = {
                            contentId: contentId,
                            type: type,
                            season: selectedSeason,
                            episode: selectedEpisode
                        };
                        
                        showServerSelectionModal(contentData);
                    } else {
                        showNotification('Please select both season and episode', 'warning');
                    }
                });
            }
        }
    }

    function playTrailer(trailerKey) {
        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }
        
        const trailerContainer = document.getElementById('trailerContainer');
        if (!trailerContainer) return;
        
        const isMobile = window.innerWidth <= 768;
        trailerContainer.innerHTML = '';
        
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`;
        iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
        iframe.style.width = "100%";
        iframe.style.height = isMobile ? "50vh" : "80vh";
        iframe.style.border = "none";
        
        if (isMobile) {
            iframe.setAttribute('webkit-playsinline', 'true');
            iframe.setAttribute('playsinline', 'true');
        }
        
        trailerContainer.appendChild(iframe);
        
        const modal = document.getElementById('trailerModal');
        if (modal) {
            modal.classList.add('show');
            if (isMobile) document.body.style.overflow = 'hidden';
        }
    }

    function closeTrailer() {
        const modal = document.getElementById('trailerModal');
        if (modal) modal.classList.remove('show');
        
        const trailerContainer = document.getElementById('trailerContainer');
        if (trailerContainer) trailerContainer.innerHTML = '';
        
        document.body.style.overflow = '';
    }

    function setupSearchAutocomplete() {
        const searchInput = document.getElementById('searchInput');
        if (!searchInput) return;
        
        const newSearchInput = searchInput.cloneNode(true);
        searchInput.parentNode.replaceChild(newSearchInput, searchInput);
        
        newSearchInput.addEventListener('focus', () => {
            const query = newSearchInput.value.trim();
            if (query.length === 0) {
                showSearchHistory();
            } else if (query.length >= 2) {
                newSearchInput.dispatchEvent(new Event('input'));
            }
        });
        
        newSearchInput.addEventListener('input', (e) => {
            clearTimeout(searchSuggestionTimeout);
            
            const query = e.target.value.trim();
            if (query.length < 2) {
                if (query.length === 0) {
                    showSearchHistory();
                } else {
                    hideSearchSuggestions();
                }
                return;
            }
            
            searchSuggestionTimeout = setTimeout(async () => {
                await performSearch(query);
            }, 300);
        });
        
        // Add search button
        const searchBtn = document.createElement('button');
        searchBtn.className = 'search-submit-btn';
        searchBtn.innerHTML = '<i class="fas fa-search"></i>';
        searchBtn.style.cssText = `
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            background: transparent;
            border: none;
            color: var(--text);
            cursor: pointer;
            width: 35px;
            height: 35px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        `;
        searchBtn.addEventListener('click', () => {
            const query = newSearchInput.value.trim();
            if (query.length >= 2) {
                performSearch(query);
            }
        });
        
        const searchContainer = document.querySelector('.search-container');
        if (searchContainer && !searchContainer.querySelector('.search-submit-btn')) {
            searchContainer.appendChild(searchBtn);
        }
    }

    function toggleWishlist(id, title, poster, type = 'movie') {
        let wishlist = getWishlist();
        const index = wishlist.findIndex(item => item.id == id && item.type === type);
        
        if (index === -1) {
            wishlist.push({ id, title, poster, type, addedAt: Date.now() });
            showNotification(`✓ Added to wishlist (${type === 'movie' ? 'Movie' : 'TV Show'})`, 'success');
        } else {
            wishlist.splice(index, 1);
            showNotification('✗ Removed from wishlist', 'info');
        }
        
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
        updateWishlistCount();
    }

    function getWishlist() {
        return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.WISHLIST) || '[]');
    }

    function updateWishlistCount() {
        const wishlist = getWishlist();
        const count = wishlist.length;
        
        const wishlistBtn = document.getElementById('wishlistBtn');
        if (wishlistBtn) {
            let badge = wishlistBtn.querySelector('.wishlist-count');
            if (count > 0) {
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'wishlist-count';
                    wishlistBtn.appendChild(badge);
                }
                badge.textContent = count;
            } else if (badge) {
                badge.remove();
            }
        }
    }

    function loadWishlist() {
        updateWishlistCount();
    }

    function showWishlist() {
        const wishlist = getWishlist();
        const grid = document.getElementById('wishlistGrid');
        if (!grid) return;
        
        if (wishlist.length === 0) {
            grid.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-secondary);">Your wishlist is empty</p>';
        } else {
            grid.innerHTML = wishlist.map(item => {
                const typeIcon = item.type === 'movie' ? '🎬' : '📺';
                return `
                    <div class="movie-card" data-id="${item.id}" data-type="${item.type}">
                        <img class="movie-poster" src="${item.poster}" alt="${item.title}" loading="lazy">
                        <div class="movie-info">
                            <div class="movie-title">${item.title} ${typeIcon}</div>
                        </div>
                        <button class="remove-wishlist" data-id="${item.id}" data-type="${item.type}" data-title="${item.title.replace(/'/g, "\\'")}" data-poster="${item.poster}">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            }).join('');
            
            grid.querySelectorAll('.remove-wishlist').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const id = btn.dataset.id;
                    const type = btn.dataset.type;
                    const title = btn.dataset.title;
                    const poster = btn.dataset.poster;
                    toggleWishlist(id, title, poster, type);
                    showWishlist();
                });
            });
        }
        
        document.getElementById('wishlistModal').classList.add('show');
    }

    // Continue watching functions (10 items)
    function getContinueWatching() {
        return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CONTINUE_WATCHING) || '[]');
    }

    function addToContinueWatching(contentId, type, timestamp, duration) {
        let continueWatching = getContinueWatching();
        const entry = { id: contentId, type, timestamp, duration, lastWatched: Date.now() };
        
        const existingIndex = continueWatching.findIndex(item => item.id == contentId && item.type === type);
        if (existingIndex !== -1) {
            continueWatching.splice(existingIndex, 1);
        }
        
        continueWatching.unshift(entry);
        
        if (continueWatching.length > 10) {
            continueWatching = continueWatching.slice(0, 10);
        }
        
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CONTINUE_WATCHING, JSON.stringify(continueWatching));
        loadContinueWatching();
    }

    async function loadContinueWatching() {
        const continueWatching = getContinueWatching();
        const section = document.getElementById('continueWatchingSection');
        const slider = document.getElementById('continueWatchingSlider');
        
        if (!section || !slider) return;
        
        if (continueWatching.length > 0) {
            section.style.display = 'block';
            
            const validContents = [];
            for (const item of continueWatching.slice(0, 10)) {
                try {
                    const endpoint = item.type === 'movie' ? 'movie' : 'tv';
                    const response = await fetch(
                        `${APP_CONFIG.TMDB_BASE_URL}/${endpoint}/${item.id}?api_key=${APP_CONFIG.TMDB_API_KEY}`
                    );
                    const content = await response.json();
                    if (content && content.id) {
                        validContents.push({ ...content, progress: item, type: item.type });
                    }
                } catch (error) {
                    console.error('Error loading continue watching item:', error);
                }
            }
            
            if (validContents.length > 0) {
                slider.innerHTML = validContents.map(content => {
                    const title = content.title || content.name;
                    const percent = content.progress.duration > 0 ? (content.progress.timestamp / content.progress.duration) * 100 : 0;
                    const typeIcon = content.type === 'movie' ? '🎬' : '📺';
                    const lastWatchedDate = new Date(content.progress.lastWatched);
                    const timeAgo = getTimeAgo(lastWatchedDate);
                    
                    const poster = content.poster_path 
                        ? `${APP_CONFIG.TMDB_IMAGE_BASE}w342${content.poster_path}`
                        : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'342\' height=\'513\' viewBox=\'0 0 342 513\'%3E%3Crect width=\'342\' height=\'513\' fill=\'%23192a56\'/%3E%3C/svg%3E';
                    
                    return `
                        <div class="movie-card continue-card" data-id="${content.id}" data-type="${content.type}" data-season="${content.progress.season || 1}" data-episode="${content.progress.episode || 1}">
                            <img class="movie-poster" src="${poster}" alt="${title}" loading="lazy">
                            <div class="movie-info">
                                <div class="movie-title">${title} ${typeIcon}</div>
                                <div style="width: 100%; height: 4px; background: rgba(255,255,255,0.3); margin-top: 5px; border-radius: 2px; overflow: hidden;">
                                    <div style="width: ${Math.min(percent, 100)}%; height: 100%; background: var(--primary); border-radius: 2px; transition: width 0.3s ease;"></div>
                                </div>
                                <div style="font-size: 11px; color: var(--text-secondary); margin-top: 5px; display: flex; justify-content: space-between;">
                                    <span>${Math.floor(content.progress.timestamp / 60)}:${Math.floor(content.progress.timestamp % 60).toString().padStart(2, '0')} / ${Math.floor(content.progress.duration / 60)}:${Math.floor(content.progress.duration % 60).toString().padStart(2, '0')}</span>
                                    <span>${timeAgo}</span>
                                </div>
                            </div>
                            <button class="continue-play-btn" data-id="${content.id}" data-type="${content.type}" data-season="${content.progress.season || 1}" data-episode="${content.progress.episode || 1}">
                                <i class="fas fa-play"></i>
                            </button>
                        </div>
                    `;
                }).join('');
                
                slider.querySelectorAll('.movie-card, .continue-play-btn').forEach(card => {
                    card.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const movieCard = card.closest('.movie-card');
                        if (movieCard) {
                            const id = movieCard.dataset.id;
                            const type = movieCard.dataset.type;
                            const season = movieCard.dataset.season || 1;
                            const episode = movieCard.dataset.episode || 1;
                            
                            const contentData = {
                                contentId: id,
                                type: type,
                                season: parseInt(season),
                                episode: parseInt(episode)
                            };
                            
                            showServerSelectionModal(contentData);
                        }
                    });
                });
            } else {
                section.style.display = 'none';
            }
        } else {
            section.style.display = 'none';
        }
    }

    function getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        if (seconds < 60) return 'just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days}d ago`;
        return `${Math.floor(days / 7)}w ago`;
    }

    function addToWatchHistory(contentId, type = 'movie') {
        let history = getWatchHistory();
        const entry = { id: contentId, type, timestamp: Date.now() };
        
        const existingIndex = history.findIndex(item => item.id == contentId && item.type === type);
        if (existingIndex !== -1) history.splice(existingIndex, 1);
        
        history.unshift(entry);
        if (history.length > 50) history = history.slice(0, 50);
        
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.WATCH_HISTORY, JSON.stringify(history));
    }

    function getWatchHistory() {
        return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.WATCH_HISTORY) || '[]');
    }

    function setupSearch() {
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');
        
        if (!searchInput || !searchResults) return;
        
        const newSearchInput = searchInput.cloneNode(true);
        searchInput.parentNode.replaceChild(newSearchInput, searchInput);
        
        newSearchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            
            const query = e.target.value.trim();
            if (query.length < 2) {
                searchResults.classList.remove('show');
                return;
            }
            
            searchTimeout = setTimeout(async () => {
                try {
                    const response = await fetch(
                        `${APP_CONFIG.TMDB_BASE_URL}/search/multi?api_key=${APP_CONFIG.TMDB_API_KEY}&query=${encodeURIComponent(query)}`
                    );
                    const data = await response.json();
                    
                    if (data.results && data.results.length > 0) {
                        const filteredResults = data.results.filter(item => item.media_type === 'movie' || item.media_type === 'tv');
                        
                        searchResults.innerHTML = filteredResults.slice(0, 10).map(item => {
                            const title = item.title || item.name;
                            const poster = item.poster_path 
                                ? `${APP_CONFIG.TMDB_IMAGE_BASE}w92${item.poster_path}`
                                : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'46\' height=\'69\' viewBox=\'0 0 46 69\'%3E%3Crect width=\'46\' height=\'69\' fill=\'%23333\'/%3E%3C/svg%3E';
                            const year = (item.release_date || item.first_air_date || '').split('-')[0];
                            const typeIcon = item.media_type === 'movie' ? '🎬' : '📺';
                            
                            return `
                                <div class="search-result-item" data-id="${item.id}" data-type="${item.media_type}">
                                    <img src="${poster}" alt="${title}" style="width: 46px; height: 69px; object-fit: cover;">
                                    <div>
                                        <div style="color: var(--text);">${title}</div>
                                        <div style="font-size: 12px; color: var(--text-secondary);">${year || ''} ${typeIcon}</div>
                                    </div>
                                </div>
                            `;
                        }).join('');
                        
                        searchResults.querySelectorAll('.search-result-item').forEach(item => {
                            item.addEventListener('click', () => {
                                const id = item.dataset.id;
                                const type = item.dataset.type;
                                showContentDetails(id, type);
                                searchResults.classList.remove('show');
                                newSearchInput.value = '';
                                const searchContainer = document.querySelector('.search-container');
                                if (searchContainer) searchContainer.classList.remove('active');
                            });
                        });
                        
                        searchResults.classList.add('show');
                    } else {
                        searchResults.innerHTML = '<div style="padding: 10px; text-align: center; color: var(--text-secondary);">No results found</div>';
                        searchResults.classList.add('show');
                    }
                } catch (error) {
                    console.error('Search error:', error);
                }
            }, 500);
        });
        
        document.addEventListener('click', (e) => {
            if (!newSearchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.classList.remove('show');
                hideSearchSuggestions();
            }
        });
    }

    function showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        const isMobile = window.innerWidth <= 768;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = message;
        notification.style.cssText = `
            position: fixed;
            top: ${isMobile ? '10px' : '20px'};
            right: ${isMobile ? '10px' : '20px'};
            left: ${isMobile ? '10px' : 'auto'};
            padding: ${isMobile ? '12px 15px' : '15px 25px'};
            background: var(--secondary);
            color: var(--text);
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            z-index: 3000;
            transform: translateX(${isMobile ? '0' : '400px'});
            transition: transform 0.3s ease;
            border-left: 4px solid ${type === 'success' ? '#00ff88' : type === 'error' ? '#ff4757' : 'var(--primary)'};
            text-align: ${isMobile ? 'center' : 'left'};
            font-size: ${isMobile ? '14px' : '16px'};
        `;
        
        document.body.appendChild(notification);
        
        if (!isMobile) {
            setTimeout(() => { notification.style.transform = 'translateX(0)'; }, 10);
        }
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    function setupInfiniteScroll() {
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            if (scrollTimeout) clearTimeout(scrollTimeout);
            
            scrollTimeout = setTimeout(() => {
                const scrollPosition = window.innerHeight + window.scrollY;
                const threshold = document.body.offsetHeight - 500;
                
                if (scrollPosition >= threshold) {
                    if (!isLoading && hasMore) {
                        if (currentMediaType === 'movie') {
                            loadAllMovies();
                        } else {
                            loadAllTVShows();
                        }
                    }
                }
            }, 100);
        });
    }

    function filterByGenre(genre) {
        currentGenre = genre;
        currentPage = 1;
        currentTvPage = 1;
        hasMore = true;
        
        if (currentMediaType === 'movie') {
            const movieGrid = document.getElementById('movieGrid');
            if (movieGrid) movieGrid.innerHTML = '';
            loadAllMovies(true);
        } else {
            const tvGrid = document.getElementById('tvGrid');
            if (tvGrid) tvGrid.innerHTML = '';
            loadAllTVShows(true);
        }
        
        const section = document.getElementById('allMoviesSection');
        if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function setupNavigation() {
        document.querySelectorAll('.nav-link, .mobile-nav-item').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                if (isVideoPlayerActive) {
                    showNotification('Please close the video player first', 'warning');
                    return;
                }
                
                const href = link.getAttribute('href');
                
                document.querySelectorAll('.nav-link, .mobile-nav-item').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                if (href === '#home') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (href === '#movies') {
                    document.getElementById('allMoviesSection')?.scrollIntoView({ behavior: 'smooth' });
                    currentMediaType = 'movie';
                    document.getElementById('movieTab')?.classList.add('active');
                    document.getElementById('tvTab')?.classList.remove('active');
                } else if (href === '#tvshows') {
                    document.getElementById('allMoviesSection')?.scrollIntoView({ behavior: 'smooth' });
                    currentMediaType = 'tv';
                    document.getElementById('tvTab')?.classList.add('active');
                    document.getElementById('movieTab')?.classList.remove('active');
                } else if (href === '#ai-recommendations') {
                    document.getElementById('aiRecommendationsSection')?.scrollIntoView({ behavior: 'smooth' });
                } else if (href === '#search') {
                    document.getElementById('searchInput')?.focus();
                } else if (href === '#wishlist') {
                    showWishlist();
                }
            });
        });
    }

    function setupMobileSearch() {
        const mobileSearchBtn = document.getElementById('mobileSearchBtn');
        const searchInput = document.getElementById('searchInput');
        const searchContainer = document.querySelector('.search-container');
        const searchResults = document.getElementById('searchResults');
        const searchSuggestions = document.getElementById('searchSuggestions');
        
        if (mobileSearchBtn && searchInput && searchContainer) {
            const newMobileSearchBtn = mobileSearchBtn.cloneNode(true);
            mobileSearchBtn.parentNode.replaceChild(newMobileSearchBtn, mobileSearchBtn);
            
            newMobileSearchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                searchContainer.classList.toggle('active');
                if (searchContainer.classList.contains('active')) {
                    searchInput.focus();
                    setTimeout(() => {
                        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        if (searchResults) searchResults.style.maxHeight = '60vh';
                        if (searchSuggestions) searchSuggestions.style.maxHeight = '60vh';
                    }, 300);
                }
            });
        }
        
        if (searchInput) {
            searchInput.style.fontSize = '16px';
            searchInput.style.color = '#ffffff';
            searchInput.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
            
            searchInput.addEventListener('focus', () => {
                setTimeout(() => searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
            });
            
            searchInput.addEventListener('click', (e) => e.stopPropagation());
        }
        
        document.addEventListener('click', (e) => {
            const searchContainer = document.querySelector('.search-container');
            const mobileSearchBtn = document.getElementById('mobileSearchBtn');
            const searchResults = document.getElementById('searchResults');
            const searchSuggestions = document.getElementById('searchSuggestions');
            
            if (searchContainer && mobileSearchBtn) {
                if (!searchContainer.contains(e.target) && !mobileSearchBtn.contains(e.target)) {
                    searchContainer.classList.remove('active');
                    if (searchResults) searchResults.style.display = 'none';
                    if (searchSuggestions) searchSuggestions.style.display = 'none';
                }
            }
        });
    }

    function setupMediaTypeToggle() {
        const movieTab = document.getElementById('movieTab');
        const tvTab = document.getElementById('tvTab');
        const movieGrid = document.getElementById('movieGrid');
        const tvGrid = document.getElementById('tvGrid');
        
        if (movieTab && tvTab && movieGrid && tvGrid) {
            const activateMovie = (e) => {
                if (isScrolling) return;
                
                movieTab.classList.add('active');
                tvTab.classList.remove('active');
                movieGrid.style.display = 'grid';
                tvGrid.style.display = 'none';
                currentMediaType = 'movie';
            };

            const activateTV = (e) => {
                if (isScrolling) return;
                
                tvTab.classList.add('active');
                movieTab.classList.remove('active');
                tvGrid.style.display = 'grid';
                movieGrid.style.display = 'none';
                currentMediaType = 'tv';
            };

            movieTab.addEventListener('click', activateMovie);
            tvTab.addEventListener('click', activateTV);
        }
    }

    function setupVideoPlayerControls() {
        const style = document.createElement('style');
        style.textContent = `
            ::-webkit-scrollbar {
                width: 10px;
                height: 10px;
            }
            
            ::-webkit-scrollbar-track {
                background: var(--surface);
                border-radius: 10px;
            }
            
            ::-webkit-scrollbar-thumb {
                background: linear-gradient(135deg, var(--primary), var(--primary-dark));
                border-radius: 10px;
                border: 2px solid var(--surface);
            }
            
            ::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(135deg, var(--primary-dark), var(--primary));
            }
            
            ::-webkit-scrollbar-corner {
                background: var(--surface);
            }
            
            * {
                scrollbar-width: thin;
                scrollbar-color: var(--primary) var(--surface);
            }
            
            .modal-content, #serverSelectionContent {
                scrollbar-width: thin;
                scrollbar-color: var(--primary) var(--surface);
            }
            
            .modal-content::-webkit-scrollbar, #serverSelectionContent::-webkit-scrollbar {
                width: 8px;
            }
            
            .modal-content::-webkit-scrollbar-track, #serverSelectionContent::-webkit-scrollbar-track {
                background: var(--surface);
                border-radius: 8px;
            }
            
            .modal-content::-webkit-scrollbar-thumb, #serverSelectionContent::-webkit-scrollbar-thumb {
                background: var(--primary);
                border-radius: 8px;
            }
            
            .search-suggestions {
                scrollbar-width: thin;
                scrollbar-color: var(--primary) var(--surface);
            }
            
            .search-suggestions::-webkit-scrollbar {
                width: 6px;
            }
            
            .search-suggestions::-webkit-scrollbar-track {
                background: var(--surface);
                border-radius: 6px;
            }
            
            .search-suggestions::-webkit-scrollbar-thumb {
                background: var(--primary);
                border-radius: 6px;
            }
            
            .movie-slider {
                scrollbar-width: thin;
                scrollbar-color: var(--primary) var(--surface);
                padding-bottom: 10px;
            }
            
            .movie-slider::-webkit-scrollbar {
                height: 8px;
            }
            
            .movie-slider::-webkit-scrollbar-track {
                background: var(--surface);
                border-radius: 8px;
            }
            
            .movie-slider::-webkit-scrollbar-thumb {
                background: var(--primary);
                border-radius: 8px;
            }
            
            .movie-slider {
                overflow-x: auto;
                overflow-y: hidden;
                -webkit-overflow-scrolling: touch;
            }
            
            .custom-video-player { 
                position: relative; 
                width: 100%; 
                background: black; 
            }
            
            .control-btn.close-btn { 
                position: relative; 
                z-index: 30; 
            }
            
            iframe { 
                width: 100%; 
                height: 100%; 
                border: none; 
            }
            
            .new-badge {
                position: absolute;
                top: 10px;
                left: 10px;
                background: linear-gradient(135deg, #ff4757, #ff6b81);
                color: white;
                padding: 4px 8px;
                border-radius: 20px;
                font-size: 11px;
                font-weight: bold;
                z-index: 10;
                box-shadow: 0 2px 10px rgba(255, 71, 87, 0.3);
                animation: pulse 2s infinite;
                border: 1px solid rgba(255, 255, 255, 0.3);
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .new-badge-large {
                display: inline-block;
                background: linear-gradient(135deg, #ff4757, #ff6b81);
                color: white;
                padding: 5px 15px;
                border-radius: 30px;
                font-size: 14px;
                font-weight: bold;
                margin-left: 15px;
                box-shadow: 0 2px 15px rgba(255, 71, 87, 0.4);
                animation: pulse 2s infinite;
                border: 1px solid rgba(255, 255, 255, 0.3);
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            #serverSelectionModal .modal-container {
                animation: slideUp 0.3s ease;
            }
            
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translate(-50%, -40%);
                }
                to {
                    opacity: 1;
                    transform: translate(-50%, -50%);
                }
            }
            
            .hero-banner {
                transition: background-image 0.5s ease-in-out;
            }
            
            .hero-title, .hero-desc, .hero-buttons {
                transition: opacity 0.3s ease-in-out;
            }
            
            .fade-out {
                opacity: 0;
            }
            
            body.video-playing {
                overflow: hidden;
            }
            
            body.video-playing .header,
            body.video-playing .nav-links,
            body.video-playing .mobile-nav {
                pointer-events: none;
                opacity: 0.5;
            }
            
            .continue-card {
                position: relative;
            }
            
            .continue-play-btn {
                position: absolute;
                bottom: 10px;
                right: 10px;
                background: var(--primary);
                border: none;
                color: white;
                width: 35px;
                height: 35px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                opacity: 0;
                transition: opacity 0.3s ease;
                z-index: 10;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            }
            
            .continue-card:hover .continue-play-btn {
                opacity: 1;
            }
            
            .continue-play-btn:hover {
                transform: scale(1.1);
                background: var(--primary-dark);
            }
            
            .search-submit-btn {
                position: absolute;
                right: 10px;
                top: 50%;
                transform: translateY(-50%);
                background: transparent;
                border: none;
                color: var(--text);
                cursor: pointer;
                width: 35px;
                height: 35px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            
            .search-submit-btn:hover {
                background: var(--primary);
                color: white;
            }
            
            @media (max-width: 768px) {
                .search-container {
                    position: fixed;
                    top: 70px;
                    left: 10px;
                    right: 10px;
                    width: auto !important;
                    z-index: 9999;
                    background: var(--surface);
                    border-radius: 30px;
                    padding: 5px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
                    border: 2px solid var(--primary);
                    display: none;
                }
                
                .search-container.active { display: block; animation: slideDown 0.3s ease; }
                
                .search-container input {
                    width: 100% !important;
                    padding: 15px 80px 15px 20px !important;
                    font-size: 16px !important;
                    background: var(--secondary) !important;
                    border: none !important;
                    color: white !important;
                    border-radius: 25px !important;
                }
                
                .search-container input::placeholder {
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 16px;
                }
                
                .search-results, .search-suggestions {
                    position: fixed;
                    top: 140px;
                    left: 10px;
                    right: 10px;
                    max-height: 60vh !important;
                    background: var(--surface);
                    border-radius: 15px;
                    border: 2px solid var(--primary);
                    z-index: 9999 !important;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
                }
                
                .search-result-item, .suggestion-item {
                    padding: 15px !important;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }
                
                .custom-video-player { height: 50vh; }
                
                .modal .modal-container {
                    width: 95%;
                    margin: 1rem auto;
                }
                
                #serverSelectionContent {
                    max-height: 50vh;
                }
                
                body.modal-open {
                    overflow: hidden;
                    position: fixed;
                    width: 100%;
                }
                
                button, .movie-card, .server-option, .suggestion-item, .search-result-item, .nav-link, .mobile-nav-item {
                    touch-action: manipulation;
                }
                
                .continue-play-btn {
                    opacity: 1;
                    width: 30px;
                    height: 30px;
                    bottom: 5px;
                    right: 5px;
                }
            }
            
            @media (max-width: 480px) {
                .search-container input { font-size: 16px !important; padding: 12px 70px 12px 15px !important; }
                .search-results, .search-suggestions { top: 130px; }
                .new-badge { font-size: 9px; padding: 3px 6px; }
                .new-badge-large { font-size: 12px; padding: 4px 12px; margin-left: 10px; }
                
                ::-webkit-scrollbar {
                    width: 4px;
                    height: 4px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    function showWelcomeMessage(container) {
        const isMobile = window.innerWidth <= 768;
        
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'welcome-message';
        welcomeDiv.style.cssText = `
            position: absolute;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, rgba(255, 107, 107, 0.95), rgba(255, 82, 82, 0.95));
            color: white;
            padding: ${isMobile ? '8px 16px' : '10px 20px'};
            border-radius: 30px;
            text-align: center;
            z-index: 1000;
            backdrop-filter: blur(10px);
            border: 2px solid rgba(255, 255, 255, 0.3);
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            animation: slideDown 0.5s ease;
            font-size: ${isMobile ? '11px' : '13px'};
            font-weight: 500;
            pointer-events: none;
            border-left: 4px solid #ffd700;
        `;
        
        welcomeDiv.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; justify-content: center;">
                <span>🎬</span>
                <span>Loading video player...</span>
                <span>🎬</span>
            </div>
        `;
        
        container.appendChild(welcomeDiv);
        
        welcomeMessageTimeout = setTimeout(() => {
            welcomeDiv.classList.add('fade-out');
            setTimeout(() => welcomeDiv.remove(), 500);
        }, 5000);
    }

    function setupEventListeners() {
        document.getElementById('closeModal')?.addEventListener('click', () => {
            document.getElementById('movieModal').classList.remove('show');
            lastViewedContent = null;
        });
        
        document.getElementById('closeTrailerModal')?.addEventListener('click', closeTrailer);
        document.getElementById('closeVideoModal')?.addEventListener('click', closeVideoPlayer);
        document.getElementById('closeWishlistModal')?.addEventListener('click', () => {
            document.getElementById('wishlistModal').classList.remove('show');
        });
        
        document.getElementById('wishlistBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (isVideoPlayerActive) {
                showNotification('Please close the video player first', 'warning');
                return;
            }
            
            showWishlist();
        });
        
        document.getElementById('watchNowHero')?.addEventListener('click', () => {
            if (isVideoPlayerActive) {
                showNotification('Please close the current video first', 'warning');
                return;
            }
            
            const heroData = document.getElementById('heroBanner').dataset;
            if (heroData.contentId && heroData.contentType) {
                document.getElementById('movieModal').classList.remove('show');
                
                const contentData = {
                    contentId: heroData.contentId,
                    type: heroData.contentType,
                    title: JSON.parse(heroData.contentData).title || JSON.parse(heroData.contentData).name,
                    poster_path: JSON.parse(heroData.contentData).poster_path
                };
                
                showServerSelectionModal(contentData);
            }
        });
        
        document.getElementById('watchTrailerHero')?.addEventListener('click', async () => {
            if (isVideoPlayerActive) {
                showNotification('Please close the video player first', 'warning');
                return;
            }
            
            const heroData = document.getElementById('heroBanner').dataset;
            if (heroData.contentData) {
                const content = JSON.parse(heroData.contentData);
                try {
                    const endpoint = heroData.contentType === 'movie' ? 'movie' : 'tv';
                    const response = await fetch(
                        `${APP_CONFIG.TMDB_BASE_URL}/${endpoint}/${content.id}/videos?api_key=${APP_CONFIG.TMDB_API_KEY}`
                    );
                    const data = await response.json();
                    const trailer = data.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
                    if (trailer) {
                        playTrailer(trailer.key);
                    } else {
                        showNotification('No trailer available', 'info');
                    }
                } catch (error) {
                    console.error('Error loading trailer:', error);
                    showNotification('Error loading trailer', 'error');
                }
            }
        });
        
        document.getElementById('wishlistHero')?.addEventListener('click', () => {
            const heroData = document.getElementById('heroBanner').dataset;
            if (heroData.contentData) {
                const content = JSON.parse(heroData.contentData);
                const title = content.title || content.name;
                const posterUrl = content.poster_path 
                    ? `${APP_CONFIG.TMDB_IMAGE_BASE}w342${content.poster_path}`
                    : 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'342\' height=\'513\' viewBox=\'0 0 342 513\'%3E%3Crect width=\'342\' height=\'513\' fill=\'%23192a56\'/%3E%3C/svg%3E';
                toggleWishlist(content.id, title, posterUrl, heroData.contentType || 'movie');
            }
        });
        
        document.querySelectorAll('.genre-item').forEach(item => {
            item.addEventListener('click', () => {
                if (isVideoPlayerActive) {
                    showNotification('Please close the video player first', 'warning');
                    return;
                }
                
                document.querySelectorAll('.genre-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                filterByGenre(item.dataset.genre);
            });
        });
        
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            const header = document.querySelector('.header');
            if (header) {
                if (currentScroll > lastScroll && currentScroll > 100) {
                    header.classList.add('hide');
                } else {
                    header.classList.remove('hide');
                }
            }
            lastScroll = currentScroll;
        });
        
        setupSearch();
        
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
                if (e.target.id === 'trailerModal') closeTrailer();
                if (e.target.id === 'videoPlayerModal') closeVideoPlayer();
            }
        });
    }

    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: var(--secondary);
            color: var(--text);
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            z-index: 3000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            border-left: 4px solid var(--primary);
        }
        
        .notification.show { transform: translateX(0); }
        .notification.success { border-left-color: #00ff88; }
        .notification.error { border-left-color: #ff4757; }
        .notification.info { border-left-color: var(--primary); }
        
        .search-result-item, .suggestion-item {
            display: flex;
            gap: 10px;
            padding: 10px;
            cursor: pointer;
            transition: background 0.3s ease;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            background: var(--secondary);
            color: var(--text);
        }
        
        .search-result-item:hover, .suggestion-item:hover { background: var(--surface); }
        .search-result-item:last-child, .suggestion-item:last-child { border-bottom: none; }
        
        .search-suggestions {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--secondary);
            border-radius: 5px;
            margin-top: 5px;
            max-height: 400px;
            overflow-y: auto;
            z-index: 2000;
            display: none;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        }
        
        .wishlist-count {
            position: absolute;
            top: -5px;
            right: -5px;
            background: var(--primary);
            color: white;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            font-size: 11px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .remove-wishlist {
            position: absolute;
            top: 5px;
            right: 5px;
            background: rgba(255, 71, 87, 0.8);
            border: none;
            color: white;
            width: 25px;
            height: 25px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            opacity: 0;
            transition: opacity 0.3s ease;
            z-index: 10;
        }
        
        .movie-card:hover .remove-wishlist { opacity: 1; }
        .remove-wishlist:hover { background: #ff4757; }
        
        .media-tabs {
            display: flex;
            gap: 20px;
            margin: 20px 0;
            justify-content: center;
        }
        
        .media-tab {
            padding: 12px 30px;
            background: var(--surface);
            border: 2px solid var(--primary);
            border-radius: 30px;
            color: var(--text);
            cursor: pointer;
            font-weight: bold;
            transition: all 0.3s ease;
        }
        
        .media-tab:hover, .media-tab.active {
            background: var(--primary);
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
        }
        
        button, .movie-card, .server-option, .suggestion-item, .search-result-item, .nav-link, .mobile-nav-item {
            touch-action: manipulation;
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        
        .fade-out {
            animation: fadeOut 0.3s ease forwards;
        }
    `;

    document.head.appendChild(style);

    window.showContentDetails = showContentDetails;
    window.playContentWithServer = playContentWithServer;
    window.playTrailer = playTrailer;
    window.toggleWishlist = toggleWishlist;
    window.showWishlist = showWishlist;
    window.closeVideoPlayer = closeVideoPlayer;
    window.closeTrailer = closeTrailer;
    window.retryWithServer = retryWithServer;
    window.clearAllCaches = clearAllCaches;
    window.submitReport = submitReport;
    window.showReportDialog = showReportDialog;

    const versionChanged = checkAndHandleVersionChange();
    
    function isDOMReady() {
        return document.readyState === 'loading' ? false : true;
    }
    
    async function initWhenReady() {
        const checkEssentialElements = () => {
            const essentialSelectors = [
                '#heroBanner', '#trendingSlider', '#movieGrid', '#tvGrid', 
                '.search-container', '#movieModal', '#videoPlayerModal'
            ];
            for (const selector of essentialSelectors) {
                if (!document.querySelector(selector)) {
                    return false;
                }
            }
            return true;
        };
        
        if (isDOMReady() && checkEssentialElements()) {
            await waitForCloudflareToComplete();
            setTimeout(() => initializeApp(), 0);
        } else {
            document.addEventListener('DOMContentLoaded', async () => {
                await new Promise(resolve => setTimeout(resolve, 100));
                await waitForCloudflareToComplete();
                setTimeout(() => initializeApp(), 0);
            });
        }
    }
    
    initWhenReady();
    
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !window.filmyBazaarInitialized) {
            initWhenReady();
        }
    });
    
    window.addEventListener('pageshow', (event) => {
        if (event.persisted && !window.filmyBazaarInitialized) {
            initWhenReady();
        }
    });

    setTimeout(() => {
        if (!window.filmyBazaarInitialized) {
            console.log('Fallback initialization triggered');
            initWhenReady();
        }
    }, 3000);

})();