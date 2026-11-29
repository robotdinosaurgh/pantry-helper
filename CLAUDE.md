# Pantry Helper — project notes

## What we're building
A single webpage that helps two people (plant-based eaters) decide what to cook
from the ingredients they have. You open `index.html` by double-clicking it.
There are no accounts, no installs, and no server.

## How to work with the user
- The user is a beginner and wants to learn: explain each step in plain English,
  and give a small hands-on task after each feature.
- Commit after every working feature, then say what was saved.
- Ask before making big design decisions.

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
     store-bought swap or the real ingredient. Shows a "you could pick this up" note.
  - Recipes missing 3 or more are hidden.
- For each missing ingredient, suggest a swap the user owns first. If there isn't one,
  show a generic swap as a "you could pick this up" note.
- Each recipe has a **swaps summary near the top** that lists the changes needed before
  cooking.

## Data and saving
- The browser's localStorage holds the current ingredient list and any recipes
  added on the page.
- **Export / Import buttons** save or load a backup file (`pantry-data.json`) holding
  the ingredients and the added recipes. This is how data moves between devices.
  **It is private:** `.gitignore` excludes it, and it was removed from all of Git's history
  before the project went on GitHub. Never commit it.
- The data files are `.js`, not `.json`: a page opened by double-clicking (file://)
  can't `fetch()` JSON files next to it, but it can load `<script>` files.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Look and layout |
| `app.js` | Logic: ingredient list, matching, grouping, swaps, export/import |
| `substitutions.js` | Editable table of plant-based swaps (draft for the user to review) |
| `aliases.js` | Ingredient names that mean the same thing, words to ignore, and the staples |
| `recipes.js` | Starter recipes written for this project |
| `README.md` | How to use the page (for people, not Claude) |
| `pantry-data.json` | The user's exported pantry: private, ignored by Git |
| `.gitignore` | Keeps `pantry-data.json` out of Git |

A recipe has: name, ingredients (each can be optional), steps, and optional cook time and notes.

## Build steps
1. [x] Git repo, CLAUDE.md, blank page
2. [x] Ingredient list that's still there after a page refresh
3. [x] Show recipes and add recipes with a form
   - [x] Edit button on every recipe card (added between steps 3 and 4)
4. [x] Matching (staples, aliases, plurals, optional)
5. [x] Substitutions table and swap suggestions
6. [x] Grouping, sorting, swaps summary
7. [x] Export / Import buttons
8. [x] Tidy up: crash-proofing (empty or punctuation-only names, damaged saved data,
   damaged import files), a red banner when a data file has a typo, orphaned "your version"
   recipes still show, phone layout checked, `.gitattributes` for line endings, README.md

**Phase 2 (later):** import a recipe from a website link.

## Where we left off
See the checklist above. Work happens on the `first-version` branch.
**Phase 1 is complete.** Work happens on `main` (`first-version` is the old phase-1 branch).
Next: phase 2, importing a recipe from a website link.

**On GitHub:** https://github.com/robotdinosaurgh/pantry-helper (public). The live site
(GitHub Pages, from `main`, root folder) is https://robotdinosaurgh.github.io/pantry-helper/.
To update the site: commit, then `git push`. It takes a minute or two to update.
- Commits use the GitHub stand-in email (set in this repo's git config). History was
  rewritten before the first push so the personal email and `pantry-data.json` appear
  nowhere in it. Local-only tags `backup-before-private` and `backup-before-email` hold
  the old history. Never push them. The user reviews `substitutions.js` and `aliases.js` themself
(commenting out swaps they don't want with `//`) and commits those edits on their own.

**Export / Import:** the file is `pantry-data.json`:
`{ app: "pantry-helper", version: 1, exportedAt, ingredients: [...], recipes: [...] }`.
`recipes` holds only added/edited recipes; the starters stay in recipes.js. Import checks
`app` and the two lists, asks for confirmation, then **replaces** (doesn't merge) the
browser's data.
Starter recipes are written by Claude, not copied from websites.

**Groups:** `recipeGroup()` sorts each recipe into ready / swaps / almost / more.
"More" (3+ missing) recipes go in a closed "Need more shopping" box at the bottom, so
they're out of the way but can still be opened and edited. Within a group: fewest missing,
then fewest to buy, then A–Z. Each open card starts with a "Before you start" box
(🔄 swaps to make, 🛒 things to buy).

**Swaps:** `findSwap()` tries each swap in order and returns the first one the user fully
owns (kind "owned"). Otherwise it returns the first swap listed (kind "buy"), or kind
"none" if there's no table entry. A swap's `use` can be a string or a list (all needed).
Missing optional ingredients only show owned swaps.
The add-recipe form takes ingredient lines as "name, amount", with "(optional)" anywhere on the line.

**Editing:** editing an added recipe updates it in place. Editing a starter recipe saves
"your version" (an added recipe with `replaces: "<starter name>"`) that shows in the
starter's place; its "Undo my changes" button deletes it and brings the original back.

**Matching:** `plainName()` lowercases, turns punctuation into spaces, drops IGNORE_WORDS
and makes the last word singular. `matchName()` then maps the name through ALIASES.
STAPLES and IGNORE_WORDS live in `aliases.js`. "Canned" is not ignored on purpose:
fresh tomatoes are a swap for canned ones, not the same thing.

## Testing note
The in-app browser can't open file:// pages, so Claude tests with a small
PowerShell web server on http://localhost:8765. The user just double-clicks index.html.
