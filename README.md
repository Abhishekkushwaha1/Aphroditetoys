# Aphrodite Toys - Next.js E-commerce with Ecwid Integration

A modern e-commerce website built with Next.js 14, TypeScript, and Tailwind CSS, integrated with Ecwid for product management and shopping cart functionality.

## Features

- 🛍️ **Ecwid Integration**: Full integration with Ecwid API for products, categories, and cart management
- 🏷️ **Category Management**: Dynamic category navigation based on your Ecwid store structure  
- 🛒 **Shopping Cart**: Add to cart, buy now, and checkout functionality
- 📱 **Responsive Design**: Mobile-first design with Tailwind CSS
- 🔍 **Search Functionality**: Search products across categories
- ⚡ **Performance**: Built with Next.js 14 App Router for optimal performance
- 🎨 **Modern UI/UX**: Clean, professional design suitable for adult products

## Category Structure

Based on your Ecwid store, the site supports categories like:
- Solo Play (879 products)
- Couple's Connection (122 products)
- Queer & Proud (83 products)
- Backdoor Adventures (138 products)
- Fantasy & Roleplay (42 products)
- Pleasure Essentials (79 products)

## Getting Started

### Prerequisites

- Node.js 18+ 
- An Ecwid store with products and categories set up
- Ecwid API credentials

### Installation

1. **Clone and install dependencies:**
```bash
cd Aphroditetoys
npm install
```

2. **Configure Ecwid credentials:**
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_ECWID_STORE_ID=your_store_id_here
NEXT_PUBLIC_ECWID_PUBLIC_TOKEN=your_public_token_here
```

3. **Get your Ecwid credentials:**
   - **Store ID**: Found in your Ecwid control panel URL: `https://my.ecwid.com/cp/CP.html#store-id`
   - **Public Token**: Generate in Ecwid Control Panel → Apps → API → Create custom app → Generate Public token

4. **Run the development server:**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your store!

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   └── page.tsx        # Home page with categories and products
├── components/         # React components
│   ├── CategoryNavigation.tsx  # Category filtering and display
│   ├── ProductCard.tsx         # Product cards with buy/cart buttons
│   ├── ShoppingCart.tsx        # Cart drawer and icon
│   └── Layout.tsx              # Header and footer
├── lib/                # Utilities and API integration
│   ├── ecwid.ts        # Ecwid API client and types
│   └── ecwid-cart.ts   # Shopping cart integration
└── .env.local          # Environment variables (not in repo)
```

## Key Components

### 🛒 Shopping Cart Integration
- **Add to Cart**: Directly adds products to Ecwid cart
- **Buy Now**: Adds product and redirects to checkout  
- **Cart Management**: Real-time cart updates and display
- **Checkout**: Integrates with Ecwid's secure checkout process

### 🏷️ Category Management
- Dynamic category loading from your Ecwid store
- Product filtering by category
- Category-based navigation
- Product count display per category

### 🔍 Product Features
- Product cards with images, pricing, and actions
- Sale price and discount calculations
- Stock status indicators
- Product search across all categories
- Responsive image handling

## E-commerce Platform Setup

**Ecwid** is the recommended e-commerce platform because:

1. **Easy Integration**: Robust API with cart management
2. **Secure Payments**: PCI-compliant payment processing
3. **Inventory Management**: Real-time stock tracking
4. **Order Management**: Complete order lifecycle management
5. **Multi-currency**: International sales support
6. **Mobile Apps**: Manage store from mobile devices

### Alternative Platforms
If you prefer other platforms, the architecture supports:
- **Shopify** (with Storefront API)
- **WooCommerce** (with REST API)
- **BigCommerce** (with Storefront API)
- **Medusa.js** (open-source alternative)

## Customization

### Adding New Components
```tsx
// Example: Custom product filter
import { EcwidProduct } from '@/lib/ecwid';

export function ProductFilter({ onFilter }: { onFilter: (products: EcwidProduct[]) => void }) {
  // Your filter logic
}
```

### Styling
The project uses Tailwind CSS. Key color scheme:
- Primary: Pink/Rose tones (`pink-500`, `pink-600`)
- Secondary: Purple accents (`purple-600`)
- Neutral: Gray scale (`gray-50`, `gray-900`)

### Environment Variables
```env
# Required
NEXT_PUBLIC_ECWID_STORE_ID=your_store_id
NEXT_PUBLIC_ECWID_PUBLIC_TOKEN=your_public_token

# Optional
ECWID_SECRET_TOKEN=your_secret_token  # For admin operations
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## Deployment

### Vercel (Recommended)
```bash
npm run build
# Deploy to Vercel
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

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production  
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### TypeScript
The project uses strict TypeScript with proper types for:
- Ecwid API responses
- Product and category data
- Shopping cart state
- Component props

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues with:
- **Ecwid Integration**: Check API credentials and store settings
- **Build Errors**: Ensure all dependencies are installed
- **TypeScript**: Check type definitions in `/lib` folder

## Legal Notice

This template is designed for adult product e-commerce. Ensure compliance with:
- Age verification requirements
- Adult content regulations in your jurisdiction  
- Payment processor terms of service
- Shipping and privacy laws
