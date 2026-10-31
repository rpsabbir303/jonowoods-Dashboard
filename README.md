# 🧘‍♀️ Yoga With Jen – Admin Dashboard

A comprehensive, enterprise-grade administrative dashboard and content management system (CMS) built for the **Yoga With Jen** streaming platform. This dashboard enables administrators to manage video streaming libraries, handle subscription packages, track user engagement, broadcast push notifications, inspect real-time server health, and monitor analytics.

---

## 🚀 Key Features

### 🎬 Video & Streaming Management
- **Resumable Tus Uploads**: Direct chunked video uploading via Tus protocol (`tus-js-client`) integrated with Bunny.net Video Stream & Storage.
- **Hierarchical Content Catalog**: Manage master categories, sub-categories, playlists, and standalone courses.
- **Daily Content & Programs**: Schedule and publish Daily Videos, Daily Inspirations, and Multi-Day Yoga Challenges.
- **Interactive Video Player**: Embedded high-performance universal video player for previewing media assets.

### 👥 User, Subscription & Sales Management
- **User & Order Management**: Comprehensive user directories, order history, and account activity tracking.
- **Subscription Packages**: Configure tiers, pricing, renewal terms, and monitor active subscribers.
- **Role-Based Access Control (RBAC)**: Secure access restricted to verified `ADMIN` and `SUPER_ADMIN` roles with JWT decoding and auto-expiration checks.
- **Sales Reps & Retailer Management**: Track partner retailers, sales representative accounts, and sales pipelines.
- **Quotation Management**: Process and respond to user and enterprise quotation requests.

### 🔔 Engagement & Real-Time Communications
- **Push Notification Center**: Compose, schedule, and broadcast push notifications to mobile and web app users.
- **Live Notifications via Socket.IO**: Real-time administrative notifications and system alerts without manual page refreshes.
- **Personalized Greeting Messages**: Dynamic greeting messages configured for user home screens.
- **Leaderboard System**: Community ranking, streaks, and gamification tracking.

### ⚙️ System Administration & Localization
- **Server Health Monitoring**: Live server telemetry, memory usage, CPU load, and uptime diagnostics.
- **Multi-Language Support (i18n)**: Instant localized interface switching between English (`en`) and Spanish (`es`) using `i18next`.
- **Content Management Pages**: In-app rich text editing (powered by Jodit) for Privacy Policy, Terms & Conditions, and About Us pages.

---

