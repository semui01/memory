# Evergreen

A quiet online garden for remembering people who have died. Each person gets their own memorial page. Family and friends can visit it to light a candle, lay a flower and write in a book of remembrance.

Live page: https://claude.ai/artifact/SNudiHMwJWVH8SEUz5gC9o (only its owner can open it until they share it from the Share menu on claude.ai).

## What it does

- **The garden** is the home page. It shows a night hillside with one small light for every candle lit, and a card for each person remembered there. You can search by name or place and sort by recent visits, newest, name or most candles. "Remembered this week" lists upcoming birthdays and anniversaries of passing.
- **A memorial page** holds:
  - a portrait, or a chosen flower when there is no photo
  - dates and places, a life story, life chapters (a timeline) and a photo gallery
  - a ledge where every candle and flower left by visitors stays lit
  - live "others are here right now" presence
- **Candles and flowers** can each carry a short note and a signature. Each visitor can light one candle per person per day.
- **The book of remembrance** takes longer memories, with an optional photo and how the writer knew them.
- **Keep close** marks the memorials that matter most to you, so you can filter the garden to just those.
- **Creating and editing**: whoever creates a memorial can edit or delete it. The garden's keeper (the owner or an editor) can rename the garden, change its welcome words and remove the example memorials.
- The app works on phones, tablets and desktops, has light and dark themes, and respects reduced-motion settings.

## How it runs

Evergreen is a static page (`index.html`, `style.css`, `app.js`) with no build step. It is written for the Claude artifact runtime and uses these capabilities from `window.claude.use(...)`:

| Capability | Used for |
| --- | --- |
| `db` | Memorials, candles, flowers, words and garden settings, shared live between visitors |
| `user` | Who is visiting, whether they may write, and names for the people who left something |
| `assets` | Portraits and photos |
| `room` | "Others are here right now" on a memorial page |

Declared capabilities:

```json
{
  "db": { "rules": [{ "path": "site", "write": "admin" }] },
  "user": { "scopes": ["profile"] },
  "assets": { "upload": "interact" },
  "room": {}
}
```

If you open the page anywhere else, for example as a plain file or on GitHub Pages, it loads without shared storage. It then shows a note that memorials can't be shown there, and nobody can add to it. Hosting it on its own would need a backend such as Firebase or Supabase behind the same calls.

### Who can take part

- People with Contributor access or higher can create memorials, light candles, lay flowers and write in the books. That means the owner, invited editors and, on a Team or Enterprise plan, organization members.
- People outside the organization who open a public link can visit and read, but cannot add anything.
- Signed-out visitors see no memorials.
- Photos uploaded by Contributors are shown only to members of the organization.

### Data layout

| Path | Contents |
| --- | --- |
| `memorials/<id>` | One memorial, plus a per-visitor `tally` of candles, flowers and words |
| `memorials/<id>/visits/<visitor>` | That visitor's candles and flowers for this person |
| `memorials/<id>/words/<wordId>` | One entry in the book of remembrance |
| `site/config` | Garden title and welcome words (keeper only) |
| `data/users/<id>/me` | Your private "kept close" list and remembered signature |

Each visitor writes only their own visit document, and the tally stores absolute counts per visitor. Two people lighting candles at the same moment therefore never overwrite each other's counts.
