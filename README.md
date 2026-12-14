# Sentinel - Uptime Monitoring

A modern, lightweight uptime monitoring application built with Vue 3, Vite, and Supabase.

## Features

- **Real-time Monitoring** - Monitor HTTP endpoints with configurable intervals
- **Dashboard** - Overview of all monitors with status and uptime stats
- **Authentication** - Secure login with Supabase (Email/Password + OAuth)
- **OAuth Support** - Sign in with Google or GitHub
- **Response Time Tracking** - Track response times for each monitor
- **Health Checks** - Detailed health check history and analytics
- **Status Badges** - Visual indicators for monitor status (up/down/degraded)
- **Modern UI** - Built with Tailwind CSS for a clean, responsive interface

## Tech Stack

- **Frontend**: Vue 3, Vite, Tailwind CSS
- **Backend**: Supabase (Authentication & Database)
- **HTTP Client**: Axios
- **Charts**: Chart.js & Vue-ChartJS
- **Date Handling**: date-fns

## Setup

### Prerequisites

- Node.js >= 16
- npm or yarn
- Supabase account (free tier available at https://supabase.com)

### Installation

1. Clone the repository
```bash
cd sentinel
npm install
```

2. Create `.env` file with your Supabase credentials
```bash
cp .env.example .env
```

3. Add your Supabase URL and Anon Key to `.env`
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

4. Set up Supabase database tables (use the provided SQL schema)

5. Configure OAuth providers in Supabase:
   - Go to Authentication → Providers
   - Enable Google OAuth:
     - Create OAuth credentials at https://console.cloud.google.com
     - Add Authorized redirect URIs: `https://your-supabase-url/auth/v1/callback?provider=google`
   - Enable GitHub OAuth:
     - Create OAuth app at https://github.com/settings/developers
     - Add Authorization callback URL: `https://your-supabase-url/auth/v1/callback?provider=github`

### Development

```bash
npm run dev
```

Visit `http://localhost:5173`

### Build

```bash
npm run build
```

## Deploy to Vercel

The repo is ready for Vercel: `vercel.json` sets the Vite build and routes every page to `index.html` (needed for Vue Router), and `api/check.js` is a serverless function that runs uptime checks from the server.

1. Push this repository to GitHub (make sure `src/`, `api/` and `vercel.json` are committed; `.env` is ignored on purpose).
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository. The Vite preset is detected automatically.
3. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (the same values as your local `.env`; the key is under Supabase **Project Settings → API Keys** and starts with `sb_publishable_`. Never use the `sb_secret_` key here), then **Deploy**.
4. In Supabase, open **Authentication → URL Configuration**: set **Site URL** to your Vercel address (e.g. `https://sentinel-xyz.vercel.app`) and add it to **Redirect URLs**, so Google and GitHub sign-in return to the live site.

### Why the `/api/check` function?

Browsers block most cross-origin requests (CORS), so a check made from the dashboard page would report many healthy sites as down. On Vercel, the dashboard calls `/api/check?url=…`, which fetches the site server-side and returns only the status code and response time. It refuses private and internal addresses (localhost, 10.x, 192.168.x, cloud metadata, etc.) and does not follow redirects, so it can't be used to reach internal services. With `npm run dev`, where `/api` is not served, the dashboard falls back to a browser check and labels CORS-blocked results as such.

Checks run while the dashboard is open in a browser; there is no background scheduler.

## Usage

1. **Sign Up** - Create a new account
2. **Create Monitor** - Add a new monitor with URL and check interval
3. **View Dashboard** - See all monitors and their status
4. **Check Details** - Click on a monitor to see detailed stats
5. **Manual Check** - Click "Check Now" to manually trigger a check

## Project Structure

```
src/
├── pages/           # Vue page components
├── stores/          # State management (auth, monitors)
├── lib/             # Utilities (Supabase client)
├── App.vue          # Root component
├── main.js          # Entry point
├── router.js        # Vue Router configuration
└── style.css        # Global styles
```
## Screenshots

![Dashboard](./Screenshots/IMG-20251124-WA0003.jpg)
![Dashboard](./Screenshots/IMG-20251124-WA0004.jpg)
![Login](./Screenshots/IMG-20251124-WA0005.jpg)
![Adding site into the dashboard](./Screenshots/IMG-20251124-WA0006.jpg)
![ ](./Screenshots/IMG-20251124-WA0007.jpg)


