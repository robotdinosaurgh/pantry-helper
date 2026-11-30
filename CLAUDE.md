# Pantry Helper — project notes

## What we're building
A single webpage that helps two people (plant-based eaters) decide what to cook
from the ingredients they have. No accounts, no installs, no server: it runs live on
GitHub Pages, or by double-clicking `index.html`.

## How to work with the user
- The user is a beginner and wants to learn: explain each step in plain English,
  and give a small hands-on task after each feature.
- Commit after every working feature, then say what was saved.
- Ask before making big design decisions.
- The user reviews and edits `substitutions.js` and `aliases.js` themself (commenting out
  swaps with `//`) and commits their own edits. Don't undo their changes; only add to them.

## Where we left off
- **Phase 1 (done):** ingredient list, recipes, matching, swaps, groups, export/import.
- **Phase 2 (done):** import recipes by pasting text or with the "Save to Pantry Helper"
  bookmarklet.
- **Now (from 2026-11-29):** the user and their wife are using the app for about a week.
  When they come back, start by asking what felt annoying, confusing or missing, and
  which lines the importer got wrong. Then plan changes the usual way: plain-English plan
  and questions first, then build step by step.
- **Feature ideas offered** (none chosen yet): shopping list from "Almost" recipes;
  "used it up" button to remove ingredients after cooking (suggested as a good one for
  the user to build mostly themself, with Claude reviewing); search and tags; favorites
  and "cooked recently"; scaling servings; syncing between phones (needs an online
  service and account: discuss the tradeoff first).
- Only `main` exists now; the old `first-version` branch and backup tags were deleted.

**On GitHub:** https://github.com/robotdinosaurgh/pantry-helper (public). Live site
(GitHub Pages, from `main`, root folder): https://robotdinosaurgh.github.io/pantry-helper/.
To update the site: commit, then `git push`. It takes a minute or two to go live.
- **Version number:** GitHub Pages lets browsers reuse saved files for 10 minutes, which
  can mix old and new files after an update. `index.html` loads every file with `?v=N`.
  **Bump N on every line (search "?v=") whenever app.js, importer.js, style.css or
  index.html change.** Data-file-only edits don't strictly need it (old data is just
  stale for a few minutes, not broken), but bumping doesn't hurt.
- A small script in `index.html` shows a "refresh" message if any error happens; the
  data-file typo banner in app.js replaces it when that's the cause.
- **Before testing by temporarily breaking a file, run `git status` on it first. If the
  user has uncommitted edits, don't touch it** (a `git restore` would wipe their work).
- Commits use the GitHub stand-in email (set in this repo's git config). History was
  rewritten before the first push so the personal email and `pantry-data.json` appear
  nowhere in it.

## Rules the app follows
- **Staples are always available:** oil, water, salt, flour, sugar.
- **Loose name matching:** ignore capital letters and extra spaces, treat simple plurals as
  the same word, and use the alias list in `aliases.js` (e.g. scallions = green onions).
- **Optional ingredients** (garnishes etc.) never count as missing.
- **Recipe groups**, shown in this order:
  1. **Ready to cook:** nothing missing.
  2. **Makeable with swaps:** 1–2 missing, and each one has a swap the user owns
     (staples count as owned).
  3. **Almost (one quick shopping trip):** 1–2 missing, and at least one needs a
     store-bought swap or the real ingredient.
  - 3+ missing: a closed "Need more shopping" box at the bottom (still openable/editable).
- For each missing ingredient, suggest a swap the user owns first. If there isn't one,
  show the first swap listed as a "you could pick this up" note.
- Each open recipe starts with a "Before you start" box (🔄 swaps, 🛒 things to buy).

## Data and saving
- localStorage holds the ingredient list and any added/edited recipes.
- **Export / Import** save or load `pantry-data.json`:
  `{ app: "pantry-helper", version: 1, exportedAt, ingredients: [...], recipes: [...] }`.
  `recipes` holds only added/edited recipes. Import validates every item, asks for
  confirmation, then **replaces** (doesn't merge) the browser's data.
  **The file is private:** `.gitignore` excludes it. Never commit it.
- Data files are `.js`, not `.json`: a page opened by double-clicking (file://)
  can't `fetch()` JSON files, but it can load `<script>` files.
- Imported recipes live only in the browser (like hand-added ones), so they never go to GitHub.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Look and layout |
| `app.js` | Ingredient list, recipes (show/add/edit), matching, swaps, groups, export/import |
| `importer.js` | Phase 2: ingredient-line reader, paste-a-recipe, bookmarklet |
| `substitutions.js` | Editable table of plant-based swaps |
| `aliases.js` | Same-name aliases, IGNORE_WORDS, and STAPLES |
| `recipes.js` | Starter recipes written by Claude (not copied from websites) |
| `README.md` | How to use the page (for people, not Claude) |
| `favicon.ico` | The user's icon: browser tab, bookmarks, and the Windows folder icon |
| `desktop.ini` | Windows folder-icon settings (hidden, local only, ignored by Git) |
| `.gitignore` | Keeps `pantry-data.json` and `desktop.ini` out of Git |
| `.gitattributes` | LF line endings everywhere |

A recipe has: name, ingredients (`{ item, amount?, optional? }`), steps, and optional
time and notes. The form takes ingredient lines as "name, amount", with "(optional)"
anywhere on the line.

## How things work
- **Matching:** `plainName()` lowercases, turns punctuation into spaces, drops IGNORE_WORDS
  and makes the last word singular. `matchName()` then maps the name through ALIASES.
  "Canned" is not ignored on purpose: fresh tomatoes are a swap for canned ones.
- **Swaps:** `findSwap()` returns the first swap the user fully owns ("owned"), else the
  first listed ("buy"), else "none". A swap's `use` can be a string or a list (all needed).
  Missing optional ingredients only show owned swaps.
- **Editing:** editing a starter saves "your version" (an added recipe with
  `replaces: "<starter name>"`) shown in its place; "Undo my changes" deletes it.
- **Safety:** names that are empty or only punctuation are skipped; damaged saved data and
  damaged import files can't break the page; a red banner names a data file with a typo.
- **Importing (importer.js):**
  - `readIngredientLine()` splits "1 (15 oz) can chickpeas, drained" into item, amount,
    optional and a prep note. Prep notes, servings and the source link go into the recipe's notes.
  - `sortPastedRecipe()` sorts one pasted block: headings ("Ingredients", "Instructions")
    if present, otherwise it guesses (numbered, long or full-sentence lines are steps).
  - The bookmarklet (`bookmarkletCode`, turned into a `javascript:` link) runs on the recipe
    site, reads its schema.org Recipe JSON-LD, and opens Pantry Helper with
    `#import=<json>`. `receiveBookmarkletRecipe()` reads it, then clears the address.
    Only `/* */` comments inside `bookmarkletCode`. It only works from the online site.
  - Everything imported fills the form for the user to check; nothing saves automatically.
  - `splitSteps()` breaks steps over 150 characters into sentences (`splitSentences()`),
    joining very short ones and (bracketed remarks) onto the step before.
  - `recipeTime()`: the bookmark sends `times` {total, prep, cook, perform} (old bookmarks
    send `time`). Time = max(total, prep+cook+perform), plus waits found in the steps
    (`findWaits()`: chill, cool, rise, soak, "let… rest"…) beyond what the total already
    covers, rounded up to 5 minutes. A note says which waits were added.
    Changing `bookmarkletCode` means re-copying the bookmark on each device.

## Testing note
The in-app browser can't open file:// pages, so Claude tests with a small
PowerShell web server on http://localhost:8765. The user uses the live site or
double-clicks index.html.
