// Substitutions: what to use when a recipe needs something you don't have.
// THIS IS A FIRST DRAFT — please review it, and change anything you like.
//
// How it's written:
//   "ingredient you're missing": [
//     { use: "what to use instead", how: "a short tip" },
//     { use: ["two things", "used together"], how: "a short tip" },
//   ],
//
// - The app tries the swaps in order and picks the FIRST one you have.
//   So put the best swap first.
// - If you have none of them, the first swap is shown as a "you could pick this up" note.
// - "use" can be one ingredient, or a list in [ ] when you need all of them together.
// - Staples (oil, water, salt, flour, sugar) count as things you have.
// - Names are matched loosely, just like your ingredient list (plurals, aliases, etc.).

const SUBSTITUTIONS = {
  // ---------- Citrus, vinegar and sauces ----------
  "lemon": [
    { use: "lime", how: "same amount" },
//    { use: "apple cider vinegar", how: "use about half as much" },
//    { use: "white vinegar", how: "use about half as much" },
  ],
  "lime": [
    { use: "lemon", how: "same amount" },
//    { use: "apple cider vinegar", how: "use about half as much" },
  ],
  "rice vinegar": [
    { use: "apple cider vinegar", how: "same amount, plus a pinch of sugar" },
    { use: "white vinegar", how: "use a little less, plus a pinch of sugar" },
//    { use: "lemon", how: "same amount of juice" },
  ],
  "apple cider vinegar": [
    { use: "white vinegar", how: "same amount" },
    { use: "rice vinegar", how: "same amount" },
    { use: "lemon", how: "same amount of juice" },
  ],
  "soy sauce": [
    { use: "coconut aminos", how: "same amount; a little sweeter" },
    { use: "miso", how: "1 tsp miso thinned with 1 tbsp water per tbsp soy sauce" },
  ],
  "miso": [
    { use: "soy sauce", how: "about half as much" },
    { use: "tahini", how: "same amount, plus a pinch of salt" },
  ],
  "vegetable broth": [
    { use: "bouillon cube", how: "1 cube per 2 cups of water" },
    { use: "miso", how: "1 tbsp miso per cup of water" },
    { use: "soy sauce", how: "1 tbsp soy sauce per cup of water" },
  ],
  "canned tomato": [
    { use: "tomato", how: "about 6 fresh tomatoes per can, chopped and simmered a bit longer" },
    { use: "tomato sauce", how: "same amount" },
    { use: "tomato paste", how: "3 tbsp paste + 1 cup water per can" },
  ],
  "tomato paste": [
    { use: "canned tomato", how: "simmer 1 cup down until thick" },
    { use: "ketchup", how: "same amount; a little sweeter" },
  ],

  // ---------- Sweeteners and spreads ----------
  "maple syrup": [
    { use: "agave", how: "same amount" },
    { use: "brown sugar", how: "same amount plus a splash of water" },
  //   { use: "sugar", how: "same amount dissolved in a splash of warm water" },
  ],
  "agave": [
    { use: "maple syrup", how: "same amount" },
    { use: "sugar", how: "same amount dissolved in a splash of warm water" },
  ],
  "brown sugar": [
    { use: ["sugar", "maple syrup"], how: "1 cup sugar + 1 tbsp maple syrup" },
    { use: "sugar", how: "same amount; slightly less rich" },
  ],
  "peanut butter": [
    { use: "almond butter", how: "same amount" },
    { use: "sunflower seed butter", how: "same amount" },
    { use: "tahini", how: "same amount, plus a little maple syrup" },
  ],
  "tahini": [
    { use: "sunflower seed butter", how: "same amount" },
    { use: "peanut butter", how: "same amount; stronger flavor" },
    { use: "almond butter", how: "same amount" },
  ],

  // ---------- Milks and creams ----------
  "plant milk": [
    { use: "coconut milk", how: "half coconut milk, half water" },
    { use: "water", how: "fine in pancakes and baking; a bit less rich" },
  ],
  "coconut milk": [
    { use: "cashew", how: "blend 1 cup soaked cashews with 1 cup water" },
    { use: "plant milk", how: "same amount; thinner and less rich" },
  ],
  "coconut cream": [
    { use: "coconut milk", how: "use the thick part from the top of the can" },
    { use: "cashew", how: "blend 1 cup soaked cashews with 1/2 cup water" },
  ],

  // ---------- Onions, garlic, ginger ----------
  "onion": [
    { use: "shallot", how: "2–3 shallots per onion" },
    { use: "leek", how: "1 leek per onion, white and light green parts" },
    { use: "green onion", how: "1 bunch per onion" },
    { use: "onion powder", how: "1 tbsp per onion" },
  ],
  "green onion": [
    { use: "chive", how: "same amount" },
    { use: "shallot", how: "1 small shallot, finely chopped" },
    { use: "onion", how: "a few tbsp, very finely chopped" },
  ],
  "shallot": [
    { use: "onion", how: "1/2 small onion per shallot" },
    { use: "green onion", how: "white parts of 3–4 per shallot" },
  ],
  "garlic": [
    { use: "garlic powder", how: "1/8 tsp per clove" },
  ],
  "ginger": [
    { use: "ginger paste", how: "1 tsp per thumb-sized piece" },
  ],

  // ---------- Herbs, greens and vegetables ----------
  "cilantro": [
    { use: "parsley", how: "same amount, plus a squeeze of lime" },
    { use: "basil", how: "same amount" },
    { use: "green onion", how: "same amount" },
  ],
  "parsley": [
    { use: "cilantro", how: "same amount" },
    { use: "basil", how: "same amount" },
  ],
  "basil": [
    { use: "parsley", how: "same amount" },
    { use: "spinach", how: "same amount; milder" },
  ],
  "spinach": [
    { use: "kale", how: "same amount, stems removed; cook a few minutes longer" },
    { use: "chard", how: "same amount" },
    { use: "bok choy", how: "same amount" },
    { use: "arugula", how: "same amount; more peppery" },
  ],
  "kale": [
    { use: "spinach", how: "same amount; cooks faster" },
    { use: "chard", how: "same amount" },
    { use: "collard greens", how: "same amount, sliced thin" },
  ],
  "bell pepper": [
    { use: "zucchini", how: "same amount" },
    { use: "poblano", how: "same amount; a little spicy" },
  ],
  "zucchini": [
    { use: "yellow squash", how: "same amount" },
    { use: "eggplant", how: "same amount" },
  ],
  "carrot": [
    { use: "sweet potato", how: "same amount" },
    { use: "parsnip", how: "same amount" },
    { use: "butternut squash", how: "same amount" },
  ],
  "celery": [
    { use: "fennel", how: "same amount" },
    { use: "bok choy", how: "the stems, same amount" },
  ],
  "potato": [
    { use: "sweet potato", how: "same amount" },
  ],
  "sweet potato": [
    { use: "butternut squash", how: "same amount" },
    { use: "potato", how: "same amount" },
  ],
  "mushroom": [
    { use: "eggplant", how: "same amount" },
    { use: "zucchini", how: "same amount" },
  ],
  "pea": [
    { use: "edamame", how: "same amount" },
    { use: "corn", how: "same amount" },
    { use: "green bean", how: "same amount, cut small" },
  ],
 // "avocado": [
 //   { use: "hummus", how: "a spoonful per serving" },
 // ],

  // ---------- Beans, grains and proteins ----------
  "chickpea": [
    { use: "white bean", how: "same amount" },
    { use: "cannellini bean", how: "same amount" },
    { use: "butter bean", how: "same amount" },
  ],
  "black bean": [
    { use: "pinto bean", how: "same amount" },
    { use: "kidney bean", how: "same amount" },
    { use: "chickpea", how: "same amount" },
  ],
  "pinto bean": [
    { use: "black bean", how: "same amount" },
    { use: "kidney bean", how: "same amount" },
  ],
  "kidney bean": [
    { use: "black bean", how: "same amount" },
    { use: "pinto bean", how: "same amount" },
  ],
  "lentil": [
    { use: "split pea", how: "same amount; may need a few more minutes" },
  ],
  "tofu": [
    { use: "tempeh", how: "same amount, crumbled or cubed" },
    { use: "chickpea", how: "1 can per block, lightly mashed" },
  ],
  "tempeh": [
    { use: "tofu", how: "same amount, extra-firm and pressed" },
  ],
  "noodle": [
    { use: "pasta", how: "any shape, same amount" },
  ],
  "rice": [
    { use: "quinoa", how: "same amount" },
    { use: "couscous", how: "same amount" },
    { use: "barley", how: "same amount; cooks longer" },
  ],
  "quinoa": [
    { use: "rice", how: "same amount" },
    { use: "couscous", how: "same amount" },
  ],
  "tortilla": [
    { use: "pita", how: "1 pita per 2 tortillas" },
    { use: "naan", how: "1 per 2 tortillas" },
    { use: "lettuce", how: "large leaves as wraps" },
  ],

  // ---------- Spices ----------
  "cumin": [
    { use: "chili powder", how: "same amount; has cumin in it" },
    { use: "curry powder", how: "half as much" },
  ],
  "chili powder": [
    { use: ["paprika", "cumin"], how: "2 parts paprika + 1 part cumin" },
    { use: "smoked paprika", how: "same amount" },
    { use: "cayenne", how: "a small pinch; much hotter" },
  ],
  "curry powder": [
    { use: "garam masala", how: "same amount" },
    { use: ["cumin", "turmeric"], how: "2 parts cumin + 1 part turmeric" },
  ],
  "garam masala": [
    { use: "curry powder", how: "same amount" },
  ],
  "turmeric": [
    { use: "curry powder", how: "same amount" },
  ],
  "paprika": [
    { use: "smoked paprika", how: "same amount; smokier" },
    { use: "chili powder", how: "same amount; hotter" },
  ],
  "smoked paprika": [
    { use: "paprika", how: "same amount" },
    { use: "chipotle powder", how: "half as much; hotter" },
  ],
  "nutritional yeast": [
    { use: "miso", how: "1 tsp per 2 tbsp" },
  ],

  // ---------- Oils, seeds, baking ----------
  "oil": [
    {use: "melted vegan butter", how: "melt and use 1.3x quantity"},
  ],
  "sesame oil": [
    { use: "sesame seed", how: "toast and sprinkle on top" },
    { use: "oil", how: "same amount; loses the nutty flavor" },
  ],
  "sesame seed": [
    { use: "peanut", how: "chopped, same amount" },
    { use: "hemp seed", how: "same amount" },
  ],
  "coconut oil": [
    { use: "oil", how: "same amount" },
  ],
  "vegan butter": [
    { use: "coconut oil", how: "same amount" },
    { use: "oil", how: "use about 3/4 as much" },
  ],
  "baking powder": [
    { use: ["baking soda", "lemon"], how: "1/4 tsp soda + 1/2 tsp lemon juice per 1 tsp" },
    { use: ["baking soda", "apple cider vinegar"], how: "1/4 tsp soda + 1/2 tsp vinegar per 1 tsp" },
  ],
  "baking soda": [
    { use: "baking powder", how: "3 times as much" },
  ],
  "vanilla extract": [
    { use: "maple syrup", how: "same amount" },
    { use: "cinnamon", how: "a pinch" },
  ],

  // ---------- Making non-plant-based recipes plant-based ----------
  // Handy when you add a recipe from somewhere else (and for phase 2).
  "egg": [
    { use: "ground flaxseed", how: "1 tbsp + 3 tbsp water per egg; rest 5 minutes" },
    { use: "chia seed", how: "1 tbsp + 3 tbsp water per egg; rest 5 minutes" },
    { use: "applesauce", how: "1/4 cup per egg (for baking)" },
    { use: "banana", how: "1/2 mashed banana per egg (for baking)" },
  ],
  "butter": [
    { use: "vegan butter", how: "same amount" },
    { use: "coconut oil", how: "same amount" },
    { use: "oil", how: "use about 3/4 as much" },
  ],
  "milk": [
    { use: "plant milk", how: "same amount" },
  ],
  "buttermilk": [
    { use: ["plant milk", "lemon"], how: "1 cup milk + 1 tbsp lemon juice; rest 5 minutes" },
    { use: ["plant milk", "apple cider vinegar"], how: "1 cup milk + 1 tbsp vinegar; rest 5 minutes" },
  ],
  "heavy cream": [
    { use: "coconut cream", how: "same amount" },
    { use: "cashew", how: "blend 1 cup soaked cashews with 1/2 cup water" },
  ],
  "yogurt": [
    { use: "plant yogurt", how: "same amount" },
  ],
  "honey": [
    { use: "maple syrup", how: "same amount" },
    { use: "agave", how: "same amount" },
  ],
  "parmesan": [
    { use: "nutritional yeast", how: "same amount" },
  ],
  "chicken broth": [
    { use: "vegetable broth", how: "same amount" },
    { use: "bouillon cube", how: "1 cube per 2 cups of water" },
  ],
};
