# Evergreen explainer: notes

A 35.5-second, 1920×1080, 60 fps explainer for Evergreen, the online memorial garden in [semui01/memory](https://github.com/semui01/memory). It is a deterministic canvas film (`film.html`) rendered frame by frame in headless Chromium, with a numpy score (`score.py`) timed from the film's cues.

Rebuild:

```bash
./build.sh /path/to/frames evergreen-explainer.mp4
```

## Storyboard as built

| # | Time (s) | Picture | On-screen text |
|---|---|---|---|
| 1 | 0–3.6 | The garden at dusk; nine lights come on across the hills | A garden for the people we *miss* |
| 2 | 3.4–7.6 | Rack focus. One memorial page rises out of the garden: arched portrait with a sunflower, name, dates | Everyone remembered / gets their own *page* |
| 3 | 7.6–11.4 | The page zooms to the stone ledge. Six candles light one by one, then a sunflower is laid | Light a *candle.* / Lay a flower. |
| 4 | 11.4–15.0 | Down to the book of remembrance. A message writes itself, signed by Kemi, daughter | Share what you / *remember* |
| 5 | 15.0–18.4 | Down to the Links section. Three links slide in ("Her memorial page", facebook.com; "Garden photos", instagram.com; "Songs she loved", spotify.com). The first is tapped and shows its new-tab arrow | Visit their pages / *online* |
| 6 | 18.4–22.2 | Down to the resting place. A pin drops, "You" appears, and the straight-line distance counts to 3.7 km | Find where / they *rest* |
| 7 | 22.2–24.8 | A lock drops onto the pin and the map blurs | Keep the resting / place *private* |
| 8 | 24.8–28.4 | Ben asks to see it with a note. An envelope flies to the family, Allow is pressed, and the lock opens | Family can ask. / You *decide.* |
| 9 | 28.4–32.1 | The page dissolves into light and the garden comes back into focus, lights spreading across the hills | Candles light up the *garden* |
| 10 | 32.1–35.5 | The camera tilts up into the sky: tree mark, title, tagline, link (complete by 33.75 s) | **Evergreen** · A quiet garden for remembering · github.com/semui01/memory |

## Where each claim comes from

Every claim is a feature of the app in this repository.

| On screen | Source in the app |
|---|---|
| A garden for the people we miss | The garden's welcome words (`index.html`, `#site-intro`) |
| Everyone remembered gets their own page | One page per memorial (`#m-<id>` routes, `README.md`) |
| Light a candle. Lay a flower. | The memorial page's actions and the ledge (`app.js`: `addOffering`, `drawLedge`) |
| Share what you remember; "Book of remembrance" | The book of remembrance (`app.js`: `submitWords`) |
| Visit their pages online; "Links" | Up to eight links per memorial: social profiles, a fundraiser, music. Only `https` links are accepted, each opens in a new tab, and each shows a globe icon with a label or the site's name (`app.js`: `normLinks`, `renderLinks`) |
| Find where they rest; "Where Maggie rests"; pin, "You", 3.7 km | Resting place with map, directions and distance (`app.js`: `renderRest`, `howFar`). The distance is a straight line ("as the crow flies"), as the app computes it, which is why the film draws a straight dashed line and not a route. |
| Keep the resting place private | "Only people I allow" is the default (`firestore.rules`: `match /private/{doc}`) |
| Family can ask. You decide. (the envelope) | Requests, allow, decline (`app.js`: `askAccess`, `setAccess`), and the email to the memorial's creator (`functions/index.js`) |
| Candles light up the garden | The home page draws one light per candle on the hills, up to 280 (`app.js`: `drawHills`). The storyboard first said "Each candle becomes a light"; it was reworded because of that cap. |

**Sample content.** Margaret "Maggie" Okafor, 1938–2024, and Kemi, her daughter, come from the app's example memorial.

- "Nurse, gardener, grandmother" shortens the example's headline.
- "You taught me to plant beans." is adapted from Kemi's example message.
- Ben, his note, "Section C, plot 12" and 3.7 km are made up for the film.
- The three links have family-style labels, and only the site name is shown under each, never an account name. A made-up handle could belong to a real person.

**Visual system.** It is taken from the app:

- Colours come from `style.css`: the dusk sky, evergreen, candle flame `#f2a93b`, the light theme's stone and pages.
- The shapes are redrawn from `app.js`: the arch, the candle and flame paths, the sunflower, the hills, the map pin and the tree mark.
- The fonts are Cormorant Garamond and Figtree, both from Google Fonts under the SIL Open Font License.

## Simplifications

- The page is a stylised composite of the app's light theme, not a screenshot.
- The map is drawn for the film. It is not a real place and not OpenStreetMap tiles.
- The request card combines what the visitor and the creator see. In the app, the visitor asks from the locked resting place, and the creator decides in the "Who can see it" panel and gets an email.
- These features only work in the website version (GitHub Pages with Firebase):
  - the map, the distance and private sharing
  - the email, which also needs the optional function on the Blaze plan

  In the Claude copy, a resting place has no map and is visible to everyone who can open that garden.

## Checks

These are the results of the final build's `tools/check.py`. They are measurements only; nobody has listened to the sound.

- **Picture:** 1920×1080, 60 fps, 35.5 s. Median luma 0.28.
- **Text:** 42 text elements and 101 words (2.85 words per second). Every element was sharp long enough to read, nothing overlapped, nothing was handed off early, and the end card held for 1.75 s.
- **Audio:** −16.0 LUFS integrated, −5.0 dBTP true peak, LRA 8.3 LU. 0% of the energy is below 60 Hz and 5% below 120 Hz.
- **Sync** (median offset from the picture): candles +16.5 ms, written words −0.1 ms. The candle readings are scattered because soft bell attacks read late; the check notes that this is not an error on its own.
