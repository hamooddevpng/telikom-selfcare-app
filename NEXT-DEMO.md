# Telikom Self-Care web demo
One Next.js application on `/raggiana` and `/wantok`, with common screens, browser-local fixtures, and distinct blue artwork. The older HTML demo remains available separately under `/legacy`.

## Run and release
Use Node 22 or newer. Run `npm ci`, then `npm run build` and `npm start`. The build runs transaction and startup regression tests first and rejects prerendered routes that lack their visible dashboard markup. These checks are not substitutes for checking click behavior.

On each release, open both deployed URLs, confirm the named dashboard and artwork are visible, change active service, and open Recharge. Use the December customer-flow PDF as a reference with reset fixtures on both variants. Skip the deferred Billing and Statements flows (pages 16–17), and use the current web controls for linking, signing in, plan selection, and Help. Android share and dialer checks are separate. Use a phone-width viewport before sharing the links. No hourly polling is needed. If either browser route fails, do not report readiness.

The simulator never sends SMS, makes a payment, creates a real account, or issues a GetPawa token. Android sharing and dialer behavior are outside the browser demo. Login: sample numbers starting 700000, demo code 123456 or displayed password. My account → Test settings enables declines, pending, offline, and reset.

## Android demo

The fullscreen Android WebView lives in [android/](android/README.md). It uses
the same deployed pages and demo data flows, with Android Back, retry, and
receipt export handled in the wrapper. It is an installable demo, not a
production app or an offline copy of the site.

## Interface regression check

The two original concepts are the visual baseline. The application uses the
same Telikom logo, Instrument Sans, reference artwork, balance cards and blue
sheets. Phone uses fixed bottom navigation; desktop uses a left sidebar and a
wide dashboard with balance and quick actions side by side. Recharge is a standalone three-step page on phone and desktop, with its app navigation visible. The five
Recharge options use full-bleed vector artwork and glyphs. The selected
service illustration stays with the transaction through Review and Receipt.

Direct access screens are available under each concept at `/sign-in` and
`/sign-up`. The demo dashboard links still open directly; choose Sign out under
My account to preview sign-in from within the app. These forms verify only
sample credentials and change browser-local data.

With the build served locally, run `node tests/browser-layout.cjs` with
`playwright-core` and Chromium available. The suite covers both variants at
360, 390, 1024 and 1440 pixels, checking artwork, navigation, Recharge, back/edit,
receipts, and the monthly-plan return. Also run `node tests/browser-auth.cjs`
for sign-in and sign-up at the same widths. Use `DEMO_BASE` to verify the
deployed URLs, and `SCREEN_OUT` to save screenshots at 390 and 1440 pixels.

## Recharge artwork

Recharge uses five original in-app SVG scenes, not photos or stock images.
Top up brings in a phone and credit badge, Voucher sweeps across a ticket,
Loan Me lifts a credit graphic, GetPawa lights a meter, and Transfer sends
a visible credit token between two phones. The desktop and phone versions
share the same artwork, with subtle concept-specific backgrounds. The
existing, separate Wantok home banner is unchanged.

## Motion checks

Run `node tests/browser-motion.cjs` on the built demo. It exercises actual tap,
click and keyboard feedback through the Recharge options and verifies that
checkout still completes with motion enabled or reduced. Motion is decorative:
there is no delay before navigation or payment review and no audio or vibration.

Run `node tests/browser-back.cjs` for in-app and browser Back/Forward. It
checks More → Help → More → Plans, preserves the plan filter and entered
amount, dismisses Recharge to its launcher, and ensures completed receipts
never reopen a confirmable review when moving through history.

Run `node tests/browser-demo-navigation.cjs` to verify that the demo omits
notifications, fake bills and statements, and duplicate guided help. More
keeps My account, Usage and searchable Help; receipts remain in Activity.

## Website plan and recharge cards

Plans uses the public-facing Telikom website catalogue snapshot: 35 mobile
plans, including the current 60-day BLU+ card, plus six separate RaitKad
airtime denominations. The card face follows the website's RaitKad artwork and
palette and uses its published logo and PNG-owned badge. Search, category,
validity, price, sort and up-to-three-card comparison run locally. The static
snapshot avoids a live dependency on the website during the demo.

From an airtime card, choose its preset top-up amount. From a bundle, review
the selected service and airtime price. If balance is short, recharge the
shortfall and return to the selected bundle. Both are simulated, and Back
preserves the catalogue filters. Browser coverage: `node tests/browser-catalogue.cjs`.

The card faces use the website's declared Gibson/system fallback stack, its
responsive denomination hierarchy, and a solid number panel for contrast.
No new font binary is bundled. Compare opens its own view; both in-app and
browser Back restore the prior view with the same picks and filters.
Regression checks: `node tests/browser-card-type.cjs` and
`node tests/browser-compare-back.cjs`.

Recharge is reachable at `/wantok?screen=recharge` or `/raggiana?screen=recharge`.
The tab restores its current view, catalogue filters, selected comparison and
sample checkout on refresh. Submitted reviews restore as receipts, not as
confirmable payments; arbitrary voucher, meter and recipient numbers and
authentication credentials are not copied into the tab history. Regression
check: `node tests/browser-refresh.cjs`.
