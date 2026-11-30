// Pantry Helper: the page's logic.
//   Part 1: the ingredient list         Part 4: substitutions
//   Part 2: recipes (show, add, edit)   Part 5: Export and Import
//   Part 3: matching names

// ---------- First, check the data files loaded ----------

// If one of the data files has a typo (like a missing comma), the browser skips
// the whole file. Instead of a blank page, say which file has the problem.
const brokenFiles = [];
if (typeof ALIASES === "undefined" || typeof IGNORE_WORDS === "undefined" || typeof STAPLES === "undefined") {
  brokenFiles.push("aliases.js");
}
if (typeof SUBSTITUTIONS === "undefined") brokenFiles.push("substitutions.js");
if (typeof STARTER_RECIPES === "undefined") brokenFiles.push("recipes.js");

if (brokenFiles.length > 0) {
  const banner = document.createElement("div");
  banner.className = "error-banner";
  banner.textContent = "There's a mistake in " + brokenFiles.join(" and ") +
    " (often a missing comma or quote). Press F12 and open the Console tab to see which line. " +
    "Or run \"git restore " + brokenFiles.join(" ") + "\" to undo your changes.";
  // This more specific message replaces the general one from index.html.
  document.querySelectorAll(".error-banner").forEach(old => old.remove());
  document.querySelector("main").prepend(banner);
  throw new Error("Data file problem: " + brokenFiles.join(", ")); // stop here
}

// ---------- Saving and loading ----------

// localStorage is a small notebook the browser keeps for this page.
// It stores text, so we turn our list into text (JSON) to save it.
const STORAGE_KEY = "pantryHelper.ingredients";

// Read a saved list. If what's saved is damaged, start with an empty list
// rather than breaking the page.
function loadSavedList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function loadIngredients() {
  return loadSavedList(STORAGE_KEY).filter(name => typeof name === "string" && plainName(name) !== "");
}

function saveIngredients() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients));
}

// The list we're working with, loaded once when the page opens.
let ingredients = loadIngredients();

// ---------- Changing the list ----------

// Add one or more ingredients. "tofu, Spinach " becomes ["tofu", "spinach"].
function addIngredients(text) {
  const names = text
    .split(",")
    .map(name => name.trim().toLowerCase())
    .filter(name => plainName(name) !== ""); // skip blanks and things like "-" or "!!"

  for (const name of names) {
    if (!ingredients.includes(name)) {
      ingredients.push(name);
    }
  }
  ingredients.sort();
  saveIngredients();
  showIngredients();
  showRecipes(); // what you can cook just changed
}

function removeIngredient(name) {
  ingredients = ingredients.filter(item => item !== name);
  saveIngredients();
  showIngredients();
  showRecipes();
}

// ---------- Showing the list on the page ----------

function showIngredients() {
  const list = document.getElementById("ingredient-list");
  list.innerHTML = ""; // clear the old list, then rebuild it

  for (const name of ingredients) {
    const item = document.createElement("li");
    item.textContent = name;

    const removeButton = document.createElement("button");
    removeButton.textContent = "×";
    removeButton.title = "Remove " + name;
    removeButton.addEventListener("click", () => removeIngredient(name));

    item.appendChild(removeButton);
    list.appendChild(item);
  }

  // Show "No ingredients yet." only when the list is empty.
  document.getElementById("empty-message").hidden = ingredients.length > 0;
}

// ---------- Wiring up the form ----------

document.getElementById("add-ingredient-form").addEventListener("submit", event => {
  event.preventDefault(); // stop the browser from reloading the page
  const input = document.getElementById("ingredient-input");
  addIngredients(input.value);
  input.value = "";
  input.focus();
});

// =====================================================================
// Part 2: recipes
// =====================================================================

// Recipes come from two places:
//   - STARTER_RECIPES, written in recipes.js
//   - recipes added on the page, saved in the browser like the ingredients
const RECIPES_KEY = "pantryHelper.recipes";

