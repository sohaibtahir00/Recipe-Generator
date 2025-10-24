# AI Recipe Generator - Backend

Express.js API server for the AI Recipe Generator application.

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **AI Integration**: OpenAI (gpt-5)
- **Validation**: Zod
- **CORS**: Enabled for frontend access

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- OpenAI API key

### Installation

```bash
cd server
npm install
```

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Server Configuration
NODE_ENV=production
PORT=3000

# Frontend URL for CORS
FRONTEND_URL=https://your-frontend-domain.com

# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key-here
```

### Development

```bash
npm run dev
```

The API will start on `http://localhost:3000`

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

## API Endpoints

### Recipe Generation
```
POST /api/generate-recipe
```

Request body:
```json
{
  "ingredients": ["chicken", "rice", "tomato"],
  "dietary": "None",
  "cuisine": "Any",
  "difficulty": "Easy",
  "cookingTime": 30,
  "calorieRange": 1200,
  "count": 1
}
```

### Ingredient Substitution
```
POST /api/ingredient-substitution
```

Request body:
```json
{
  "ingredient": "chicken",
  "dietary": "Vegan",
  "cuisine": "Italian"
}
```

### Health Check
```
GET /health
```

## Deployment

### Railway (Recommended)

1. Install Railway CLI: `npm i -g @railway/cli`
2. Run: `railway init`
3. Deploy: `railway up`
4. Set environment variables in Railway dashboard

### Render

1. Connect your repository
2. Build command: `npm run build`
3. Start command: `npm start`
4. Set environment variables

### Heroku

```bash
heroku create your-app-name
heroku config:set OPENAI_API_KEY=your-key
heroku config:set FRONTEND_URL=https://your-frontend.com
git push heroku main
```

### Fly.io

```bash
fly launch
fly secrets set OPENAI_API_KEY=your-key
fly secrets set FRONTEND_URL=https://your-frontend.com
fly deploy
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Project Structure

```
server/
├── types/              # TypeScript types and schemas
├── lib/                # Utilities (OpenAI integration)
├── index.ts            # Server entry point
├── routes.ts           # API routes
└── storage.ts          # In-memory storage interface
```

## Security Notes

- Never commit `.env` file
- Keep `OPENAI_API_KEY` secret
- Configure CORS properly for production
- Use environment variables for all sensitive data
