<div align="center">

<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

  <h1>SetRates</h1>

  <p>A modern web application with Vercel Web Analytics integration.</p>

</div>

## Getting Started

This project is built with Next.js and includes Vercel Web Analytics for tracking visitor data and page views.

### Prerequisites

- Node.js 18+ or Bun
- pnpm, npm, yarn, or bun package manager
- A Vercel account (for deployment and analytics)

### Installation

1. Clone the repository
2. Install dependencies:

```bash
pnpm install
# or
npm install
# or
yarn install
# or
bun install
```

### Development

Run the development server:

```bash
pnpm dev
# or
npm run dev
# or
yarn dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### Building for Production

Build the application:

```bash
pnpm build
# or
npm run build
# or
yarn build
# or
bun build
```

Start the production server:

```bash
pnpm start
# or
npm start
# or
yarn start
# or
bun start
```

## Vercel Web Analytics

This project is configured with Vercel Web Analytics to track visitor behavior and page views. The analytics component is integrated into the root layout and will automatically track page views when deployed to Vercel.

### Key Features

- 📊 Automatic page view tracking
- 🚀 Seamless Next.js integration
- 🔍 Real-time analytics dashboard on Vercel
- 📈 Custom event tracking support

### Setup Instructions

For detailed setup and configuration instructions for Vercel Web Analytics, see [VERCEL_ANALYTICS_GUIDE.md](./docs/VERCEL_ANALYTICS_GUIDE.md).

#### Quick Start

1. Enable Web Analytics in your Vercel project dashboard
2. The `@vercel/analytics` package is already installed
3. The `Analytics` component is integrated in `app/layout.tsx`
4. Deploy to Vercel and start tracking!

```tsx
// Analytics is automatically included in app/layout.tsx
import { Analytics } from "@vercel/analytics/next";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### View Your Analytics

Once deployed to Vercel, view your analytics data in the [Vercel Dashboard](https://vercel.com/dashboard) under the Analytics tab.

## Documentation

- [Vercel Web Analytics Guide](./docs/VERCEL_ANALYTICS_GUIDE.md) - Comprehensive setup guide for different frameworks
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Documentation](https://vercel.com/docs)
