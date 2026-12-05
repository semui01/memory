# Evergreen

A quiet online garden for remembering people who have died. Each person gets their own memorial page. Family and friends can visit it to light a candle, lay a flower, write in a book of remembrance and find where the person rests.

Evergreen runs in two places from the same files:

- **On its own website** (GitHub Pages or any static host), with Firebase holding the data. The setup steps are below.
- **As a Claude artifact**, using Claude's built-in storage: https://claude.ai/artifact/SNudiHMwJWVH8SEUz5gC9o (only its owner can open it until they share it from the Share menu on claude.ai).

## Explainer video

[![Evergreen, a 35-second explainer](video/evergreen-explainer-poster.png)](video/evergreen-explainer.mp4)

A 35-second film about the garden. It covers candles and flowers, the book of remembrance, links to the person's pages online, where they rest, and how families share a private resting place. It is drawn in code in [`video/`](video), and [`video/NOTES.md`](video/NOTES.md) explains how to rebuild it.

## What it does

- **The garden** is the home page. It shows a night hillside with one small light for every candle lit, and a card for each person remembered there.
  - You can search by name or place.
  - You can sort by recent visits, newest, name, most candles, or nearest to you.
  - "Remembered this week" lists upcoming birthdays and anniversaries of passing.
- **A memorial page** holds:
  - a portrait, or a chosen flower when there is no photo
  - dates and places, a life story, life chapters (a timeline) and a photo gallery
  - their resting place, with a map, directions and how far away it is
  - links to their pages online, such as a social profile, a fundraiser in their name or music they loved
  - a ledge where every candle and flower left by visitors stays lit
- **Candles and flowers** can each carry a short note and a signature. Each visitor can light one candle per person per day.
- **The book of remembrance** takes longer memories, with an optional photo and how the writer knew them.
- **Keep close** marks the memorials that matter most to you, so you can filter the garden to just those.
- **Creating and editing:**
  - Whoever creates a memorial can edit or delete it.
  - The garden's keepers can change any memorial, rename the garden and change its welcome words.
- The app works on phones, tablets and desktops, has light and dark themes, and respects reduced-motion settings.

## Resting places and who can see them

People forget where a grave is, so a memorial can record it: what kind of place it is (grave, urn or niche, where ashes were scattered, or a memorial bench, tree or plaque), its name, the plot, the address, visiting notes and a pin on the map.

To place the pin you can:

- search for the place
- use where you are now (handy when you are standing at the grave)
- tap or drag on the map
- paste coordinates or a link from Google Maps or OpenStreetMap

Each memorial's creator chooses who can see it:

- **Only people I allow** (the default) is for a private person. The resting place is kept in a separate record that the database gives only to:
  - the memorial's creator
  - the garden's keepers
  - the people the creator has allowed

  Others see that a resting place is recorded, and can sign in and ask to see it, with a note saying who they are.

  The creator gets an email about each request, if the garden has emails set up (step 8 below). They also see the requests on the memorial page and on the garden page, and can allow or decline each one. They can allow family who have already left a candle, or stop sharing with someone later.
- **Everyone** is for a public or historical figure whose resting place is already known.

Per-person sharing needs Firebase's security rules, so it is only available on the website version. In the Claude artifact, a resting place is visible to everyone who can open that garden, and the form says so. The map, place search and "how far is it" also only work on the website, because Claude pages cannot load outside map tiles or ask for your location.

## Put it on GitHub Pages with Firebase

The free Firebase plan is enough for a family garden. Photos and request emails are the exceptions (steps 7 and 8).

1. **Create a Firebase project.**
   1. Go to https://console.firebase.google.com and add a project. Google Analytics is not needed.
   2. On the project overview, add a **web app** (the `</>` button).
   3. Copy the values from the `firebaseConfig` it shows (`apiKey`, `authDomain`, `projectId`, `storageBucket` and `appId`) into `firebase-config.js`. These values are not secrets. The security rules decide who may change what.
2. **Create the database.**
   1. Go to Build, then Firestore Database, then Create database. Pick a location and start in production mode.
   2. Open the **Rules** tab, paste in the whole of `firestore.rules`, and Publish.
3. **Turn on Google sign-in.**
   1. Go to Build, then Authentication, then Get started.
   2. Under Sign-in method, enable **Google** and Save.
   3. Under Settings, then Authorized domains, add `semui01.github.io`, or whatever domain will serve the site.
4. **Publish the site.** In this repository's Settings, open Pages, choose Deploy from a branch, then `main` and `/ (root)`. The garden appears at https://semui01.github.io/memory/ a minute or two after each push.
5. **Make yourself the keeper.**
   1. Open the site, sign in, and click your picture at the top. Your account shows your account id; copy it.
   2. Put that id in `keepers` in `firebase-config.js`, in place of the placeholder in `keepers()` in `firestore.rules`.
   3. Publish the rules again and push the change.
6. **Share it.** Every memorial has a Share button that copies a direct link to that person's page.
7. **Photos (optional).** Firebase only offers Cloud Storage on the pay-as-you-go Blaze plan. A family garden normally stays within its no-cost allowance, but Google asks for a billing account, so set a budget alert.
   1. Upgrade the project, then go to Build, then Storage, then Get started.
   2. Paste `storage.rules` into its Rules tab and Publish.
   3. Set `photos: true` in `firebase-config.js`.

   Until then, memorials show their chosen flower instead of a portrait.

