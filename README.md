# Pantry Helper

A simple webpage that helps you decide what to cook from the plant-based
ingredients you already have.

## Using it

1. **Open it:** go to **https://robotdinosaurgh.github.io/pantry-helper/** on any phone or
   computer, or double-click `index.html` in this folder. No account or install needed.
   On a phone, use your browser's "Add to Home Screen" to get an app-like icon.
2. **Add what you have:** type ingredients in "What we have", separated by commas.
   Oil, water, salt, flour and sugar are always counted, so you don't need to add them.
3. **See what you can cook:** recipes are sorted into
   - **Ready to cook:** you have everything.
   - **Makeable with swaps:** missing one or two things, but you have a swap for each.
   - **Almost:** missing one or two things you'd need to pick up.
   - **Need more shopping:** everything else, tucked away at the bottom.

   Click a recipe to open it. The "Before you start" box lists any swaps to make
   and anything to buy.
4. **Add or change recipes:** use "Add a recipe" at the bottom, or the Edit button on any recipe.

## Adding recipes from elsewhere

- **Paste a whole recipe:** in "Add a recipe", paste a recipe copied from a website,
  message or notes into the box and tap **Sort it into the form**. Check the form,
  fix anything odd, then save.
- **Save to Pantry Helper bookmark:** set it up once from "Save recipes from websites"
  on the live site. Then, on most recipe websites, click the bookmark and the recipe
  opens in Pantry Helper ready to check and save.

Imported recipes are saved in your browser only, like recipes you type in yourself.

## Using it on more than one device

Your list and the recipes you add are saved in *this* browser only. To move them:

1. Click **Export to file** on one device. You get `pantry-data.json`.
2. Move that file to the other device (email, USB stick or cloud drive).
3. Click **Import from file…** there and pick it. This *replaces* what that browser had.

`pantry-data.json` is private: `.gitignore` tells Git never to track or upload it, so you can
keep a copy in this folder safely.

## Changing how it works

These files are meant to be edited by hand. After saving, refresh the page.

| File | What's in it |
|---|---|
| `substitutions.js` | Swaps for missing ingredients, best first |
| `aliases.js` | Names that mean the same thing, words to ignore, and the staples |
| `recipes.js` | The starter recipes |

If the page shows a red box saying a file has a mistake, it's usually a missing comma
or quote. Press **F12**, open **Console** to see the line, or undo your changes with
`git restore <file name>`.

## Publishing an update

Commit your change, then run `git push`. The live site updates in a minute or two.
If you changed `app.js`, `importer.js`, `style.css` or `index.html`, first bump the
version number in `index.html`: search for `?v=` and change the number on every line
(for example `?v=2` to `?v=3`). This makes browsers download fresh files instead of
reusing old saved copies.

## The other files

- `index.html`: the page's layout
- `style.css`: colors and spacing (the colors are at the top)
- `app.js`: the logic
- `importer.js`: pasting recipes and the "Save to Pantry Helper" bookmark
- `CLAUDE.md`: project notes and progress, used when working on it with Claude
