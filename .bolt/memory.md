# Project memory

## Product intent & audience

- QRFlow: full-stack dynamic QR code SaaS — smart routing, mini landing page builder, real-time analytics, customisation, scheduling, QR health monitoring.
- Tiered subscriptions (Free/Pro historically; plan expansion to Free, Starter, Pro, Business, Agency is planned roadmap work, not yet implemented). Landing targets prospects; authenticated dashboard serves paying users.
- Roadmap: Phase 2 (smart routing, scan simulator, scheduling calendar, health monitor) then Phase 3 (landing page builder, templates, Razorpay test-mode subscriptions, emergency redirect, team collaboration, advanced analytics, docs). Phase 2/3 code has NOT been started; Phase 1 remains the implemented state.

## Brand personality & voice

- Premium, futuristic, restrained — "liquid glass" aesthetic, not generic SaaS.
- Headline tone: bold and aspirational ("One Scan. Endless Possibilities."). No invented customer statistics or fake social proof.

## Visual design & UX direction

- Palette: ice-blue/white base (~#EDF5FC), soft periwinkle→cyan gradients (#849BFF → #70D8F5) for primary buttons, navy typography. Avoid saturated purple, harsh black, neon, dark cyberpunk, cartoon art, random gradient blobs, heavy solid white cards.
- Glassmorphism system: frosted surfaces (35–65% white), 20–35px blur, thin luminous borders, 20–32px radii, inner highlights, blue-tinted shadows. Reusable glass components + CSS variables across pages.
- Typography: Orbitron (brand), Space Grotesk (headings), Plus Jakarta Sans (body), Inter (dashboard data/nav). Chrome metallic 3D QRFLOW wordmark.
- Landing: floating glass pill nav; glass hero with 3D crystal QR sculpture (pure CSS/SVG, cyan glow, animated scan line, parallax — not Three.js); asymmetric bento grid; elevated Pro pricing card + metallic badge; large glass footer with crystal ring + functional QR.
- Dashboard: floating glass sidebar, cyan active indicators, metallic plan-progress bar, glass cards/modals/toasts, ice-blue Recharts colors.
- Functional QRs must stay high-contrast and scannable — solid light backing needed in dark mode; kept separate from decorative artwork.
- Motion: 200–400ms interactions, 6–10s ambient loops, scroll reveals, subtle parallax; respect `prefers-reduced-motion`. Responsive, no horizontal overflow, accessible contrast.
- Dark mode = smoked midnight-blue glass; some decorative 3D/chart visuals remain light-styled by design.

## Decisions, constraints & rationale

- Stack: vite-react, JSX + Tailwind, lucide-react icons, `@/` alias. No extra UI/icon packages unless necessary (per `.bolt/prompt`).
- Pure CSS/SVG 3D sculpture instead of Three.js — performance on low-end devices.
- Tailwind JIT pitfalls: arbitrary opacity values like `bg-white/8`/`border-white/12` and `@apply` hover variants of custom utilities can silently produce no CSS — use plain CSS or supported values; verify via build + visual check.
- Existing Phase 1 functionality (auth, QR generation/editing/downloads, redirects, analytics, subscription, database records) must keep working through all changes; never rebuild from scratch.
- Fixed bugs: broken card hover shadow (`@apply` hover variant), dead dark-mode utilities (sidebar, upload zones), QR canvas light-mode shadow leaking into dark, footer QR lacking light backing in dark mode.
- Phase 1 review completed this run: schema includes profiles, QR codes, scan events with owner-scoped security; redirect service and plan/type definitions exist. No code changed; typecheck and production build pass.
- Planned payments: Razorpay in TEST MODE only; never activate live payments or deploy publicly. Preserve printed QR functionality after subscription expiry. Payments to include verified webhooks, grace periods, invoice downloads.
- Cleanup task pending: after verification, remove test account `qrflow-e2e-test@example.com` and its associated test QR (confirmed test records only).

## Open questions & assumptions

- Outstanding polish: interior dashboard/analytics/settings headings not yet re-proportioned to editorial style; QR editor workspace not yet upgraded to premium two-column layout.
- Verify full dark-mode coverage of newer components beyond fixes already made.
- A leftover unused demo file from the redesign may be deletable — confirm with user.
- Analytics visuals assume Recharts stays the charting lib.
- Which Razorpay checkout currencies are supported needs verification during Phase 3 implementation.
- Delivery summary expected at completion: features done, test results, bugs/limitations, required external credentials, operating costs, production-readiness checklist, pre-launch steps.