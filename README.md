# Energiephase – Premium Landing Page

Dark-luxury, glassmorphism landing page for a German renewable-energy company.
Lead generation via an interactive multi-step **Solar-Check** quiz.

## Quick start
Just open **`index.html`** in any modern browser. No build step, no server required.

> Fonts load from Google Fonts, so keep an internet connection for the intended typography.

## Project structure
```
Energiephase/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   ├── variables.css      # design tokens (colors, radius, shadows, spacing)
    │   ├── style.css          # reset, typography, buttons, utilities, animations
    │   ├── navbar.css
    │   ├── hero.css
    │   ├── services.css
    │   ├── timeline.css
    │   ├── calculator.css
    │   ├── why-us.css
    │   ├── testimonials.css
    │   ├── faq.css
    │   ├── footer.css         # final CTA + footer
    │   ├── quiz.css           # Solar-Check quiz (primary conversion element)
    │   └── responsive.css     # all breakpoints (load last)
    ├── js/
    │   ├── app.js             # navbar, menu, scroll-reveal, counters, calculator
    │   └── quiz.js            # multi-step Solar-Check quiz engine
    ├── images/                # logo, favicon, hero illustration (SVG)
    ├── icons/                 # UI icons (SVG, currentColor)
    └── fonts/                 # (optional) local fonts
```

## Sections
Navbar · Hero (with quiz) · Leistungen · So funktioniert's (Timeline) ·
Sparrechner (Calculator) · Warum Energiephase · Statistiken ·
Kundenstimmen · FAQ · Final CTA · Footer.

## Design system
- Dark navy gradient background, glassmorphism cards
- Accent yellow `#FFB81C`
- Radius family 12 / 18 / 26 / 34 px
- Layered premium shadows, subtle CSS animations
- Fully responsive (320 → 1920px+), mobile-first
- The **quiz card** is intentionally the brightest element = the conversion focus

## Going live — connect real leads
The quiz currently collects answers but does not yet send them.
Open **`assets/js/quiz.js`** and find `[ANPASSEN]` inside `submitLead()`.
Add your CRM / webhook / form-service call there, e.g.:

```js
fetch('/api/lead', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
});
```

## Customise
- Brand name / logo: `assets/images/logo.svg` + navbar/footer in `index.html`
- Colors & spacing: `assets/css/variables.css`
- Text content: directly in `index.html`
- Legal links (Impressum, Datenschutz): footer in `index.html` (required in Germany)

## Accessibility & SEO
- Semantic HTML5 landmarks, skip link, ARIA labels, keyboard-friendly
- Respects `prefers-reduced-motion`
- Meta title/description, Open Graph, Organization + FAQ JSON-LD schema
```

---

## WordPress conversion map (production hand-off)

This static build is structured for a straightforward conversion into a custom
theme. No inline CSS, no inline JS, semantic sections, one icon source.

| Static section (comment marker in index.html) | WordPress file |
|---|---|
| `SVG SPRITE`  | `template-parts/svg-sprite.php` (also in `template-parts/svg-sprite.html`) |
| `HEADER`      | `header.php` |
| `HERO + QUIZ` | `template-parts/hero.php` |
| `SERVICES`    | `template-parts/services.php` |
| `TIMELINE`    | `template-parts/timeline.php` |
| `CALCULATOR`  | `template-parts/calculator.php` |
| `WHY US`      | `template-parts/why-us.php` |
| `STATISTICS`  | `template-parts/statistics.php` |
| `TESTIMONIALS`| `template-parts/testimonials.php` |
| `FAQ`         | `template-parts/faq.php` |
| `FINAL CTA`   | `template-parts/cta.php` |
| `FOOTER`      | `footer.php` |

`front-page.php` = header + the template-parts (in order) + footer.

### Enqueue (functions.php sketch)
Enqueue each CSS file in the same order as `index.html`, plus `app.js` and
`quiz.js` in the footer with `defer`. Because there is **no inline CSS/JS**,
this is a direct 1:1 `wp_enqueue_style` / `wp_enqueue_script` mapping.

### Icons
All icons come from a single inline SVG sprite. Each `<use href="#i-name">`
stays valid after conversion — just render the sprite part once near
`wp_body_open()`.

### Lead capture (quiz)
`assets/js/quiz.js` → `submitLead()` marked `[ANPASSEN]`. In WordPress, POST to
`admin-ajax.php` or the REST API, or hand off to a form/CRM plugin.
