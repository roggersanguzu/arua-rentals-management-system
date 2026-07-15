# Arua Rental Property Intelligence

Arua Rental Property Intelligence is a full-stack Next.js App Router platform for rental operations in Uganda. It combines public, administrator and tenant experiences with a responsive design system and a MongoDB business layer.

## Route architecture

- `/` provides the public product experience.
- `/rentals`, `/rentals/[id]` and `/booking-status` provide public, date-aware rental discovery and protected request tracking.
- `/login`, `/forgot-password`, `/reset-password` and `/register` handle authentication.
- `/admin/*` contains the protected management workspace.
- `/tenant/*` contains the protected resident workspace.
- `/api/*` provides authenticated CRUD, analytics, upload, reminder and recovery APIs.

Route groups are intentionally used only for `(auth)`. Administrator and tenant names are concrete URL segments, preventing parallel pages from resolving to the same path.

## Local setup

1. Configure the existing, Git-ignored `.env.local` file. There is no duplicate `.env.example` file.
2. Set `MONGODB_URI` to MongoDB Atlas. Only use `127.0.0.1:27017` when a local MongoDB service is running.
3. Create a Cloudinary account and set all three `CLOUDINARY_*` values for images, videos, PDFs and documents.
4. Configure `RESEND_API_KEY` and `MAIL_FROM` for email delivery. SMTP is an optional alternative.
5. Install packages with `npm install`, then start with `npm run dev`.
6. Open `http://localhost:3000` and sign in using the server-only bootstrap administrator in `.env.local`.

Never commit `.env.local`. The bootstrap password is hashed with bcrypt when the super-admin is first created; rotate the environment value and database password before production deployment.

## Architecture

- `src/app` contains routes and API adapters.
- `src/components` contains shared UI and feature presentation.
- `src/lib` contains authentication, navigation and infrastructure helpers.
- `src/services` contains business workflows.
- `src/models` contains persistence schemas.
- `src/actions` contains server-side form mutations.
- `src/types` contains domain contracts.
- `src/utils` contains pure formatting helpers.

## Implemented modules

- MongoDB models for users, properties, units, tenants, leases, payments, receipts, maintenance requests, reported issues, documents, notifications, audit logs, reports and password resets
- Role-based signed sessions with bcrypt passwords, managed user creation and immediate account suspension
- Property/unit occupancy synchronization and active-lease integrity checks
- Payment recording, Cloudinary PDF receipts and resident notifications
- Maintenance and lost-item workflows with image/video evidence
- Cloudinary storage for images, videos, PDFs and documents; MongoDB stores asset URLs, public IDs and metadata
- Live admin and tenant dashboards, lease-expiry windows, vacancy signals and 12-month analytics
- Public rental marketplace filters for dates, bedrooms, kitchen, power, water, fencing, security, location and monthly fee
- Interactive 360-degree panorama previews plus optional hosted 3D walkthrough links
- Date-range availability derived from leases, protected booking holds and operational/renovation blocks
- Private booking tracking, contact release after verified in-platform payment, configurable platform-fee splits and a platform revenue ledger
- Renovation cost/evidence management with automatic availability blocking
- Configurable Uganda rental-tax readiness working papers based on completed payments and reviewed expense classifications
- Financial, occupancy, lease-expiry and maintenance report generation with optional Cloudinary PDF output
- Rent reminder generation, Resend or SMTP delivery, password recovery and complete audit logging

## Marketplace configuration

`PLATFORM_FEE_PERCENT` controls the percentage allocated to platform revenue when a public booking request is created; it defaults to `3`. Payment collection remains provider-neutral: managers record the provider reference and mark a payment paid only after reconciliation. Confirmation then unlocks the protected manager contact and creates an immutable platform revenue entry.

Each unit must have `listingStatus` set to `published` before it appears publicly. A 360-degree preview uses an uploaded equirectangular image in `virtualTour`; conventional photos remain in `images`. The marketplace never relies on the unit's snapshot status alone—every requested period is checked for overlapping leases, booking holds and availability blocks.

Rental-tax figures are configurable working estimates, not electronic filings. Defaults reflect current URA public guidance at implementation time: individual/partnership threshold UGX 2,820,000 and 12%, or 30% for organisations with verified expenses capped at 50% of gross rental income. Confirm the taxpayer profile and current law before filing.

The application can build without external services, but runtime data operations require MongoDB. Uploads and generated PDFs require Cloudinary. Email delivery requires Resend or SMTP. Use `/api/health` to inspect runtime integration status.
