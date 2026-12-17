# Quickeee — Sneakers & Streetwear Store

A responsive five-step shopping experience built for the Quickeee Software Development Intern engineering assignment.

## Stack
- React 18
- Vite
- JavaScript
- CSS
- Lucide React icons
- LocalStorage for bag persistence

## Run locally
1. Install Node.js (18+ recommended).
2. Open this folder in a terminal.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the local URL printed by Vite (usually http://localhost:5173).

## Build for production
```bash
npm run build
npm run preview
```

## Implemented assignment requirements
- Product listing with 12 products, category filters, search, sorting, variant selection and live bag count.
- Bag with quantity stepper, remove action, price breakdown, free delivery threshold and empty state.
- Five coupons with minimum order rules, flat and percentage discounts, manual code validation and one active coupon.
- Checkout with editable mocked address, UPI ID validation, card field validation, net banking, and COD under ₹5,000.
- Mock payment processing state, double-submit prevention, order confirmation and receipt.
- Bag persists through refresh using LocalStorage.
- Responsive layout, visible focus styles, semantic labels and reduced-motion support.

## Before submission
- Replace `Your Name` in the footer with your name.
- Review and personalize the UI and code so you can explain every part in the engineering review.
- Create a public GitHub repository and commit your work regularly.
- Deploy the web build to Vercel or Netlify.
- Record a 1–2 minute walkthrough and capture all five screens on mobile and desktop.

## Demo notes
All products and payments are mock data. Do not enter real card information. The card form only validates field formats locally and no payment gateway is connected.