function loadAddedRecipes() {
  return loadSavedList(RECIPES_KEY).filter(isValidRecipe);
}

// Does this look like a recipe the page can show? Used when loading saved
// recipes and when importing a file, so one bad recipe can't break the page.
function isValidRecipe(recipe) {
  return recipe !== null && typeof recipe === "object" &&
    typeof recipe.name === "string" && recipe.name.trim() !== "" &&
    Array.isArray(recipe.steps) && recipe.steps.every(step => typeof step === "string") &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.every(ingredient =>
      ingredient !== null && typeof ingredient === "object" &&
      typeof ingredient.item === "string" && plainName(ingredient.item) !== "");
}

function saveAddedRecipes() {
  localStorage.setItem(RECIPES_KEY, JSON.stringify(addedRecipes));
}

let addedRecipes = loadAddedRecipes();

// ---------- Reading the "Add a recipe" form ----------

// Turn one ingredient line into an ingredient object.
// "parsley, a handful (optional)"  ->  { item: "parsley", amount: "a handful", optional: true }
function parseIngredientLine(line) {
  const optional = /\(optional\)/i.test(line);
  const cleaned = line.replace(/\(optional\)/i, "").trim();

  // Everything before the first comma is the name; the rest is the amount.
  const commaAt = cleaned.indexOf(",");
  const item = (commaAt === -1 ? cleaned : cleaned.slice(0, commaAt)).trim().toLowerCase();
  const amount = commaAt === -1 ? "" : cleaned.slice(commaAt + 1).trim();

  const ingredient = { item: item };
  if (amount) ingredient.amount = amount;
  if (optional) ingredient.optional = true;
  return ingredient;
}

// Split a text box into lines, dropping empty ones.
function toLines(text) {
  return text.split("\n").map(line => line.trim()).filter(line => line !== "");
}

// The opposite of parseIngredientLine: turn an ingredient back into a line of text,
// so an existing recipe can be put back into the form for editing.
function ingredientToLine(ingredient) {
  let line = ingredient.item;
  if (ingredient.amount) line += ", " + ingredient.amount;
  if (ingredient.optional) line += " (optional)";
  return line;
}

// ---------- The form has two modes: adding and editing ----------

const recipeForm = document.getElementById("add-recipe-form");

// null means "adding a new recipe".
// While editing, it remembers which recipe: { recipe: ..., isAdded: true/false }
let editing = null;

// Fill every box in the form with a recipe's contents.
// Used for editing, and for checking an imported recipe before saving it.
function fillRecipeForm(recipe) {
  const fields = recipeForm.elements;
  fields["name"].value = recipe.name;
  fields["time"].value = recipe.time || "";
  fields["ingredients"].value = recipe.ingredients.map(ingredientToLine).join("\n");
  fields["steps"].value = recipe.steps.join("\n");
  fields["notes"].value = recipe.notes || "";
}

// Open the form and scroll down to it.
function showRecipeForm() {
  const box = document.getElementById("recipe-form-box");
  box.open = true;
  box.scrollIntoView({ behavior: "smooth" });
}

function startEditing(recipe, isAdded) {
  editing = { recipe: recipe, isAdded: isAdded };
  fillRecipeForm(recipe);

  // Change the labels so it's clear we're editing, not adding.
  document.getElementById("recipe-form-title").textContent = "Edit: " + recipe.name;
  document.getElementById("save-recipe-button").textContent = "Save changes";
  document.getElementById("cancel-edit-button").hidden = false;
  showRecipeForm();
}

function stopEditing() {
  editing = null;
  recipeForm.reset(); // empty every box
  document.getElementById("import-message").hidden = true;
  document.getElementById("recipe-form-title").textContent = "Add a recipe";
  document.getElementById("save-recipe-button").textContent = "Save recipe";
  document.getElementById("cancel-edit-button").hidden = true;
}

document.getElementById("cancel-edit-button").addEventListener("click", () => {
  stopEditing();
  document.getElementById("recipe-form-box").open = false;
});

