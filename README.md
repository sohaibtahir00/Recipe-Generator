# AI Recipe Generator

## Overview

An AI-powered recipe generator web application that creates personalized recipes based on available ingredients. Built as a portfolio project showcasing modern web development skills with React, TypeScript, and OpenAI integration.

## Purpose

- Help users create delicious recipes from ingredients they have at home
- Provide step-by-step cooking instructions with nutrition information
- Demonstrate full-stack development capabilities for portfolio/Upwork

## Current State

**Status**: Active Development - Advanced features implementation in progress
**Last Updated**: October 23, 2025 - Shopping list export feature complete

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Wouter (routing)
- **Backend**: Express.js, Node.js
- **AI Integration**: OpenAI Integrations (gpt-5)
- **Storage**: LocalStorage for favorites
- **UI Components**: shadcn/ui with Radix UI
- **Icons**: Lucide React

## Features Implemented

### Core Features

1. **Ingredient Input System** ✨ENHANCED

   - Smart comma-separated input: type multiple ingredients at once
   - Autocomplete auto-adds comma after selection for continuous entry
   - Visual chip display for added ingredients
   - Duplicate prevention (within input and against existing)
   - Autocomplete suggestions (max 8) while typing
   - Keyboard navigation support (Enter to add all, Arrow keys to navigate)
   - Clear all option

2. **Preferences & Filters** ✨ENHANCED

   - Dietary preferences (None, Vegetarian, Vegan, Gluten-Free, Keto, Paleo)
   - Cuisine types - 15 options (Any, Italian, Mexican, Asian, Mediterranean, American, Chinese, Japanese, Korean, Thai, Indian, Pakistani, French, Spanish, Middle Eastern)
   - Difficulty levels (Easy, Medium, Hard)
   - Cooking time slider (15min to 1+ hours)
   - Calorie range selector (200-2000 calories)

3. **Recipe Display**

   - Beautiful card layout with complete recipe details
   - Ingredients list with quantities
   - Numbered step-by-step instructions
   - Nutrition information (calories, protein, carbs, fat)
   - Chef's tips and variations
   - Action buttons: Save, Print, Share (with multiple options), Regenerate

4. **Multiple Recipe Generation** ✨ENHANCED

   - Generate 1-3 recipes at once with radio toggle
   - Side-by-side comparison view in responsive grid
   - Compact recipe cards for comparison mode
   - Individual save/regenerate for each recipe
   - Recipe sorting: Sort by calories or cooking time (low to high)

5. **Ingredient Substitution Suggestions** ✨ENHANCED

   - AI-powered ingredient alternatives with reasons
   - Show/Hide toggle for substitution UI
   - On-demand loading for each ingredient
   - Refresh button to regenerate alternatives
   - Considers dietary restrictions and cuisine context

6. **Shopping List Export** ✨ENHANCED

   - Create shopping lists from multiple favorite recipes
   - Smart categorization by ingredient type (Proteins, Vegetables, Fruits, Dairy & Eggs, Grains & Pasta, Spices & Seasonings, Oils & Condiments)
   - Automatic ingredient aggregation and deduplication
   - Checkable items with progress tracking
   - Shows which recipes need each ingredient
   - Export options: Copy to clipboard, download as text, download as JSON
   - Manage multiple shopping lists

7. **Favorites Management**

   - Save/unsave recipes to localStorage
   - Grid view of favorite recipes
   - Delete functionality
   - View full recipe details

8. **UI/UX Features**
   - Dark mode by default with toggle (persistent preference)
   - Fully responsive mobile-first design
   - Loading states with countdown timer and rotating cooking messages
   - Estimated time display based on recipe count (35s for 1 recipe, 67s for 3 recipes)
   - Modern sharing menu with multiple options (Copy, Email, SMS, WhatsApp, Twitter, Facebook)
   - Empty states with friendly messages
   - Toast notifications for user feedback
   - Food-themed color palette (orange primary, green secondary, warm brown accents)

### Design System

