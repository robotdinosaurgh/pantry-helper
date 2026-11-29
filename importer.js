// Pantry Helper: importing recipes (phase 2).
//   Part 1: reading one ingredient line, like "1 (15 oz) can chickpeas, drained"
//   Part 2: turning imported text into a recipe, and putting it in the form to check
//   Part 3: "Paste a recipe": sorting one big pasted block into name, ingredients, steps
//
// Reading recipes written by other people is never perfect, so everything
// imported goes into the recipe form first, for you to check before saving.

// =====================================================================
// Part 1: reading one ingredient line
// =====================================================================

// Fraction characters some websites use, and plain-text versions of them.
const FRACTIONS = {
  "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4",
  "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5", "⅙": "1/6", "⅚": "5/6",
  "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8",
};

// Words that are measurements, not ingredients. Plural forms are handled below.
const UNITS = [
  "cup", "c", "tablespoon", "tbsp", "tbs", "tbl", "tb", "teaspoon", "tsp", "ts",
  "ounce", "oz", "fl oz", "pound", "lb", "gram", "g", "kilogram", "kg",
  "milliliter", "millilitre", "ml", "liter", "litre", "l", "quart", "qt", "pint", "pt",
  "can", "tin", "jar", "bottle", "package", "pkg", "packet", "bag", "box", "carton", "block",
  "bunch", "clove", "head", "stalk", "stick", "sprig", "slice", "piece", "pinch", "dash",
  "handful", "drop", "inch", "cm", "knob", "thumb", "splash", "drizzle", "sheet", "leaf",
];

// Words that describe a quantity rather than being the ingredient.
const QUANTITY_WORDS = [
  "a", "an", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "dozen", "half", "few", "couple", "several", "about", "approx", "approximately", "around",
  "heaped", "heaping", "level", "scant", "rounded", "generous", "small", "medium", "large",
  "big", "to", "or", "-", "–", "x",
];

// Phrases that mean "you can leave this out".
const OPTIONAL_PHRASES = [
  "optional", "for garnish", "to garnish", "for serving", "to serve", "to taste",
  "for topping", "if desired", "if you like",
];

// Is this word a number, fraction or range like "2", "1/2", "1.5", "2-3"?
function isNumberWord(word) {
  return /^[\d.\/\-–]+$/.test(word) && /\d/.test(word);
}

// Is this word a unit? Accepts plurals ("cups", "bunches") and a trailing dot ("tbsp.").
// Also accepts sizes stuck to a number, like "1-inch" or "400g".
function isUnitWord(word) {
  const w = word.toLowerCase().replace(/\.$/, "");
  if (UNITS.includes(w)) return true;
  if (w.endsWith("es") && UNITS.includes(w.slice(0, -2))) return true; // bunches
  if (w.endsWith("s") && UNITS.includes(w.slice(0, -1))) return true;  // cups
  if (w === "leaves") return true;
  return /^\d[\d.\/]*-?(inch|in|cm|g|gram|kg|ml|l|oz|ounce|lb|pound)s?$/.test(w); // 1-inch, 400g, 14-ounce
}

