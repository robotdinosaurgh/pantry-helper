// Pantry Helper: the page's logic.
// Part 1: the ingredient list. Part 2: recipes.

// ---------- Saving and loading ----------

// localStorage is a small notebook the browser keeps for this page.
// It stores text, so we turn our list into text (JSON) to save it.
const STORAGE_KEY = "pantryHelper.ingredients";

function loadIngredients() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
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
    .filter(name => name !== "");

  for (const name of names) {
    if (!ingredients.includes(name)) {
      ingredients.push(name);
    }
  }
  ingredients.sort();
  saveIngredients();
  showIngredients();
}

function removeIngredient(name) {
  ingredients = ingredients.filter(item => item !== name);
  saveIngredients();
  showIngredients();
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
  const saved = localStorage.getItem(RECIPES_KEY);
  return saved ? JSON.parse(saved) : [];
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

function startEditing(recipe, isAdded) {
  editing = { recipe: recipe, isAdded: isAdded };

  // Fill every box with the recipe's current contents.
  const fields = recipeForm.elements;
  fields["name"].value = recipe.name;
  fields["time"].value = recipe.time || "";
  fields["ingredients"].value = recipe.ingredients.map(ingredientToLine).join("\n");
  fields["steps"].value = recipe.steps.join("\n");
  fields["notes"].value = recipe.notes || "";

  // Change the labels so it's clear we're editing, not adding.
  document.getElementById("recipe-form-title").textContent = "Edit: " + recipe.name;
  document.getElementById("save-recipe-button").textContent = "Save changes";
  document.getElementById("cancel-edit-button").hidden = false;

  // Open the form and scroll down to it.
  const box = document.getElementById("recipe-form-box");
  box.open = true;
  box.scrollIntoView({ behavior: "smooth" });
}

function stopEditing() {
  editing = null;
  recipeForm.reset(); // empty every box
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
    ingredients: toLines(fields["ingredients"].value).map(parseIngredientLine),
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

// Build one recipe "card". It uses <details>, which the browser opens and
// closes for us when you click the title.
function makeRecipeCard(recipe, isAdded) {
  const card = makeElement("details", "", "recipe");

  const title = makeElement("summary");
  title.appendChild(makeElement("span", recipe.name, "recipe-name"));
  if (recipe.time) title.appendChild(makeElement("span", recipe.time, "recipe-time"));
  if (recipe.replaces) title.appendChild(makeElement("span", "your version", "tag"));
  else if (isAdded) title.appendChild(makeElement("span", "added by you", "tag"));
  card.appendChild(title);

  card.appendChild(makeElement("h3", "Ingredients"));
  const ingredientList = makeElement("ul");
  for (const ingredient of recipe.ingredients) {
    const text = ingredient.amount ? ingredient.amount + " " + ingredient.item : ingredient.item;
    const line = makeElement("li", text);
    if (ingredient.optional) line.appendChild(makeElement("span", "optional", "tag"));
    ingredientList.appendChild(line);
  }
  card.appendChild(ingredientList);

  card.appendChild(makeElement("h3", "Steps"));
  const stepList = makeElement("ol");
  for (const step of recipe.steps) stepList.appendChild(makeElement("li", step));
  card.appendChild(stepList);

  if (recipe.notes) card.appendChild(makeElement("p", "Notes: " + recipe.notes, "hint"));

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

function showRecipes() {
  const list = document.getElementById("recipe-list");
  list.innerHTML = "";

  // Starter recipes, unless you've saved your own version of one;
  // then your version shows in its place.
  for (const starter of STARTER_RECIPES) {
    const yourVersion = addedRecipes.find(recipe => recipe.replaces === starter.name);
    if (yourVersion) list.appendChild(makeRecipeCard(yourVersion, true));
    else list.appendChild(makeRecipeCard(starter, false));
  }

  // Then the recipes you added from scratch.
  for (const recipe of addedRecipes) {
    if (!recipe.replaces) list.appendChild(makeRecipeCard(recipe, true));
  }
}

// ---------- Start-up: draw everything once when the page opens ----------

showIngredients();
showRecipes();
