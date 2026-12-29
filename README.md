# TheZeroes — QR Ordering & Restaurant Platform

Multi-tenant QR ordering, hotel room service, kitchen display (KDS), waiter & runner alerts, cashier POS, and hospitality management platform — designed for cloud hosting and offline-first Local Store Hub (LAN) operation.

## Platforms
- **Web & PWA** — Zero-app browser ordering for guests and staff dashboards
- **Desktop** — Windows (`.exe`) and macOS (`.dmg`) via Electron
- **Mobile** — Android (`.apk`) via Capacitor

## Run Locally

**Prerequisites:** Node.js 20+

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure your environment variables (database, auth, email, and optional AI menu assistant key).
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
