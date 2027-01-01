import type { IngredientId } from "./ingredients";

/** One value for each family size, from 1 person to 10. */
export type PerSize = readonly [number, number, number, number, number, number, number, number, number, number];

/**
 * How an amount grows with the number of people:
 *   perPerson  multiplied directly (rice, lentils, tins)
 *   bySize     an amount set for each family size (spice, oil, pot water)
 *   toTaste    never multiplied (salt)
 */
export type Amount = { perPerson: number } | { bySize: PerSize } | { toTaste: true };

export interface Recipe {
  slug: string;
  name: string;
  summary: string;
  /** Colours of the food in the pot illustration. */
  food: { base: string; bits: string[] };
  minutes: PerSize;
  ahead?: string;
  contains: string[];
  allergenNote?: string;
  ingredients: { id: IngredientId; amount: Amount }[];
  method: string[];
}

/** SAMPLE RECIPES: not yet test-cooked at any family size. */
export const recipes: Recipe[] = [
  {
    slug: "chickpea-lentil-curry",
    name: "Chickpea and lentil curry",
    summary: "A mild, thick curry with carrots and spinach, served on brown rice.",
    food: { base: "#c8641b", bits: ["#f0c46a", "#3f7d3a", "#f0c46a"] },
    minutes: [45, 45, 50, 50, 55, 60, 60, 65, 70, 70],
    contains: [],
    allergenNote: "Some curry spice contains mustard. Check the packet.",
    ingredients: [
      { id: "chickpeas", amount: { perPerson: 0.5 } },
      { id: "redLentils", amount: { perPerson: 50 } },
      { id: "tomatoes", amount: { perPerson: 0.25 } },
      { id: "brownRice", amount: { perPerson: 75 } },
      { id: "currySpice", amount: { bySize: [2, 3, 5, 6, 7, 8, 9, 10, 11, 12] } },
      { id: "onion", amount: { perPerson: 0.5 } },
      { id: "garlic", amount: { bySize: [1, 2, 3, 3, 4, 5, 5, 6, 6, 7] } },
      { id: "carrot", amount: { perPerson: 1 } },
      { id: "spinach", amount: { perPerson: 0.25 } },
      { id: "oil", amount: { bySize: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4] } },
      { id: "water", amount: { bySize: [250, 400, 550, 700, 850, 1000, 1150, 1300, 1400, 1500] } },
      { id: "salt", amount: { toTaste: true } },
    ],
    method: [
      "Put the rice on to boil in a separate pot of plenty of water. Cook until tender, about 30 minutes, then drain.",
      "Chop the onions and slice the carrots. Fry them gently in the oil until the onion is soft.",
      "Stir in the chopped garlic and curry spice and cook for one minute.",
      "Rinse the lentils. Add them to the pot with the tinned tomatoes and the water, and simmer until the lentils are soft.",
      "Drain the chickpeas and stir them in with the washed, chopped spinach. Cook for five minutes, then taste and add salt if it needs it.",
    ],
  },
  {
    slug: "samp-and-beans",
    name: "Samp and beans with spinach",
    summary: "Slow-cooked samp and sugar beans with a smoky tomato relish.",
    food: { base: "#ecdcb8", bits: ["#9c3f2c", "#9c3f2c", "#3f7d3a"] },
    minutes: [105, 110, 115, 120, 125, 130, 135, 140, 145, 150],
    ahead: "Soak overnight",
    contains: [],
    ingredients: [
      { id: "samp", amount: { perPerson: 75 } },
      { id: "sugarBeans", amount: { perPerson: 50 } },
      { id: "paprika", amount: { bySize: [0.5, 1, 1.5, 2, 2, 2.5, 3, 3, 3.5, 4] } },
      { id: "onion", amount: { perPerson: 0.5 } },
      { id: "tomato", amount: { perPerson: 1 } },
      { id: "garlic", amount: { bySize: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5] } },
      { id: "spinach", amount: { perPerson: 0.25 } },
      { id: "oil", amount: { bySize: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4] } },
      { id: "salt", amount: { toTaste: true } },
    ],
    method: [
      "The night before, cover the samp and beans with plenty of cold water and leave them to soak.",
      "Drain and rinse. Cover with fresh water, bring to the boil and boil hard for 10 minutes.",
      "Turn the heat down and simmer until both are soft. Top up the water whenever it drops below the samp.",
      "While that cooks, fry the chopped onions in the oil until soft. Add the chopped garlic, paprika and chopped tomatoes and cook down to a thick relish.",
      "Stir the washed, chopped spinach into the samp for the last five minutes. Salt to taste and serve with the relish on top.",
    ],
  },
  {
    slug: "pilchard-spaghetti",
    name: "Pilchard and tomato spaghetti",
    summary: "A quick tomato sauce with pilchards, green pepper and lemon.",
    food: { base: "#c93a24", bits: ["#f3d98f", "#f3d98f", "#4d8b3b"] },
    minutes: [25, 25, 30, 30, 35, 35, 40, 40, 45, 45],
    contains: ["Fish", "Wheat (gluten)"],
    ingredients: [
      { id: "pilchards", amount: { perPerson: 0.5 } },
      { id: "spaghetti", amount: { perPerson: 90 } },
      { id: "tomatoes", amount: { perPerson: 0.25 } },
      { id: "oregano", amount: { bySize: [0.5, 1, 1.5, 2, 2, 2.5, 3, 3, 3.5, 4] } },
      { id: "onion", amount: { perPerson: 0.25 } },
      { id: "greenPepper", amount: { perPerson: 0.25 } },
      { id: "garlic", amount: { bySize: [1, 2, 2, 3, 3, 4, 4, 5, 5, 6] } },
      { id: "lemon", amount: { perPerson: 0.25 } },
      { id: "oil", amount: { bySize: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4] } },
      { id: "salt", amount: { toTaste: true } },
    ],
    method: [
      "Put a large pot of water on to boil for the spaghetti.",
      "Chop the onion and green pepper and fry them in the oil until soft. Add the chopped garlic and oregano for one minute.",
      "Add the tinned tomatoes and the sauce from the pilchard tins. Simmer until thick.",
      "Cook the spaghetti as the packet says, then drain it.",
      "Break the pilchards into large pieces and warm them through in the sauce. Stir in the spaghetti, squeeze over the lemon, and add salt only if it needs it.",
    ],
  },
];

export const findRecipe = (slug: string) => recipes.find((r) => r.slug === slug);
