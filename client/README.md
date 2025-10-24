# AI Recipe Generator - Frontend

React + TypeScript frontend for the AI Recipe Generator application.

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React + React Icons

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

```bash
cd client
npm install
```

### Development

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

### Environment Variables

Create a `.env` file in the `client/` directory:

```env
# Backend API URL (adjust for your deployment)
VITE_API_URL=http://localhost:3000
```

### Build for Production

```bash
npm run build
```

The build output will be in `client/dist/`

## Deployment

### Vercel (Recommended for Frontend)

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Set environment variables in Vercel dashboard:
   - `VITE_API_URL`: Your backend API URL

### Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Set environment variable `VITE_API_URL`

### Other Static Hosts

Any static hosting service works:
- GitHub Pages
- Cloudflare Pages
- AWS S3 + CloudFront
- Firebase Hosting

Just run `npm run build` and upload the `dist/` folder.

## Project Structure

```
client/
├── src/
│   ├── components/     # React components
│   ├── pages/          # Page components
│   ├── lib/            # Utilities and helpers
│   ├── types/          # TypeScript types
│   └── hooks/          # Custom React hooks
├── public/             # Static assets
└── index.html          # HTML template
```

## Features

- Recipe generation with AI
- Multiple recipe comparison
- Ingredient substitutions
- Favorites management
- Shopping list creation
- Modern share functionality
- Dark mode support
- Fully responsive design