## 🛠️ Technology Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend Framework** | [React 18](https://react.dev/) with [Vite](https://vitejs.dev/) |
| **State & API Layer** | [Redux Toolkit](https://redux-toolkit.js.org/) & RTK Query |
| **Routing** | [React Router DOM v6](https://reactrouter.com/) |
| **UI Components & Styling** | [Ant Design (AntD)](https://ant.design/), [Tailwind CSS](https://tailwindcss.com/) |
| **Icons & Media** | [Lucide React](https://lucide.dev/), [React Icons](https://react-icons.github.io/react-icons/) |
| **Charts & Analytics** | [Chart.js](https://www.chartjs.org/), [Recharts](https://recharts.org/) |
| **Real-time Engine** | [Socket.IO Client](https://socket.io/) |
| **Localization (i18n)** | [i18next](https://www.i18next.com/) & `react-i18next` |
| **Video Upload & Encoding** | [Tus-js-client](https://github.com/tus/tus-js-client), `@ffmpeg/ffmpeg`, Bunny.net Stream |
| **Rich Text Editor** | [Jodit React](https://xdsoft.net/jodit/) |
| **Feedback & Dialogs** | [React Hot Toast](https://react-hot-toast.com/), [SweetAlert2](https://sweetalert2.github.io/) |

---

## 📂 Project Structure

```text
jonowoods-dashboard/
├── public/                 # Static assets and favicons
├── src/
│   ├── assets/             # Branding icons, vector illustrations, background media
│   ├── components/         # Modular feature components
│   │   ├── CategoryVideo/        # Category management modals & tables
│   │   ├── SalesRepsManagement/  # Sales representatives & sub-category links
│   │   ├── comingSoon/           # Coming soon & inspiration media
│   │   ├── common/               # Reusable buttons, inputs, image URL helpers
│   │   ├── contactus/            # Inquiries & contact management
│   │   ├── createPost/           # Community post & media forms
│   │   ├── home/                 # Dashboard summary cards & charts
│   │   ├── loginCredentials/     # Admin credentials & backup admins
│   │   ├── orderManagement/      # User orders and subscription tables
│   │   ├── quotation/            # Quotation submissions & statuses
│   │   ├── retailerManagement/   # Retailer portals & course management
│   │   ├── serverHealth/         # Server telemetry widgets
│   │   ├── subscriptionmanagement/# Package tiers & user subscriptions
│   │   ├── todayVideos/          # Challenges & daily video management
│   │   └── videoManagement/      # Video upload modals (Tus/Bunny) & catalogs
│   ├── hooks/              # Custom React hooks
│   ├── Layout/             # Master layout wrappers (Main dashboard layout & Auth layout)
│   ├── Pages/              # Route views
│   │   ├── Auth/           # Login, OTP verification, Password recovery
│   │   └── Dashboard/      # Analytics, Leaderboard, Server Health, Notifications
│   ├── provider/           # Context providers (User context, theme config)
│   ├── redux/              # Redux Toolkit store, RTK Query API slices
│   ├── routes/             # Route configurations & ProtectedRoute guards
│   ├── Translation/        # JSON translation files (English & Spanish)
│   ├── App.jsx             # Main Router provider wrapper
│   ├── main.jsx            # Application entry point with AntD Theme & i18n
│   └── index.css           # Global stylesheet & Tailwind directives
├── .env.example            # Sample environment variables
├── vite.config.js          # Vite bundler configuration
└── package.json            # Dependencies and scripts
```

---

## ⚙️ Environment Variables Setup

Create a `.env` or `.env.local` file in the root directory and configure the following variables:

```env
# Backend API Endpoints
VITE_BASE_URL=http://localhost:5000
VITE_BASE_LIVE_URL=backend base url
VITE_IS_PRODUCTION=false

# Bunny CDN Storage & Streaming Credentials
VITE_STORAGE_ZONE=yoga-with-jen-app-storage
VITE_STORAGE_PULL_ZONE=yoga-with-jen-storage-pull-zone.b-cdn.net
VITE_STORAGE_API_KEY=your_storage_api_key_here
VITE_STREAM_API_KEY=your_stream_api_key_here
VITE_STREAM_LIBRARY_ID=your_bunny_stream_library_id

# Dev Server Configuration (Optional)
VITE_DEV_HOST=localhost
```

> ⚠️ **Security Notice:** For production deployments, ensure sensitive CDN Master Access Keys are handled through backend proxy endpoints rather than exposed on client-side bundles.

---

## 📦 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or later recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### 1. Installation
Clone the repository and install project dependencies:
```bash
git clone https://github.com/jonowoods/dashboard-yoga-with-jen.git
cd dashboard-yoga-with-jen
npm install
```

### 2. Run Locally in Development Mode
Start the Vite development server:
```bash
npm run dev
```
The application will launch at `http://localhost:3007` (or your configured port).

### 3. Production Build
To create an optimized production bundle:
```bash
npm run build
```
The compiled output will be generated in the `dist/` directory.

### 4. Preview Production Build
Preview the generated production build locally:
```bash
npm run preview
```

---

## 🔒 Authentication & Role Protection

The dashboard enforces role-based route security via [ProtectedRoute.jsx](file:///d:/projects/jonowoods-dashboard/src/routes/ProtectedRoute.jsx):
- Decoding JWT stored in `localStorage`.
- Verifying token expiry (`decoded.exp < currentTime`).
- Authorizing only users with `ADMIN` or `SUPER_ADMIN` privileges.
- Unauthenticated or unauthorized users are automatically redirected to `/auth/login`.

---

## 🤝 Contribution & License

- **Repository**: [jonowoods/dashboard-yoga-with-jen](https://github.com/jonowoods/dashboard-yoga-with-jen.git)
- **Organization**: Yoga With Jen / Jono Woods
- **License**: Private & Proprietary. All rights reserved.