recipeForm.addEventListener("submit", event => {
  event.preventDefault();
  // form.elements lets us find each box by its name="..." in index.html.
  const fields = recipeForm.elements;

  const recipe = {
    name: fields["name"].value.trim(),
    time: fields["time"].value.trim(),
    ingredients: toLines(fields["ingredients"].value)
      .map(parseIngredientLine)
      .filter(ingredient => plainName(ingredient.item) !== ""), // skip lines with no name
    steps: toLines(fields["steps"].value),
    notes: fields["notes"].value.trim(),
  };

  if (editing === null) {
    // Brand-new recipe. Date.now() gives a unique number so we can find it later.
    recipe.id = Date.now();
    addedRecipes.push(recipe);
  } else if (editing.isAdded) {
    // Editing one of your recipes: keep its id and swap the new version in.
    recipe.id = editing.recipe.id;
    if (editing.recipe.replaces) recipe.replaces = editing.recipe.replaces;
    addedRecipes = addedRecipes.map(old => (old.id === recipe.id ? recipe : old));
  } else {
    // Editing a starter recipe: save "your version", which replaces the
    // original on the page. We remember the original's name to know which one.
    recipe.id = Date.now();
    recipe.replaces = editing.recipe.name;
    addedRecipes.push(recipe);
  }

  const wasEditing = editing !== null;
  saveAddedRecipes();
  stopEditing();
  if (wasEditing) document.getElementById("recipe-form-box").open = false;
  showRecipes();
});

function deleteRecipe(id) {
  addedRecipes = addedRecipes.filter(recipe => recipe.id !== id);
  saveAddedRecipes();
  showRecipes();
}

// ---------- Showing recipes on the page ----------

// A small helper: make an element with some text in it.
function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

// The small line under a missing ingredient that suggests a swap.
// Gives back nothing (undefined) when there's nothing worth showing.
function makeSwapLine(ingredient, found) {
  if (!found) return; // you have this ingredient, so no swap needed

  if (found.kind === "owned") {
    return makeElement("div", "↳ Swap: use " + swapText(found.swap) + " (" + found.swap.how + ")", "swap swap-owned");
  }

  // For optional ingredients, only mention swaps you already have: no shopping for garnishes.
  if (ingredient.optional) return;

  if (found.kind === "buy") {
    return makeElement("div",
      "↳ You could pick up " + ingredient.item + ", or " + swapText(found.swap) + " (" + found.swap.how + ")",
      "swap swap-buy");
  }
  return makeElement("div", "↳ You could pick up " + ingredient.item + " (no common swap)", "swap swap-buy");
}

