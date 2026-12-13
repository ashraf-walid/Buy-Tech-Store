# Buy Tech Store

**Live store:** https://buy-tech-store.vercel.app

Buy Tech Store is an Arabic RTL e-commerce application for laptops and computer devices. It includes a customer storefront, product discovery, cart and checkout flows, order management, coupons, and an administration dashboard.

## Features

- Arabic RTL storefront with responsive product, category, search, and filtering pages
- Product details, cart, checkout, order confirmation, and cash-on-delivery flow
- Customer account pages and authentication with Clerk
- Admin dashboard for products, orders, users, coupons, and store content
- MongoDB-backed products, orders, users, coupons, newsletter, and contact data
- Cloudinary image upload and management
- Coupons, sale products, FAQ/help pages, policies, and WhatsApp contact integration
- SEO metadata and performance-oriented Next.js rendering

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| State | Zustand |
| Database | MongoDB with Mongoose |
| Authentication | Clerk, with JWT-based admin checks where used |
| Media | Cloudinary |
| Deployment | Vercel for the public storefront |

## Run locally

```bash
git clone https://github.com/ashraf-walid/Buy-Tech-Store.git
cd Buy-Tech-Store
npm install
npm run dev
```

Create `.env.local` with your own service credentials:

```env
MONGODB_URI=
JWT_SECRET=
ADMINS=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER=
```

Clerk also requires its standard publishable and secret keys in the deployment environment.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # production server
npm run lint    # ESLint
```

## Load testing

The repository includes Locust scripts and notes from a December 2025 load test: 50 concurrent users for more than five minutes, 2,691 requests, 0.15% failure rate, and a 110 ms median response time in that test environment. See `LOCUST_SETUP.md` and `PERFORMANCE_TIPS.md` for the setup and context.

## Author

**Ashraf Elgezery** — Full-Stack Developer

- Portfolio: https://ashraf-portfolio-seven.vercel.app
- GitHub: https://github.com/ashraf-walid
- Email: ashrafelgezery2014@gmail.com