8. **Email creators about requests (optional).** When someone asks to see a private resting place, the memorial's creator gets an email with who is asking, their note, and a link to allow or decline. This uses a small function in the `functions` folder. Cloud Functions also need the Blaze plan, and an email account to send from.
   1. Choose that email account. A separate Gmail account just for the garden's emails is a good choice.
   2. Turn on 2-Step Verification for it, then create an [app password](https://support.google.com/mail/answer/185833). Google cancels app passwords when the account's password changes, so make a new one if you change it.
   3. From this folder, run these one at a time:

      ```bash
      npm install --prefix functions
      ```

      ```bash
      npx firebase-tools login
      ```

      ```bash
      npx firebase-tools functions:secrets:set SMTP_PASSWORD --project YOUR-PROJECT-ID
      ```

      ```bash
      npx firebase-tools deploy --only functions --project YOUR-PROJECT-ID
      ```

      Setting the secret asks for the app password and keeps it in Google Cloud Secret Manager. Deploying asks for the sending address (`SMTP_USER`) and the garden's address (`SITE_URL`, such as `https://semui01.github.io/memory/`). It uses Gmail's mail server unless you give another provider's server and port (`SMTP_HOST`, `SMTP_PORT`).
   4. Set `emails: true` in `firebase-config.js` and push.

   Creators can turn the emails off in Your account. The function runs in `us-central1`. If your database is in another region, you can set `REGION` at the top of `functions/index.js` to match it, though it works either way.

You can also publish both sets of rules from the command line:

```bash
npx firebase-tools deploy --only firestore:rules,storage --project YOUR-PROJECT-ID
```

### Privacy and safety on the website

- The garden is public. Anyone with the address can read the memorials, candles, flowers and the book of remembrance. A memorial kept out of the garden list can still be read by anyone who has its link.
- Adding anything needs a Google sign-in, so strangers cannot vandalise memorials anonymously. Signing in saves the person's Google name and photo in the garden, where visitors can see them. The sign-in window says so.
- Only a memorial's creator and the keepers can change or delete it. Visitors can remove what they left themselves. The creator and the keepers can remove anything left on that memorial.
- Request emails go only to the memorial's creator, at the address of the Google account they signed in with. The function reads that address on the server. It is never stored in the database or shown to anyone, and the email never contains the resting place or the asker's address.
- To keep inboxes calm, one person's requests send at most one email per memorial per day, and a creator gets at most 20 a day.
- Map tiles and place search come from OpenStreetMap. The visitor's location is asked for only when they press "How far is it?", "Nearest to me" or "Use where I am now", and it is never stored.

## On Claude

In Claude, the page uses these capabilities from `window.claude.use(...)` instead of Firebase:

| Capability | Used for |
| --- | --- |
| `db` | Memorials, candles, flowers, words and garden settings, shared live between visitors |
| `user` | Who is visiting, whether they may write, and names for the people who left something |
| `assets` | Portraits and photos |
| `room` | "Others are here right now" on a memorial page |

```json
{
  "db": { "rules": [{ "path": "site", "write": "admin" }] },
  "user": { "scopes": ["profile"] },
  "assets": { "upload": "interact" },
  "room": {}
}
```

There, people with Contributor access or higher can add to the garden. That means the owner, invited editors and, on a Team or Enterprise plan, organization members. People outside the organization who open a public link can read but not add, and signed-out visitors see nothing.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `style.css`, `app.js` | The page itself, with no build step |
| `backend-firebase.js` | Serves the app's storage calls from Firestore, Firebase Authentication and Cloud Storage; loaded only off Claude |
| `firebase-config.js` | Your Firebase project's settings, keepers and the photos switch |
| `firestore.rules`, `storage.rules` | Who may read and write what |
| `functions/` | The function that emails a memorial's creator about each request to see a private resting place |
| `firebase.json` | For the Firebase command line and its local emulators |

### Data layout

| Path | Contents |
| --- | --- |
| `memorials/<id>` | One memorial, plus a per-visitor `tally` of candles, flowers and words |
| `memorials/<id>/visits/<visitor>` | That visitor's candles and flowers for this person |
| `memorials/<id>/words/<wordId>` | One entry in the book of remembrance |
| `memorials/<id>/private/place` | A private resting place and the people allowed to see it |
| `memorials/<id>/asks/<person>` | A request to see a private resting place |
| `profiles/<person>` | The name and photo shown beside what someone leaves (website only) |
| `site/config` | Garden title and welcome words (keepers only) |
| `data/users/<id>/me` | Your private "kept close" list, remembered signature and email choice |
| `mailLog/<person>` | How many request emails a creator has had today; only the function can read or write it |

Each visitor writes only their own visit document, and the tally stores absolute counts per visitor. Two people lighting candles at the same moment therefore never overwrite each other's counts.

### Trying it locally

Run the Firebase emulators:

```bash
npx firebase-tools emulators:start --only auth,firestore,storage,functions --project demo-evergreen
```

For the email function, the emulator reads its settings from `functions/.env.local` and the password from `functions/.secret.local`. Both are kept out of git.

Then, in `firebase-config.js`:

1. Set `projectId: 'demo-evergreen'`.
2. Add `emulator: true`.
3. Fill the other fields with any placeholder text.

Serve the folder with any static server, for example `python3 -m http.server`.