// Build one recipe "card". It uses <details>, which the browser opens and
// closes for us when you click the title.
function makeRecipeCard(recipe, isAdded, result, group) {
  const card = makeElement("details", "", "recipe");
  card.dataset.name = recipe.name; // lets showRecipes remember which cards were open

  const title = makeElement("summary");
  title.appendChild(makeElement("span", recipe.name, "recipe-name"));
  if (recipe.time) title.appendChild(makeElement("span", recipe.time, "recipe-time"));
  if (recipe.replaces) title.appendChild(makeElement("span", "your version", "tag"));
  else if (isAdded) title.appendChild(makeElement("span", "added by you", "tag"));
  title.appendChild(makeBadge(result, group));
  card.appendChild(title);

  const beforeYouStart = makeBeforeYouStart(recipe, result);
  if (beforeYouStart) card.appendChild(beforeYouStart);

  card.appendChild(makeElement("h3", "Ingredients"));
  const ingredientList = makeElement("ul", "", "ingredients");
  for (const ingredient of recipe.ingredients) {
    const text = ingredient.amount ? ingredient.amount + " " + ingredient.item : ingredient.item;
    const line = makeElement("li", text);
    // Mark each line: ✓ you have it, ✗ you don't. Missing optional ones are just greyed out.
    const youHaveIt = result.have.includes(ingredient);
    line.className = youHaveIt ? "have" : ingredient.optional ? "skip" : "missing";
    line.prepend(makeElement("span", youHaveIt ? "✓ " : "✗ ", "mark"));
    if (ingredient.optional) line.appendChild(makeElement("span", "optional", "tag"));

    const swapLine = makeSwapLine(ingredient, result.swaps.get(ingredient));
    if (swapLine) line.appendChild(swapLine);

    ingredientList.appendChild(line);
  }
  card.appendChild(ingredientList);

  card.appendChild(makeElement("h3", "Steps"));
  const stepList = makeElement("ol");
  for (const step of recipe.steps) stepList.appendChild(makeElement("li", step));
  card.appendChild(stepList);

  if (recipe.notes) card.appendChild(makeElement("p", "Notes: " + recipe.notes, "hint recipe-notes"));

  // Buttons at the bottom of the card.
  const buttons = makeElement("div", "", "card-buttons");

  const editButton = makeElement("button", "Edit", "edit-recipe");
  editButton.addEventListener("click", () => startEditing(recipe, isAdded));
  buttons.appendChild(editButton);

  if (isAdded) {
    // For "your version" of a starter recipe, deleting it brings the original back.
    const label = recipe.replaces ? "Undo my changes" : "Delete this recipe";
    const question = recipe.replaces
      ? "Go back to the original \"" + recipe.replaces + "\"?"
      : "Delete \"" + recipe.name + "\"?";
    const deleteButton = makeElement("button", label, "delete-recipe");
    deleteButton.addEventListener("click", () => {
      // confirm() pops up an OK / Cancel box, so nothing is deleted by accident.
      if (confirm(question)) deleteRecipe(recipe.id);
    });
    buttons.appendChild(deleteButton);
  }

  card.appendChild(buttons);
  return card;
}

// The badge on the right of each recipe title.
function makeBadge(result, group) {
  const count = result.missing.length;
  if (group === "ready") return makeElement("span", "✓ ready", "badge badge-ready");
  if (group === "swaps") {
    return makeElement("span", count === 1 ? "1 swap" : count + " swaps", "badge badge-swaps");
  }
  if (group === "almost") {
    const toBuy = countToBuy(result);
    return makeElement("span", "buy " + toBuy, "badge badge-missing");
  }
  return makeElement("span", "missing " + count, "badge badge-missing");
}

// The "Before you start" box at the top of a card: every change you'll need
// to make, in one place. Gives back nothing if there are no changes.
function makeBeforeYouStart(recipe, result) {
  const notes = [];

  for (const ingredient of recipe.ingredients) {
    const found = result.swaps.get(ingredient);
    if (!found) continue; // you have it: nothing to do

    if (found.kind === "owned") {
      const prefix = ingredient.optional ? "Optional: use " : "Use ";
      notes.push({
        text: prefix + swapText(found.swap) + " instead of " + ingredient.item + " (" + found.swap.how + ")",
        kind: "owned",
      });
    } else if (!ingredient.optional) {
      const orSwap = found.kind === "buy" ? ", or " + swapText(found.swap) + " to use instead" : "";
      notes.push({ text: "Pick up " + ingredient.item + orSwap, kind: "buy" });
    }
  }

  if (notes.length === 0) return;

  const box = makeElement("div", "", "before-you-start");
  box.appendChild(makeElement("h3", "Before you start"));
  const list = makeElement("ul");
  for (const note of notes) {
    list.appendChild(makeElement("li", (note.kind === "owned" ? "🔄 " : "🛒 ") + note.text));
  }
  box.appendChild(list);
  return box;
}

// How many missing ingredients have no swap you own (so they need shopping).
function countToBuy(result) {
  return result.missing.filter(ingredient => result.swaps.get(ingredient).kind !== "owned").length;
}

