# Telikom Self-Care web demo
One Next.js application on `/raggiana` and `/wantok`, with common screens, browser-local fixtures, and distinct blue artwork. The older HTML demo remains available separately under `/legacy`.

## Run and release
Use Node 22 or newer. Run `npm ci`, then `npm run build` and `npm start`. The build runs transaction and startup regression tests first and rejects prerendered routes that lack their visible dashboard markup. These checks are not substitutes for checking click behavior.

On each release, open both deployed URLs, confirm the named dashboard and artwork are visible, change active service, and open Recharge. Verify the 19 examples on pages 3–21 of the December 8 customer-flow PDF with reset fixtures on both variants. Use a phone-width viewport before sharing the links. No hourly polling is needed. If either browser route fails, do not report readiness.

The simulator never sends SMS, makes a payment, creates a real account, or issues a GetPawa token. Android sharing and dialer behavior are outside the browser demo. Login: sample numbers starting 700000, demo code 123456 or displayed password. My account → Test settings enables declines, pending, offline, and reset.
