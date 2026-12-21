# KrishiHaat

A role-based farm-to-home harvest pre-order platform for Bangladesh, connecting verified farmer cooperatives directly with city buyers before harvest day. Built with Next.js 16 (App Router) and Express + MongoDB.

## Features

- **Bilingual interface (EN / BN):** Switch between English and Bangla across navigation, district names (all 64 districts), crop categories, batch statuses, and UI copy via `LanguageContext`.
- **Seasonal & district discovery:** Interactive six-season harvest wheel (`Grishmo`, `Borsha`, `Shorot`, `Hemonto`, `Sheet`, `Boshonto`) and district provenance showcase.
- **Harvest catalog (`/batches`):** URL-synced server-side search, filtering, sorting, and pagination (`limit=9`).
- **Pre-order & payments:** Interactive batch details with a signed-out pre-order preview, live subtotal and delivery calculation, atomic conditional inventory decrement, SSLCommerz sandbox checkout, and downloadable PDF invoices.
- **AI Haat Desk (`/ai-assistant`):** Server-side Google Gemini assistant (`POST /api/ai/assistant`) for crop questions, harvest picks, and storage advice.
- **Role-based dashboards:** Dedicated responsive dashboards for buyers (`user`), farmer cooperatives (`operator`), and administrators (`admin`), plus profile management with ImgBB photo uploads.

## Roles & Demo Accounts

The platform supports three roles (`user`, `operator`, and `admin`). After seeding the server database, you can sign in with:

| Role | Name | Email | Password | Organization / District |
| Admin | KrishiHaat Admin | `admin@krishihaat.com` | `Admin1234` | Dhaka |
| Operator | Rahim Uddin | `rahim@farm.com` | `Farm1234` | Barind Mango Growers, Rajshahi |
| Operator | Karim Mia | `karim@farm.com` | `Farm1234` | North Bengal Agro Co-op, Dinajpur |
| Buyer (`user`) | Nusrat Jahan | `buyer@krishihaat.com` | `Buyer1234` | Dhaka |

## Tech Stack

**Client (`krishihaat-client`)**
- Next.js 16 (App Router, Turbopack) & TypeScript
- Tailwind CSS v4, shadcn/ui, Framer Motion, lucide-react
- ImgBB client-side image upload helper
- Client-side PDF invoice generation

**Server (`krishihaat-server`)**
- Node.js & Express
- MongoDB & Mongoose (5 collections: `users`, `crops`, `batches`, `orders`, `payments`)
- Better Auth / JWT Bearer authentication with role-based middleware
- SSLCommerz sandbox payment gateway
- Google Gemini AI (`gemini-3.5-flash-lite`)

## Project Structure

### Client (`krishihaat-client`)

src/
├── app/
│   ├── (public)/
│   │   ├── ai-assistant/     # Single-column Gemini Haat Desk
│   │   ├── batches/          # Catalog & [id] batch details
│   │   ├── login/
│   │   ├── payment/
│   │   ├── register/
│   │   ├── layout.tsx
│   │   └── page.tsx          # Homepage
│   ├── dashboard/
│   │   ├── admin/            # Crops, users, batches, transactions
│   │   ├── operator/         # Add batch, my batches, edit batch
│   │   ├── profile/          # Account & avatar management
│   │   ├── user/             # Orders, payments, reviews
│   │   └── layout.tsx
│   ├── globals.css
│   ├── layout.tsx
│   ├── loading.tsx
│   └── not-found.tsx
├── components/
│   ├── batches/
│   ├── dashboard/
│   ├── home/
│   ├── layout/               # Navbar.tsx, Footer.tsx
│   └── ui/                   # shadcn/ui components
├── context/
│   ├── AuthContext.tsx
│   └── LanguageContext.tsx
└── lib/
    ├── api.ts
    ├── auth-client.ts
    ├── districts.ts
    ├── imgbb.ts
    ├── invoicePdf.ts
    └── utils.ts
```

### Server (`krishihaat-server`)

src/
├── config/
├── middlewares/
├── modules/
│   ├── ai/
│   ├── auth/
│   ├── batch/
│   ├── crop/
│   ├── order/
│   ├── payment/
│   ├── stats/
│   └── user/
├── utils/
├── app.js
└── server.js
```

## Crop Categories

`Fruit` · `Vegetable` · `Rice & Grain` · `Fish` · `Honey & Dairy` · `Spice`

## Local Setup

### 1. Server (`krishihaat-server`)

```bash
git clone (https://github.com/suhaexe/krishihaat-server.git)
cd krishihaat-server
npm install
```

Create a `.env` file in `krishihaat-server/` with your own values:

- `MONGO_URI` — MongoDB connection string
- `GEMINI_API_KEY` — Google Gemini API key
- `GEMINI_MODEL` — `gemini-3.5-flash-lite`
- SSLCommerz sandbox store credentials & callback URLs
- Allowed CORS origins and JWT / auth secret values used by your server config

Start the server:

```bash
npm run dev
```

### 2. Client (`krishihaat-client`)

```bash
git clone (https://github.com/suhaexe/krishihaat-client.git)
cd krishihaat-client
npm install
```

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm start
```

## License

© 2026 KrishiHaat. All rights reserved.
