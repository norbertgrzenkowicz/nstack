### Marketing and growth campaign

**Goal.** Plan, draft, or optimize a marketing asset or growth experiment (App Store listing, paywall, pricing page, landing page, product launch, or ad creative) backed by real product facts and measurable outcomes.

**Why.** Marketing work easily slips into generic hype, unverified claims, and vanity metrics that disagree with real revenue or installs. Grounding every asset in a truth bank and a business-owned denominator keeps effort focused on conversion.

## Guidance

- **Load product context and truth bank.** Read `.agents/product-marketing.md`, `brand/facts.md`, or `marketing/claims.md` first (`principle-truth-bank-only`). Keep every shipped line factual and move aspirational claims to `To make this true`.
- **Use specialized MIT frameworks where they fit.** Read external cherry-picked `marketingskills` modules when installed:
  - App Store and Google Play listings (CalXd, mobile apps): `aso`.
  - In-app upgrade screens, trials, and feature gates: `paywalls`.
  - Tier packaging, value metrics, and pricing pages: `pricing`.
  - Product Hunt, beta, and feature release announcements: `launch`.
- **Keep copy sharp and message-matched.** Match the landing page or paywall first screen directly to the ad, post, or store listing that sent the traffic. Run [`../../unslop/SKILL.md`](../../unslop/SKILL.md) over every customer-facing line.
- **Optional pre-testing and critique.** When testing hooks, headlines, or ad angles before spend, `synthetic-panel` (if installed) provides a fast synthetic prior (label clearly as synthetic, not buyer proof). For high-stakes launches or ad sets, pass the finished package and truth bank to `adversarial-reviewer` to attack weak claims and policy risks.
- **Define the business denominator up front.** Pair every campaign with its UTM or tracking plan and the real business metric that decides keep versus kill (paid conversions, new-customer installs, revenue), not platform-claimed attribution alone (`principle-explain-the-number`).
- **Stop before spend or public release.** Present the finished campaign package once (`../references/claims-and-gates.md`). Wait for Norbert's explicit approval before launching ads, updating live store listings, or sending emails (`principle-separate-create-and-publish`).

## Completion criteria

- One final check verifies every claim maps to the truth bank, copy passes `unslop`, message match holds from traffic source to first screen, tracking and kill criteria are stated, and zero external spend or publish actions ran.

**Reply:** campaign assets or file paths, target audience and angle, measurement denominator, any claims parked in `To make this true`, and approval request before launch.
