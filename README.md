# Booking Copilot

Bilingual, motion-rich booking operations PWA for independent tattoo artists. It turns a public client brief into an artist-reviewed request, quote, manually confirmed deposit, appointment and localized client portal.

## MVP boundaries

- The copilot summarizes and drafts; it never sends, prices, accepts, rejects or schedules by itself.
- Client deposits are paid externally and manually confirmed by the artist. Stripe is used only for the artist's SaaS subscription.
- English is unprefixed and Spanish uses `/es`. `client_locale` remains independent from the artist's dashboard locale.
- Consent documents require a separately approved version in the client's language.

## Local setup

Use Node.js 24 LTS and pnpm 10. Copy `.env.example` to `.env.local`, then run:

```bash
pnpm install
pnpm dev
```

The UI runs in demo mode without provider credentials. Configure Supabase, then apply `supabase/migrations` before using persistent data. Generate current database types with `pnpm db:types` after linking the Supabase project.

## Quality gates

```bash
pnpm check
pnpm build
pnpm test:e2e
```

PostHog autocapture and session recording are disabled. Sentry strips request bodies. Copilot jobs load only allow-listed booking fields and OpenAI requests set `store: false`.