// Read one line from a recipe's ingredient list. Gives back:
//   { item: "chickpeas", amount: "1 can (15 oz)", optional: false, note: "drained and rinsed" }
// "note" is preparation (chopped, drained...). The importer moves it into the recipe's notes.
function readIngredientLine(rawLine) {
  let text = rawLine;

  // Swap fraction characters for plain text: "1½" -> "1 1/2"
  for (const symbol in FRACTIONS) {
    text = text.split(symbol).join(" " + FRACTIONS[symbol]);
  }

  // Tidy up: drop list bullets and checkboxes, and squash repeated spaces.
  text = text.replace(/^[\s\-–•*▢□☐✓✔·]+(?=\S)/, "").replace(/\s+/g, " ").trim();

  // Is it optional? Look before removing anything.
  const lower = text.toLowerCase();
  const optional = OPTIONAL_PHRASES.some(phrase => lower.includes(phrase));

  // Take out anything in brackets. "(15 oz)" is a size, so it goes in the amount.
  // "(optional)" and similar are dropped, since we already noted it.
  const sizes = [];
  text = text.replace(/\(([^)]*)\)/g, (match, inside) => {
    const isOptionalNote = OPTIONAL_PHRASES.some(phrase => inside.toLowerCase().includes(phrase));
    if (!isOptionalNote && inside.trim() !== "") sizes.push("(" + inside.trim() + ")");
    return " ";
  }).replace(/\s+/g, " ").trim();

  // Everything after the first comma is preparation: "chickpeas, drained and rinsed".
  let note = "";
  const commaAt = text.indexOf(",");
  if (commaAt !== -1) {
    note = text.slice(commaAt + 1).trim();
    text = text.slice(0, commaAt).trim();
  }

  // "juice of 1 lemon" / "zest of 2 limes" -> read the rest, then remember juice/zest.
  let partOf = "";
  const juiceMatch = text.match(/^(juice|zest|zest and juice) of (.+)$/i);
  if (juiceMatch) {
    partOf = juiceMatch[1].toLowerCase();
    text = juiceMatch[2];
  }

  // Walk along the words: numbers, quantity words and units go into the amount;
  // the first word that's none of those starts the ingredient's name.
  const words = text.split(" ");
  const amountWords = [];
  while (words.length > 1) {
    const word = words[0];
    const plainWord = word.toLowerCase().replace(/\.$/, "");
    if (isNumberWord(word) || isUnitWord(word) || QUANTITY_WORDS.includes(plainWord)) {
      amountWords.push(words.shift());
    } else if (plainWord === "of" && amountWords.length > 0) {
      words.shift(); // "a pinch of salt": skip the "of"
    } else {
      break;
    }
  }

  // "3 garlic cloves" -> the unit came after the name. Move it to the amount.
  // Only for these words: "bay leaves" or "tomato paste can" should stay as they are.
  const lastWord = words[words.length - 1].toLowerCase();
  if (words.length > 1 && /^(cloves?|stalks?|sprigs?)$/.test(lastWord)) {
    amountWords.push(words.pop());
  }

  let item = words.join(" ").replace(/^of /i, "").trim().toLowerCase();
  // Drop leftover "to taste"/"for serving" style phrases from the name.
  for (const phrase of OPTIONAL_PHRASES) item = item.replace(phrase, "").trim();
  item = item.replace(/\s+/g, " ").replace(/[\s.;:]+$/, "");

  // "salt and pepper": salt is a staple, so the part worth checking is the pepper.
  if (/^salt (and|&) (black |ground |ground black )?pepper$/.test(item)) item = "black pepper";

  if (partOf) note = [partOf, note].filter(Boolean).join(", "); // keep "juice" as a note

  const amount = [...amountWords, ...sizes].join(" ").trim();
  return { item: item, amount: amount, optional: optional, note: note };
}

// =====================================================================
// Part 2: from imported text to a recipe in the form
// =====================================================================

// Build a recipe from imported pieces:
//   { name, time, ingredientLines: [...], stepLines: [...], notes: [...], source }
// Prep notes ("drained", "diced") are collected into the recipe's notes,
// so nothing useful is lost.
function buildImportedRecipe(pieces) {
  const ingredients = [];
  const prepNotes = [];

  for (const line of pieces.ingredientLines) {
    const read = readIngredientLine(line);
    if (plainName(read.item) === "") continue; // nothing usable on this line

    const ingredient = { item: read.item };
    if (read.amount) ingredient.amount = read.amount;
    if (read.optional) ingredient.optional = true;
    ingredients.push(ingredient);

    // "to taste" and "for garnish" are already covered by the optional label.
    const note = read.note.replace(/^(to taste|for garnish|for serving|to serve|optional)$/i, "");
    if (note) prepNotes.push(read.item + " – " + note);
  }

  const notes = [...(pieces.notes || [])];
  if (prepNotes.length > 0) notes.push("Prep: " + prepNotes.join("; "));
  if (pieces.source) notes.push("From: " + pieces.source);

  return {
    name: (pieces.name || "").trim() || "Imported recipe",
    time: (pieces.time || "").trim(),
    ingredients: ingredients,
    steps: pieces.stepLines.map(step => step.trim()).filter(step => step !== ""),
    notes: notes.join("\n"),
  };
}