// Which group a recipe belongs in, following the rules in CLAUDE.md:
//   "ready"  - nothing missing
//   "swaps"  - 1 or 2 missing, and you own a swap for each
//   "almost" - 1 or 2 missing, and at least one needs shopping
//   "more"   - 3 or more missing
function recipeGroup(result) {
  const count = result.missing.length;
  if (count === 0) return "ready";
  if (count > 2) return "more";
  return countToBuy(result) === 0 ? "swaps" : "almost";
}

// The groups, in the order they appear on the page.
const GROUPS = [
  { key: "ready",  title: "Ready to cook",                 hint: "You have everything." },
  { key: "swaps",  title: "Makeable with swaps",           hint: "Missing one or two things, but you have a swap for each." },
  { key: "almost", title: "Almost: one quick shopping trip", hint: "Missing one or two things. Pick them up and you're set." },
];

function showRecipes() {
  const list = document.getElementById("recipe-list");

  // Remember which cards are open, so redrawing doesn't snap them shut.
  const openNames = [...list.querySelectorAll("details[open]")].map(card => card.dataset.name);
  list.innerHTML = "";

  // Gather every recipe: starter recipes (or your version of one), then the ones you added.
  const all = [];
  for (const starter of STARTER_RECIPES) {
    const yourVersion = addedRecipes.find(recipe => recipe.replaces === starter.name);
    if (yourVersion) all.push({ recipe: yourVersion, isAdded: true });
    else all.push({ recipe: starter, isAdded: false });
  }
  for (const recipe of addedRecipes) {
    // Show it on its own unless it's "your version" of a starter that's already shown above.
    // (If that starter was renamed or removed from recipes.js, your version still shows here.)
    const replacesAStarter = STARTER_RECIPES.some(starter => starter.name === recipe.replaces);
    if (!replacesAStarter) all.push({ recipe: recipe, isAdded: true });
  }

  // Check each recipe once and note which group it belongs in.
  const owned = ownedNames();
  for (const entry of all) {
    entry.result = checkRecipe(entry.recipe, owned);
    entry.group = recipeGroup(entry.result);
  }

  // Within a group: fewest missing first, then fewest to buy, then A to Z.
  all.sort((a, b) =>
    a.result.missing.length - b.result.missing.length ||
    countToBuy(a.result) - countToBuy(b.result) ||
    a.recipe.name.localeCompare(b.recipe.name));

  function addCards(entries, parent) {
    for (const entry of entries) {
      const card = makeRecipeCard(entry.recipe, entry.isAdded, entry.result, entry.group);
      if (openNames.includes(card.dataset.name)) card.open = true;
      parent.appendChild(card);
    }
  }

  let shownCount = 0;
  for (const group of GROUPS) {
    const entries = all.filter(entry => entry.group === group.key);
    if (entries.length === 0) continue; // skip empty groups

    const heading = makeElement("h3", group.title + " (" + entries.length + ")", "group-title group-" + group.key);
    list.appendChild(heading);
    list.appendChild(makeElement("p", group.hint, "hint"));
    addCards(entries, list);
    shownCount += entries.length;
  }

  if (shownCount === 0) {
    list.appendChild(makeElement("p", "Nothing is close yet. Add more ingredients above!", "hint"));
  }

  // Recipes missing 3 or more are tucked away in a closed box at the bottom,
  // so they're out of the way but you can still open and edit them.
  const more = all.filter(entry => entry.group === "more");
  if (more.length > 0) {
    const box = makeElement("details", "", "more-recipes");
    box.dataset.name = "__more__";
    if (openNames.includes("__more__")) box.open = true;
    box.appendChild(makeElement("summary", "Need more shopping (" + more.length + ")"));
    addCards(more, box);
    list.appendChild(box);
  }
}

// =====================================================================
// Part 3: matching recipe ingredients against what you have
// =====================================================================

