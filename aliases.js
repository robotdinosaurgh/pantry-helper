// Names that mean the same thing, so the app can match them.
//
// How it's written:
//   "main name": ["other name", "another name"],
//
// Capital letters and simple plurals don't matter: "Scallions" is treated
// like "scallion", so you only need to list each name once.

const ALIASES = {
  "green onion": ["scallion", "spring onion"],
  "white onion": ["sweet onion"],
  "chickpea": ["garbanzo bean", "garbanzo"],
  "cilantro": ["coriander leaf", "coriander leaves"],
  "bell pepper": ["capsicum", "red pepper", "green pepper", "yellow pepper", "sweet pepper"],
  "eggplant": ["aubergine"],
  "zucchini": ["courgette"],
  "soy sauce": ["tamari", "shoyu"],
  "plant milk": ["soy milk", "oat milk", "almond milk", "non-dairy milk", "rice milk", "cashew milk"],
  "vegetable broth": ["vegetable stock", "veggie broth", "veggie stock","vegetable bouillon"],
  "canned tomato": ["crushed tomato", "tinned tomato", "tomato passata"],
  "noodle": ["spaghetti", "linguine", "rice noodle", "udon", "soba"],
  "tortilla": ["corn tortilla", "flour tortilla", "wrap"],
  "nutritional yeast": ["nooch"],
  "maple syrup": ["maple"],
  "peanut butter": ["pb"],
  "pea": ["green pea", "garden pea"],
  "rice": ["white rice", "brown rice", "basmati rice", "jasmine rice"],
  "garlic powder": ["granulated garlic"],
  "onion powder": ["granulated onion"],
  "lime": ["key lime"],

  // The always-available staples, so different kinds still count.
  "oil": ["olive oil", "vegetable oil", "canola oil", "neutral oil", "cooking oil", "sunflower oil","palm oil"],
  "flour": ["all-purpose flour", "plain flour", "white flour"],
  "sugar": ["white sugar", "granulated sugar", "cane sugar"],
  "salt": ["sea salt", "kosher salt", "table salt"],
  "water": ["hot water", "cold water"]
};

// Describing words to skip when matching, so "frozen peas" matches "peas"
// and "ground cumin" matches "cumin". Add or remove words as you like.
const IGNORE_WORDS = [
  "fresh", "frozen", "dried", "chopped", "diced", "minced", "sliced",
  "ground", "organic", "raw", "large", "small", "medium", "whole",
  // Common on recipe websites (added for importing):
  "unsweetened", "baby", "extra", "firm", "virgin", "low", "sodium", "reduced",
  "packed", "peeled", "grated", "toasted", "roasted", "cooked", "uncooked", "rinsed", "drained",
  "melted",
];

// Always counted as available, so you never have to list them.
const STAPLES = ["oil", "water", "salt", "flour", "sugar"];
