# BinBuddy — AI Waste Sorting Assistant

**Live demo:** https://alina-dev626.github.io/binbuddy/

BinBuddy answers the question everyone asks standing over a bin: *which one does this go in?* Type what an item is — even a messy description like “half-eaten sandwich in a plastic box” — and it tells you the right bin, why, and how to prep the item first.

Built for **Arbiter Hacks V1** (Devpost), Theme track: **Rethinking Waste**.

## What it does

- **Sort an item** — type an item or tap a common-item chip; get the bin (with colour), a one-line reason, and prep steps (rinse it, remove the lid…).
- **Two rule systems, one toggle** — Beijing's four bins (Recyclable 可回收物 / Kitchen Waste 厨余垃圾 / Hazardous 有害垃圾 / Other 其他垃圾) and an international three-bin system (Recycle / Compost / Landfill, plus special drop-off for batteries and electronics).
- **Two-layer engine** — a local keyword rulebook covering 120+ common items answers instantly and works offline; anything it doesn't know goes to the free Pollinations text API for an AI suggestion. If the API fails or times out, the app says so honestly instead of guessing or showing a raw error.
- **Sort Quiz** — 10 quick questions in the current mode, with explanations for every answer.
- **Recent lookups** — your last 8 searches, saved in localStorage, tap to look them up again.

## How to run

No build step, no backend, no account, no API key.

```bash
# any static server works, e.g.:
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser (the AI fallback needs network access).

## How it works

- `rules.js` — the bin definitions and the ~120-item rulebook, plus the matcher (normalises plurals, scores longer phrases higher so “greasy pizza box” beats “pizza box”, and spots a second item in the same sentence, e.g. the plastic box around a sandwich).
- `app.js` — UI, lookup flow (local rules → AI → honest “not sure”), history, and the quiz.
- `style.css` — mobile-first styling, big tap targets, bin colours: blue recyclable, green kitchen/compost, red hazardous, grey other/landfill, amber special drop-off.

Sorting rules vary by city — BinBuddy gives general guidance. When in doubt, check your local council's waste guide.

## License

MIT — see [LICENSE](LICENSE).
