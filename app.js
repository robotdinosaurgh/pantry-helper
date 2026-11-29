// Pantry Helper: the page's logic.
// For now this file handles the ingredient list and saves it in the browser.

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

showIngredients();
