This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Admin panel

The store admin lives at `/admin`. It includes:

- Dashboard with revenue, orders, customers, low stock, best sellers, and order pipeline
- Product management: create, edit, publish/unpublish, stock control, and delete
- Orders: search, filter by status, inspect details, and update fulfilment status
- Customers: search, see order history and lifetime spend, and block/unblock accounts
- Settings: WhatsApp click-to-chat and optional WhatsApp Cloud API automation

### WhatsApp ordering

The storefront and cart are wired to WhatsApp:

- Product cards and the cart collect items in a browser cart.
- “Order on WhatsApp” saves a `pending` order in the admin, reduces stock,
  updates the customer record, and opens WhatsApp with the order details
  prefilled.
- A floating chat button appears on the storefront once a number is configured.
- Orders created this way are recorded with source `whatsapp`.

Set the business number at `/admin/settings`. Use international format with
digits only, for example `254712345678`. WhatsApp ordering stays hidden until a
number is saved.

#### Optional Cloud API

The settings page can also connect Meta’s WhatsApp Cloud API:

1. Create a WhatsApp Business app in Meta and get the phone number ID and a
   permanent access token.
2. Add the access token, phone number ID, app secret, and a random webhook
   verify token in `/admin/settings`, then enable the Cloud API.
3. In Meta, subscribe the webhook to
   `https://your-domain.com/api/whatsapp/webhook` using the same verify token.
4. Turn on order-created and/or status-change notifications.

Secrets are stored server-side in `data/store.json` and are masked in the admin
UI. Leave a secret field blank when saving to keep the existing value.

> Meta only allows free-form messages inside the 24-hour customer service
> window. Outside that window, business-initiated updates such as status
> notifications need an approved template.

If the Cloud API is not configured, or a send fails, the storefront order and
admin status updates still work normally.

### Login

If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are not set, development uses:

```text
Email:    admin@sixthsense.com
Password: admin123
```

Copy `.env.example` to `.env.local` and set strong credentials before deploying.
`ADMIN_SESSION_SECRET` should be a long random string.

### Data storage

Admin data is stored in `data/store.json`, which is created with demo products,
orders, and customers on first use. The file is gitignored so local changes are
not committed.

This file-backed store is intended for local use or a server with a persistent
disk. Before deploying to a serverless host such as Vercel, move the store to a
managed database. The public products page reads from the same store, so product
changes appear in the shop immediately.

> The seeded orders and customers are demo data. New WhatsApp orders are added
> to the same store, so storefront and cart activity appears in the admin
> automatically.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
