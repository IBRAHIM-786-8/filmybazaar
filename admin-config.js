// admin-config.js - Admin Panel Configuration
// Version: 2.1.0

// Admin password (change this to your desired password)
const ADMIN_PASSWORD = 'admin123';

// Session expiry (24 hours in milliseconds)
const SESSION_EXPIRY = 24 * 60 * 60 * 1000;

// Session storage key
const SESSION_KEY = 'filmybazaar_admin_session';

// App version - MUST match the version in app.js
const APP_VERSION = '2.1.0';

// Version history for rollback (optional)
const VERSION_HISTORY = [
    { version: '2.1.0', date: '2026-03-23', features: ['Enhanced cache busting', 'Voice search improvements', 'Auto-reconnect feature', 'Social sharing', 'Cast support'] },
    { version: '2.0.0', date: '2026-03-20', features: ['Server selection modal', 'AI recommendations', 'Continue watching', 'Wishlist'] },
    { version: '1.0.0', date: '2026-03-15', features: ['Initial release', 'Basic streaming', 'Search functionality'] }
];

// Export for use in admin panel
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ADMIN_PASSWORD, SESSION_EXPIRY, SESSION_KEY, APP_VERSION, VERSION_HISTORY };
}