# Telikom Selfcare Next.js migration

This branch starts the Next.js project in the existing repository. The original index.html is retained unchanged for HTMLPreview. The two approved concepts are available at /raggiana and /wantok. The initial Next.js route shell embeds the existing interactive dashboards while the shared screens are migrated to native React components.

## Build
npm install
npm run build
npm start

## Scope (not yet implemented in the new Next.js UI)
Use the 8 December 2026 Telikom Self-Care Customer Flows as the functional reference: overview/usage, sign-in, registration/recovery, link/switch/unlink services, profile/appearance, plan catalogue/purchase, recharge-and-return, card/BSP Pay, voucher, Loan Me, GetPawa, credit transfer, billing, statements, activity/receipts, declined/pending payments, validation/offline handling, help centre/TeliBot. Use simulated accounts and transactions only, shared state and components across the two themes. Preserve the official logo, approved Telikom blues, and existing homepage artwork. No real payment, OTP, customer account, or electricity token integration.
