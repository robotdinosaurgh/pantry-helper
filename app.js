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

document.getElementById("add-recipe-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  // form.elements lets us find each box by its name="..." in index.html.
  const fields = form.elements;

  const recipe = {
    id: Date.now(), // a unique number, so we can find this recipe later to delete it
    name: fields["name"].value.trim(),
    time: fields["time"].value.trim(),
    ingredients: toLines(fields["ingredients"].value).map(parseIngredientLine),
    steps: toLines(fields["steps"].value),
    notes: fields["notes"].value.trim(),
  };

  addedRecipes.push(recipe);
  saveAddedRecipes();
  form.reset();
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
  if (isAdded) title.appendChild(makeElement("span", "added by you", "tag"));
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

  if (isAdded) {
    const deleteButton = makeElement("button", "Delete this recipe", "delete-recipe");
    deleteButton.addEventListener("click", () => {
      // confirm() pops up an OK / Cancel box, so nothing is deleted by accident.
      if (confirm("Delete \"" + recipe.name + "\"?")) deleteRecipe(recipe.id);
    });
    card.appendChild(deleteButton);
  }

  return card;
}

function showRecipes() {
  const list = document.getElementById("recipe-list");
  list.innerHTML = "";
  for (const recipe of STARTER_RECIPES) list.appendChild(makeRecipeCard(recipe, false));
  for (const recipe of addedRecipes) list.appendChild(makeRecipeCard(recipe, true));
}

// ---------- Start-up: draw everything once when the page opens ----------

showIngredients();
showRecipes();