// Put an imported recipe into the "Add a recipe" form so you can check it.
// Nothing is saved until you click "Save recipe".
function reviewImportedRecipe(recipe) {
  stopEditing(); // start from a clean form in "add" mode
  fillRecipeForm(recipe);

  const message = document.getElementById("import-message");
  message.textContent = "Check this recipe before saving: " + countOf(recipe.ingredients.length, "ingredient") +
    " and " + countOf(recipe.steps.length, "step") + " found. Each ingredient line is " +
    "\"name, amount\". Fix anything that looks off, then click Save recipe.";
  message.hidden = false;
  showRecipeForm();
}

// =====================================================================
// Part 3: "Paste a recipe"
// =====================================================================

// Headings that start the ingredients or the steps.
const INGREDIENT_HEADING = /^ingredients?\b[\s:]*$/i;
const STEP_HEADING = /^(instructions?|directions?|method|steps?|preparation|how to make( it)?)\b[\s:]*$/i;

// Leftover website buttons that get copied along with recipes.
const JUNK_LINE = /^(print( recipe)?|pin( recipe)?|save( recipe)?|rate( this)?( recipe)?|share|jump to recipe|cook mode|prevent your screen from going dark|notes?:?|nutrition.*|▢)$/i;

// Does this line look like an ingredient? Starts with a number or fraction,
// or is short and isn't a sentence.
function looksLikeIngredient(line) {
  const text = line.replace(/^[\s\-–•*▢□☐]+/, "");
  if (/^[\d½⅓⅔¼¾⅛]/.test(text) && !/^\d+[.)]\s/.test(text)) return true;
  return text.length <= 50 && !/[.!]$/.test(text);
}

// Does this line look like a cooking step? Numbered ("1. Heat the oil"),
// long, or a full sentence.
function looksLikeStep(line) {
  if (/^(step\s*)?\d+\s*[.):]\s+\S/i.test(line)) return true;
  if (line.length > 70) return true;
  return /[.!]$/.test(line) && line.split(" ").length >= 6;
}

// Sort one big pasted block into a recipe.
function sortPastedRecipe(text) {
  const pieces = { name: "", time: "", ingredientLines: [], stepLines: [], notes: [] };
  let section = "start"; // "start", "ingredients" or "steps"

  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line !== "");

  for (const line of lines) {
    if (JUNK_LINE.test(line)) continue;
    if (INGREDIENT_HEADING.test(line)) { section = "ingredients"; continue; }
    if (STEP_HEADING.test(line)) { section = "steps"; continue; }
    if (/^step\s*\d+:?$/i.test(line)) continue; // "Step 1" on a line of its own

    // "Total Time: 45 minutes" -> the recipe's time. Total time wins over prep or cook time.
    const timeMatch = line.match(/^(total time|cook time|prep time|time|ready in)\s*[:\-]?\s*(.+)$/i);
    if (timeMatch && section !== "steps") {
      if (!pieces.time || /total/i.test(timeMatch[1])) pieces.time = timeMatch[2];
      continue;
    }
    // "Serves 4" -> keep as a note.
    if (/^(serves|servings|yield|makes)\b/i.test(line) && section !== "steps") {
      pieces.notes.push(line);
      continue;
    }

    if (section === "start") {
      // The first line that isn't an ingredient or a step is the recipe's name.
      if (!pieces.name && !/^[\d½⅓⅔¼¾⅛]/.test(line) && !looksLikeStep(line)) {
        pieces.name = line;
        continue;
      }
      section = looksLikeStep(line) ? "steps" : "ingredients";
    }

    if (section === "ingredients") {
      if (looksLikeStep(line)) {
        section = "steps"; // no "Instructions" heading, but this is clearly a step
      } else {
        if (/:$/.test(line) && line.length < 40) continue; // sub-heading like "For the sauce:"
        pieces.ingredientLines.push(line);
        continue;
      }
    }

    // A step: drop numbering like "1." or "Step 2:" from the front.
    pieces.stepLines.push(line.replace(/^(step\s*)?\d+\s*[.):\-]?\s+(?=\D)/i, ""));
  }

  return buildImportedRecipe(pieces);
}

document.getElementById("paste-button").addEventListener("click", () => {
  const box = document.getElementById("paste-recipe");
  if (box.value.trim() === "") {
    box.focus();
    return;
  }
  reviewImportedRecipe(sortPastedRecipe(box.value));
  box.value = "";
});
