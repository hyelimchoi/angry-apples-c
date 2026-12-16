# Angry Apples website — option C ("Bite")

Design prototype for goangry.com. Static files, no build step.

## Run

Open `index.html` through any static server, for example:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Files

- `index.html` — page markup. The few dynamic parts use `{{holes}}`, `<sc-if>` and `<sc-for>` tags.
- `assets/site.css` — all styles.
- `assets/site.js` — page behaviour: paging scroll (one section per gesture), rotating hero word, counters, client logo marquee, contact form validation, falling footer letters.
- `assets/dc-lite.js` — small template runtime that fills the holes and wires `onClick`-style handlers.
- `assets/vendor/matter.min.js` — Matter.js (MIT), used for the footer letters.
- `assets/fonts/` — Pretendard and Bebas Neue (both SIL Open Font License).
- `assets/logos/` — client logos, used as CSS masks.

## Not wired yet

- The contact form and the footer sign-up only run in the browser. They do not send anything. Connect them to email or the CRM.
- Links to work, clients, team and blog point at the current goangry.com pages.

## Notes

- The paging scroll and sticky "paper sheet" sections switch on only when the window is at most 2400px tall and motion is allowed (`prefers-reduced-motion`).
- Colours come from the brand manual: mint `#91c1c3`, purple `#370f61`, navy `#232246`, white, ink `#141414`.
