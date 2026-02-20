Project duplicate/global scan - quick report

Scanned files: public/index.html, server.js, public/service-worker.js (manual review)

Findings (potential conflicts / globals):

- Global variables defined in `public/index.html`:
  - GAMES, PLAYERS, API, uStats, userPhoto, ratingScores, _ratingParticipants, _ratingListingId, window._hasRatingBadge, and many top-level functions (navTo, switchTab, handleRegister, handleLogin, loadGamesFromAPI, etc.).
  - These are intentionally global for inline `onclick` attributes, but they increase risk of collisions when adding modules.

- Duplicate / conflicting function names (observed and partially fixed):
  - `openRatingModal` previously had two implementations (index-based vs participants-based). Fixed: legacy index-based removed; now uses `openRatingForListing(listingId)` + participant-based openRatingModal(participants).
  - `unlockBadge` / `showBadgePreview` existed as overlay-based and toast-based in different forms. Fixed: legacy overlay-based functions removed; toast-based handlers retained.

- Exposed helper functions that may collide with future modules:
  - `showToast`, `showBadgeToast`, `dismissBadgeToast` are global.
  - Many DOM helper functions (h, js, setErr, setFS) are global helpers.

- service-worker issues:
  - Fetch handler originally returned early for API requests leaving them unhandled. Fixed and enhanced to network-first with fallback.
  - Static assets caching used cache-first only; improved to stale-while-revalidate.

- server.js:
  - express-rate-limit was configured with an unsupported `validate` option (removed).
  - No request validation; added `express-validator` checks for key endpoints: /api/send-otp, /api/verify-otp, /api/resend-otp, /api/register, /api/login.

Actions taken (automatic fixes applied):

1. Removed duplicate/legacy rating/modal and badge overlay functions in `public/index.html` to avoid runtime collisions.
2. Fixed service-worker fetch handler (network-first for API + stale-while-revalidate for assets).
3. tightened rate limit options in `server.js` and added express-validator imports.
4. Added request validation middleware for OTP, register, login and resend endpoints.

Remaining recommendations (manual / next steps):

- Modularize `public/index.html` JavaScript into smaller module files (`main.js`, `ratings.js`, `badges.js`, `profile.js`) to avoid global namespace pollution. This requires updating inline HTML `onclick` attributes to call exported names (or attach module functions to `window` explicitly).
- Replace many inline `onclick` attributes with event listeners in JS modules to decouple HTML and JS.
- Add ESLint + Prettier to detect duplicate definitions and global leaks during development.
- Introduce unit/integration tests for API endpoints and end-to-end tests for critical flows.

If you want, I can:
- Continue and perform step-by-step modularization: first extract `ratings` and `badges` code into `public/js/ratings.js` and `public/js/badges.js`, update index.html to load modules, and ensure no duplicate global functions remain.
- Run a more thorough static scan (ESLint) to automatically find globals/duplicates — requires adding ESLint to project.


Report generated: automated/manual mixed scan. Contact me to proceed with modularization now.