// Make a name "plain" so different spellings compare equal:
//   "  Frozen Green-Peas " -> "green pea"
// Steps: lowercase, swap punctuation for spaces, drop describing words
// (IGNORE_WORDS in aliases.js), and make the last word singular.
function plainName(name) {
  let words = name
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ") // anything that isn't a letter, number or space
    .split(" ")
    .filter(word => word !== "");

  if (words.length === 0) return ""; // nothing usable, e.g. "-" or "!!"

  const kept = words.filter(word => !IGNORE_WORDS.includes(word));
  if (kept.length > 0) words = kept; // don't throw away every word

  words[words.length - 1] = singular(words[words.length - 1]);
  return words.join(" ");
}

// A simple guess at the singular of an English word. Not perfect, but since
// we apply it to BOTH sides (your list and the recipe), small mistakes cancel out.
function singular(word) {
  if (word.length <= 3) return word;                         // "gas", "pea"
  if (word.endsWith("ies")) return word.slice(0, -3) + "y";  // berries -> berry
  if (word.endsWith("oes")) return word.slice(0, -2);        // tomatoes -> tomato
  if (/(ch|sh|x|ss)es$/.test(word)) return word.slice(0, -2); // radishes -> radish
  if (word.endsWith("ss") || word.endsWith("us")) return word; // hummus stays hummus
  if (word.endsWith("s")) return word.slice(0, -1);          // lentils -> lentil
  return word;
}

// Build a lookup table from ALIASES: every name points to its main name.
//   { "scallion": "green onion", "spring onion": "green onion", "green onion": "green onion", ... }
const aliasLookup = {};
for (const mainName in ALIASES) {
  const main = plainName(mainName);
  aliasLookup[main] = main;
  for (const otherName of ALIASES[mainName]) {
    aliasLookup[plainName(otherName)] = main;
  }
}

// The name we actually compare: plain, then swapped for its main name if it has one.
function matchName(name) {
  const plain = plainName(name);
  return aliasLookup[plain] || plain;
}

// Everything you have, plus the staples, as a Set (a list that's fast to search).
function ownedNames() {
  return new Set([...ingredients, ...STAPLES].map(matchName));
}

// Check one recipe. Returns:
//   have    - ingredients you have
//   missing - required ingredients you don't have (optional ones never count)
//   swaps   - for each ingredient you don't have, the swap suggestion (see findSwap)
function checkRecipe(recipe, owned) {
  const have = [];
  const missing = [];
  const swaps = new Map(); // a Map pairs each ingredient with its swap
  for (const ingredient of recipe.ingredients) {
    if (owned.has(matchName(ingredient.item))) {
      have.push(ingredient);
    } else {
      if (!ingredient.optional) missing.push(ingredient);
      swaps.set(ingredient, findSwap(ingredient.item, owned));
    }
  }
  return { have: have, missing: missing, swaps: swaps };
}

// =====================================================================
// Part 4: substitutions (the table lives in substitutions.js)
// =====================================================================

// Build a lookup table so "Limes", "lime" and "key lime" all find the "lime" entry.
const swapLookup = {};
for (const name in SUBSTITUTIONS) {
  swapLookup[matchName(name)] = SUBSTITUTIONS[name];
}

// A swap's "use" can be one name or a list of names. Always give back a list.
function swapNeeds(swap) {
  return Array.isArray(swap.use) ? swap.use : [swap.use];
}

// Find the best swap for a missing ingredient. Gives back one of:
//   { kind: "owned", swap: ... }  - a swap you have everything for (best!)
//   { kind: "buy",   swap: ... }  - nothing you own works; the first swap listed
//   { kind: "none" }              - the table has no swaps for this ingredient
function findSwap(itemName, owned) {
  const options = swapLookup[matchName(itemName)] || [];

  for (const swap of options) {
    const haveAll = swapNeeds(swap).every(name => owned.has(matchName(name)));
    if (haveAll) return { kind: "owned", swap: swap };
  }

  if (options.length > 0) return { kind: "buy", swap: options[0] };
  return { kind: "none" };
}

