// Starter recipes for Pantry Helper.
//
// How a recipe is written:
//   name:        the recipe's title
//   time:        (optional) roughly how long it takes
//   ingredients: a list. Each one has:
//                  item     - the ingredient name the app matches on (keep it simple: "chickpeas")
//                  amount   - (optional) how much, shown on the page ("1 can")
//                  optional - (optional) true for garnishes and extras; they never count as missing
//   steps:       a list of steps, in order
//   notes:       (optional) anything else worth remembering
//
// Every entry is wrapped in { } and separated by commas. Watch your commas and quotes
// when editing: one missing comma stops the whole file from loading.

const STARTER_RECIPES = [
  {
    name: "Chickpea & Spinach Curry",
    time: "30 min",
    ingredients: [
      { item: "onion", amount: "1" },
      { item: "garlic", amount: "3 cloves" },
      { item: "ginger", amount: "1 thumb-sized piece" },
      { item: "curry powder", amount: "2 tbsp" },
      { item: "canned tomatoes", amount: "1 can" },
      { item: "chickpeas", amount: "2 cans" },
      { item: "coconut milk", amount: "1 can" },
      { item: "spinach", amount: "2 big handfuls" },
      { item: "rice", amount: "to serve" },
      { item: "cilantro", amount: "a handful", optional: true },
    ],
    steps: [
      "Start the rice.",
      "Dice the onion and soften it in a little oil for 5 minutes.",
      "Grate in the garlic and ginger, add the curry powder, and stir for 1 minute.",
      "Add the tomatoes, drained chickpeas, and coconut milk. Simmer 15 minutes.",
      "Stir in the spinach until it wilts. Season with salt.",
      "Serve over rice, topped with cilantro.",
    ],
  },
  {
    name: "Black Bean Tacos",
    time: "20 min",
    ingredients: [
      { item: "black beans", amount: "2 cans" },
      { item: "onion", amount: "1" },
      { item: "cumin", amount: "1 tsp" },
      { item: "chili powder", amount: "1 tsp" },
      { item: "tortillas", amount: "8 small" },
      { item: "lime", amount: "1" },
      { item: "avocado", amount: "1" },
      { item: "salsa", optional: true },
      { item: "cilantro", optional: true },
    ],
    steps: [
      "Dice the onion and cook it in a little oil until soft.",
      "Add the drained beans, cumin, chili powder, and a splash of water. Mash lightly and cook 5 minutes.",
      "Squeeze in half the lime and season with salt.",
      "Warm the tortillas in a dry pan.",
      "Fill with beans, sliced avocado, salsa, and cilantro. Serve with lime wedges.",
    ],
  },
  {
    name: "Peanut Noodles",
    time: "15 min",
    ingredients: [
      { item: "noodles", amount: "8 oz (spaghetti works)" },
      { item: "peanut butter", amount: "1/3 cup" },
      { item: "soy sauce", amount: "3 tbsp" },
      { item: "rice vinegar", amount: "1 tbsp" },
      { item: "maple syrup", amount: "1 tbsp" },
      { item: "garlic", amount: "1 clove" },
      { item: "green onions", amount: "2", optional: true },
      { item: "sesame seeds", optional: true },
    ],
    steps: [
      "Cook the noodles. Save 1/2 cup of the cooking water before draining.",
      "Whisk the peanut butter, soy sauce, vinegar, maple syrup, and grated garlic.",
      "Toss the noodles with the sauce, adding cooking water until it's silky.",
      "Top with sliced green onions and sesame seeds.",
    ],
    notes: "Good cold the next day.",
  },
  {
    name: "Cozy Lentil Soup",
    time: "40 min",
    ingredients: [
      { item: "onion", amount: "1" },
      { item: "carrots", amount: "2" },
      { item: "celery", amount: "2 stalks" },
      { item: "garlic", amount: "2 cloves" },
      { item: "lentils", amount: "1 cup, rinsed" },
      { item: "canned tomatoes", amount: "1 can" },
      { item: "vegetable broth", amount: "5 cups" },
      { item: "cumin", amount: "1 tsp" },
      { item: "lemon", amount: "1/2", optional: true },
    ],
    steps: [
      "Dice the onion, carrots, and celery. Cook in a little oil for 8 minutes.",
      "Add the garlic and cumin and stir for 1 minute.",
      "Add the lentils, tomatoes, and broth. Simmer 25–30 minutes until the lentils are soft.",
      "Season with salt and finish with a squeeze of lemon.",
    ],
  },
  {
    name: "Fluffy Pancakes",
    time: "20 min",
    ingredients: [
      { item: "flour", amount: "1 1/2 cups" },
      { item: "sugar", amount: "2 tbsp" },
      { item: "baking powder", amount: "1 tbsp" },
      { item: "salt", amount: "a pinch" },
      { item: "plant milk", amount: "1 1/4 cups" },
      { item: "oil", amount: "2 tbsp, plus more for the pan" },
      { item: "vanilla extract", amount: "1 tsp", optional: true },
      { item: "maple syrup", amount: "to serve", optional: true },
    ],
    steps: [
      "Whisk the flour, sugar, baking powder, and salt in a bowl.",
      "Add the milk, oil, and vanilla. Stir until just combined (a few lumps are fine).",
      "Cook 1/4 cup at a time in a lightly oiled pan over medium heat. Flip when bubbles appear.",
      "Serve with maple syrup.",
    ],
  },
  {
    name: "Tofu Scramble",
    time: "15 min",
    ingredients: [
      { item: "tofu", amount: "1 block (firm)" },
      { item: "onion", amount: "1/2" },
      { item: "bell pepper", amount: "1" },
      { item: "turmeric", amount: "1/2 tsp" },
      { item: "nutritional yeast", amount: "2 tbsp" },
      { item: "soy sauce", amount: "1 tsp" },
      { item: "spinach", amount: "a handful", optional: true },
      { item: "black pepper", optional: true },
    ],
    steps: [
      "Dice the onion and pepper and cook in a little oil for 5 minutes.",
      "Crumble the tofu into the pan with your hands.",
      "Add the turmeric, nutritional yeast, soy sauce, and a splash of water. Stir for 5 minutes.",
      "Fold in the spinach and season with salt and pepper.",
    ],
  },
  {
    name: "Veggie Fried Rice",
    time: "20 min",
    ingredients: [
      { item: "rice", amount: "3 cups cooked (day-old is best)" },
      { item: "frozen peas", amount: "1 cup" },
      { item: "carrots", amount: "1" },
      { item: "garlic", amount: "2 cloves" },
      { item: "green onions", amount: "3" },
      { item: "soy sauce", amount: "3 tbsp" },
      { item: "tofu", amount: "1/2 block", optional: true },
      { item: "sesame oil", amount: "1 tsp", optional: true },
    ],
    steps: [
      "If using tofu, crumble it and fry it in oil until golden. Set aside.",
      "Fry the diced carrot and garlic in oil for 3 minutes.",
      "Add the rice and peas and fry on high heat for 5 minutes, stirring.",
      "Add the soy sauce, tofu, and sliced green onions. Finish with sesame oil.",
    ],
  },
];
