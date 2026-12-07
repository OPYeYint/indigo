# Indigo

Bilingual site for Indigo, a branding agency. The slogan is “Moving forward with indigo”. English is at `/en`. Myanmar is at `/my`.

The pages are written for a founder or brand lead whose logo, words, packaging, and posts are not saying the same thing. Every page ends on one action: start a project.

## Run

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847).

## Replace copy

Edit [content/en.ts](content/en.ts) and [content/my.ts](content/my.ts) together. Keep the same keys. The rendered site does not read `PROJECT_PLAN.md`; that file is the language and pattern spec.

Home shows studies with `featured: true`. The work page lists every study. The studies are samples.

## Replace colors

Four variables at the top of [app/globals.css](app/globals.css) hold the 60 / 30 / 10 ratio:

- `--neutral-canvas` is 60%, the page ground
- `--neutral-ink` is 30%, the text, bar, and cards
- `--primary` is the wordmark and the statement band
- `--accent` is the button and the focus ring

The current values are temporary.

## Contact

The form confirms on screen. It does not send email. Until a studio address is set, the page shows `hello@indigo.example`.