// Turn a swap's "use" into readable text: ["paprika", "cumin"] -> "paprika + cumin"
function swapText(swap) {
  return swapNeeds(swap).join(" + ");
}

// =====================================================================
// Part 5: Export and Import (backup file / moving to another device)
// =====================================================================

// "1 recipe" but "2 recipes": add an "s" unless there's exactly one.
function countOf(number, word) {
  return number + " " + word + (number === 1 ? "" : "s");
}

// Show a short message under the backup buttons.
function showBackupMessage(text) {
  const message = document.getElementById("backup-message");
  message.textContent = text;
  message.hidden = false;
}

// ---------- Export ----------

document.getElementById("export-button").addEventListener("click", () => {
  // Everything we keep in the browser, bundled into one object.
  const data = {
    app: "pantry-helper", // a label so Import can tell this is the right kind of file
    version: 1,
    exportedAt: new Date().toISOString(),
    ingredients: ingredients,
    recipes: addedRecipes,
  };

  // JSON.stringify(data, null, 2) turns it into text, nicely indented
  // so the file is easy to read (and so Git can show clear line-by-line changes).
  const text = JSON.stringify(data, null, 2);

  // The browser "downloads" text we made ourselves: wrap it in a Blob (a file in memory),
  // make a temporary link to it, and click that link for you.
  const file = new Blob([text], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "pantry-data.json";
  link.click();
  URL.revokeObjectURL(link.href); // tidy up the temporary link

  showBackupMessage("Exported " + countOf(ingredients.length, "ingredient") + " and " +
    countOf(addedRecipes.length, "recipe") + " to pantry-data.json (check your Downloads folder).");
});

// ---------- Import ----------

// The visible "Import from file…" button just clicks the hidden file picker.
document.getElementById("import-button").addEventListener("click", () => {
  document.getElementById("import-file").click();
});

// Runs when you've picked a file.
document.getElementById("import-file").addEventListener("change", async event => {
  const picker = event.target;
  const chosen = picker.files[0];
  picker.value = ""; // reset, so picking the same file again still works
  if (!chosen) return;

  let data;
  try {
    data = JSON.parse(await chosen.text()); // read the file, then turn its text back into data
  } catch (error) {
    showBackupMessage("Couldn't read that file. Is it a pantry-data.json from Export?");
    return;
  }

  // Check it looks like our file before replacing anything.
  if (data === null || data.app !== "pantry-helper" ||
      !Array.isArray(data.ingredients) || !Array.isArray(data.recipes)) {
    showBackupMessage("That file doesn't look like a Pantry Helper export, so nothing was changed.");
    return;
  }

  // Check every item inside too, so a damaged file can't break the page.
  const badIngredient = data.ingredients.some(name => typeof name !== "string");
  const badRecipe = data.recipes.find(recipe => !isValidRecipe(recipe));
  if (badIngredient || badRecipe) {
    const which = badRecipe && typeof badRecipe.name === "string" ? " (problem in \"" + badRecipe.name + "\")" : "";
    showBackupMessage("Part of that file is damaged" + which + ", so nothing was changed.");
    return;
  }

  const question = "Replace what's on this page with the file?\n\n" +
    "The file has " + countOf(data.ingredients.length, "ingredient") + " and " +
    countOf(data.recipes.length, "recipe") + ".\n" +
    "This page has " + countOf(ingredients.length, "ingredient") + " and " +
    countOf(addedRecipes.length, "recipe") + ".";
  if (!confirm(question)) return;

  ingredients = data.ingredients;
  addedRecipes = data.recipes;
  saveIngredients();
  saveAddedRecipes();
  stopEditing(); // in case the form was half-way through editing an old recipe
  showIngredients();
  showRecipes();
  showBackupMessage("Imported " + countOf(ingredients.length, "ingredient") + " and " +
    countOf(addedRecipes.length, "recipe") + ".");
});

// ---------- Start-up: draw everything once when the page opens ----------

showIngredients();
showRecipes();
