# E-commerce App

A modern, full-featured e-commerce application built with Next.js and Sanity CMS.

## Tech Stack

- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type-safe development
- **Sanity CMS** - Headless CMS for product management
- **Zustand** - Lightweight state management
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - UI component library

## Features

### Product Management

- Browse products with images and details
- Product search and filtering
- Real-time stock tracking
- Product categories

### Shopping Cart

- Add/remove items
- Automatic stock validation
- Persistent cart (localStorage)
- Real-time quantity updates
- Toast notifications

### User Experience

- Responsive design
- Image optimization
- Fast page loads
- SEO friendly

## Getting Started

### Prerequisites

- Node.js 18+
- npm/yarn/pnpm
- Sanity account

### Installation

1. Clone the repository

```bash
git clone <your-repo-url>
cd <project-name>
```

2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Set up environment variables

```bash
cp .env.example .env.local
```

Add the following variables:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2024-01-01
SANITY_API_TOKEN=your_api_token
```

4. Run the development server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/                  # Next.js app directory
│   ├── (routes)/        # Route groups
│   └── api/             # API routes
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   └── ...             # Custom components
├── sanity/             # Sanity configuration
│   ├── lib/            # Sanity utilities
│   └── schemas/        # Content schemas
├── stores/             # Zustand stores
│   └── cart.store.ts   # Cart state management
├── public/             # Static assets
└── sanity.types.ts     # Generated Sanity types
```

## Sanity CMS Setup

### Schema Structure

Configure your Sanity schemas for:

- Products (name, description, price, stock, images)
- Categories
- Orders (optional)

### Running Sanity Studio

```bash
npm run sanity
```

Access Studio at [http://localhost:3333](http://localhost:3333)

## Key Features Implementation

### Cart with Stock Validation

```typescript
import useCartStore from '@/stores/cart.store'

const { addItem, removeItem, getTotalPrice } = useCartStore()

// Add item with stock check
const success = addItem(product)
if (!success) {
  // Handle out of stock
}
```

### Product Queries

Products are fetched using GROQ queries from Sanity:

- `GET_PRODUCTS_QUERY` - List all products
- `GET_PRODUCT_QUERY` - Single product details

## Environment Variables

| Variable                         | Description                           |
| -------------------------------- | ------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`  | Your Sanity project ID                |
| `NEXT_PUBLIC_SANITY_DATASET`     | Dataset name (production/development) |
| `NEXT_PUBLIC_SANITY_API_VERSION` | API version (YYYY-MM-DD)              |
| `SANITY_API_TOKEN`               | API token for authenticated requests  |

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

Build the production app:

```bash
npm run build
npm start
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run sanity` - Start Sanity Studio

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