- **Colors**:
  - Primary: Coral/Orange (#FF6B6B in light, #FF8C42 in dark)
  - Secondary: Teal/Green for success states
  - Accent: Warm brown for badges and highlights
  - Background: Soft cream (light) / Deep navy (dark)
- **Typography**: Inter for body, Poppins for headings
- **Components**: Custom implementations following design guidelines

## Project Structure

**Two-Tier Architecture** - Frontend and backend are completely separated with no shared code:

```
├── client/                          # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── types/
│   │   │   └── schema.ts           # Frontend types and schemas
│   │   ├── components/
│   │   │   ├── header.tsx
│   │   │   ├── theme-toggle.tsx
│   │   │   ├── ingredient-input.tsx
│   │   │   ├── preferences-section.tsx
│   │   │   ├── recipe-display.tsx
│   │   │   ├── favorites-list.tsx
│   │   │   ├── loading-spinner.tsx
│   │   │   └── empty-state.tsx
│   │   ├── pages/
│   │   │   ├── home.tsx
│   │   │   ├── favorites.tsx
│   │   │   ├── shopping-list.tsx
│   │   │   └── not-found.tsx
│   │   ├── lib/
│   │   │   ├── theme-provider.tsx
│   │   │   └── queryClient.ts
│   │   └── App.tsx
├── server/                          # Backend (Express API)
│   ├── types/
│   │   └── schema.ts               # Backend types and schemas
│   ├── routes.ts                   # API endpoints
│   ├── storage.ts                  # In-memory storage
│   └── lib/
│       └── openai.ts               # OpenAI integration
├── shared/                          # LEGACY - Not actively used
│   └── schema.ts                   # Stub for Vite alias compatibility
└── design_guidelines.md
```

### Architecture Notes

- **Frontend types**: `client/src/types/schema.ts` (imported via `@/types/schema`)
- **Backend types**: `server/types/schema.ts` (imported via `./types/schema`)
- **No shared code**: Each tier maintains its own copy of types
- **Deployment**: Integrated (same origin) in development, can be deployed separately
- **API Communication**: Frontend uses `apiRequest` from `queryClient` to call backend

## API Integration

### OpenAI Configuration

- Model: gpt-5 (latest)
- Response format: JSON structured output
- Temperature: Default (creative but consistent)

### API Endpoints

- `POST /api/generate-recipe` - Generate 1-3 recipes from ingredients and preferences
- `POST /api/ingredient-substitution` - Get AI-powered ingredient alternatives with reasons

## User Preferences

- Theme preference stored in localStorage
- Favorite recipes stored in localStorage
- All data persists across sessions

## Recent Changes

- **October 24, 2025**: Organized for separate deployment ✅
  - **Deployment-ready structure**: Fully separated frontend and backend with independent configs
    - `client/`: Complete frontend app with own package.json, vite.config.ts, tsconfig.json
    - `server/`: Complete backend API with own package.json, tsconfig.json
    - Each folder is self-contained and deployment-ready
  - **Configuration files**: Moved all frontend configs (Tailwind, PostCSS, Vite, components.json) to client/
  - **Separate dependencies**: Frontend and backend have their own package.json with only needed deps
  - **Environment variable support**: API base URL configurable via VITE_API_URL
  - **CORS enabled**: Backend ready for cross-origin requests from deployed frontend
  - **Documentation**: Added README.md files with deployment guides for both tiers
  - **Examples**: .env.example files for both frontend and backend configuration
- **October 24, 2025**: Converted to two-tier architecture ✅
  - **Code separation**: Frontend and backend now have completely separated types
    - Frontend types: `client/src/types/schema.ts`
    - Backend types: `server/types/schema.ts`
    - No shared code between tiers (each maintains its own copy)
  - **Import updates**: All 7 frontend files and server/routes.ts updated to use tier-local types
  - **Architecture benefits**: Can deploy frontend and backend separately, clear separation of concerns
  - **Backward compatibility**: Legacy `shared/schema.ts` kept as stub for Vite alias (not actively used)
  - All features tested and working: recipe generation, favorites, shopping lists, sharing
- **October 24, 2025**: Modern share dropdown with shopping list integration ✅
  - **Modern share UI**: Completely redesigned share dropdown menu
    - Removed verbose "Share via" and "Share on" prefixes
    - Added colorful icon backgrounds for each platform (blue for email/Facebook, green for messaging/WhatsApp, etc.)
    - Improved spacing and padding for better touch targets
    - Consistent modern styling across all share options
  - **Shopping list sharing**: Added full share dropdown to shopping lists
    - Share options: Copy, Download as Text, Email, Message, WhatsApp, Twitter, Facebook
    - Removed "Download as JSON" option as requested
    - Unified sharing experience across recipes and shopping lists
  - All share options use native sharing URLs with proper toast feedback
- **October 24, 2025**: Enhanced sharing & performance improvements ✅
  - **Multi-platform sharing**: Share button now opens dropdown menu with 6 options
    - Copy to clipboard (original functionality)
    - Email (opens email client with recipe)
    - SMS/Message (opens messaging app)
    - WhatsApp (share directly on WhatsApp)
    - Twitter (tweet about the recipe)
    - Facebook (share on Facebook)
    - All options use native sharing URLs and work accordingly
- **October 24, 2025**: Performance & UX improvements ✅
  - **Speed boost**: Multiple recipe generation now ~29% faster using parallel API calls
    - Before: 3 recipes in ~94 seconds (one large sequential request)
    - After: 3 recipes in ~67 seconds (3 parallel requests)
  - **Countdown timer**: Shows estimated time remaining during recipe generation
    - Fun cooking messages that rotate every 3 seconds
    - Timer icon with real-time countdown (1m 7s format)
    - Adapts based on recipe count (35s, 50s, or 67s)
  - Default appearance set to dark mode for better initial experience
  - Added Pakistani cuisine to the 15 available cuisine options
  - Smart shopping list categorization (8 categories: Proteins, Vegetables, Fruits, Dairy & Eggs, Grains & Pasta, Spices & Seasonings, Oils & Condiments, Other)
  - Keyword-based ingredient categorization with clear section headers
- **October 23, 2025**: Enhanced ingredient input - Comma-separated with auto-complete flow ✅
  - Smart comma-separated input: type "chicken, rice, tomato" and add all at once
  - Autocomplete selections automatically append ", " for continuous entry
  - 2-layer duplicate prevention (within input + against existing ingredients)
  - Updated UX description to guide users on comma-separated entry
  - Supports both autocomplete-driven and manual typing workflows
- **October 23, 2025**: Mobile UX improvements - Header alignment and loading experience ✅
  - Fixed header navigation overflow on mobile devices
  - Responsive button text: abbreviated on mobile (Gen/Fav/List), full on desktop
  - Enhanced loading spinner with rotating cooking messages (changes every 3 seconds)
  - Removed duplicate circular loader for cleaner loading experience
  - 7 fun cooking-related messages during recipe generation
- **October 23, 2025**: Advanced recipe features - Autocomplete, Calorie Filter, Expanded Cuisines, and Sorting ✅
  - Ingredient autocomplete: Shows up to 8 suggestions while typing
  - Calorie range selector: 200-2000 calorie target for recipes
  - Expanded cuisine types: 14 options (added Chinese, Japanese, Korean, Thai, Indian, French, Spanish, Middle Eastern)
  - Recipe sorting: Sort multiple recipes by calories or cooking time (low to high)
  - Backend schema updated to support all new cuisine types
  - OpenAI prompt enhanced to target specific calorie ranges
- **October 23, 2025**: Enhanced ingredient substitution with selection feature ✅
  - "Use this" button on each substitute option
  - Select substitutes to replace ingredients in recipe
  - Substituted ingredients persist when saving to favorites
  - Works in both single and multiple recipe modes
- **October 23, 2025**: Improved shopping list organization ✅
  - Alphabetical sorting for easy browsing
  - Original ingredient text preserved (proper capitalization/quantities)
  - Clear recipe attribution for each ingredient
- **October 23, 2025**: Shopping list export feature complete ✅
  - Recipe selection dialog in favorites page
  - Ingredient aggregation and deduplication
  - Checkable items with progress tracking
  - Export to clipboard, text file, and JSON
- **October 23, 2025**: Multiple recipe generation (1-3 at once) with comparison view ✅
- **October 23, 2025**: Ingredient substitution suggestions with AI-powered alternatives ✅
- Backend OpenAI integration complete with retry/fallback logic
- Enhanced error handling for robust AI response parsing

## Next Steps

1. Recipe Rating System - Star ratings, reviews, and review list
2. Meal Planning Calendar - Week view with drag-and-drop recipe assignment
3. Deploy to production

## Development Notes

- Following schema-first development approach
- Emphasis on visual excellence and user experience
- Mobile-first responsive design
- Accessibility considerations throughout
- Print-friendly recipe layouts
