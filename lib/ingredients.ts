/**
 * Every ingredient the recipes use. `source` decides which list it appears on:
 *   box      packed and delivered by Ecovive
 *   fresh    bought near home by the customer
 *   kitchen  assumed to be in the cupboard already
 *
 * PRICES ARE SAMPLES, in rand, and are not supplier quotes.
 */
export type Unit = "g" | "tin" | "tsp" | "tbsp" | "ml" | "whole" | "clove" | "bunch";

export interface Ingredient {
  name: string;
  /** Used when the amount is more than one, for countable units. */
  plural?: string;
  unit: Unit;
  source: "box" | "fresh" | "kitchen";
  /** Price per unit (per gram, per tin, per teaspoon). Box items only. */
  price?: number;
  note?: string;
}

export const ingredients = {
  redLentils: { name: "Red lentils", unit: "g", source: "box", price: 0.08 },
  brownRice: { name: "Brown rice", unit: "g", source: "box", price: 0.055 },
  samp: { name: "Samp", unit: "g", source: "box", price: 0.045 },
  sugarBeans: { name: "Dried sugar beans", unit: "g", source: "box", price: 0.085 },
  spaghetti: { name: "Wholewheat spaghetti", unit: "g", source: "box", price: 0.07 },
  chickpeas: { name: "Chickpeas", unit: "tin", source: "box", price: 24, note: "400 g tin" },
  tomatoes: { name: "Chopped tomatoes", unit: "tin", source: "box", price: 25, note: "400 g tin" },
  pilchards: { name: "Pilchards in tomato sauce", unit: "tin", source: "box", price: 34, note: "400 g tin" },
  currySpice: { name: "Mild curry spice", unit: "tsp", source: "box", price: 1.6 },
  paprika: { name: "Smoked paprika", unit: "tsp", source: "box", price: 2 },
  oregano: { name: "Dried oregano", unit: "tsp", source: "box", price: 1.5 },

  onion: { name: "Onion", plural: "Onions", unit: "whole", source: "fresh" },
  garlic: { name: "Garlic", unit: "clove", source: "fresh" },
  carrot: { name: "Carrot", plural: "Carrots", unit: "whole", source: "fresh" },
  tomato: { name: "Tomato", plural: "Tomatoes", unit: "whole", source: "fresh" },
  greenPepper: { name: "Green pepper", plural: "Green peppers", unit: "whole", source: "fresh" },
  lemon: { name: "Lemon", plural: "Lemons", unit: "whole", source: "fresh" },
  spinach: { name: "Spinach", unit: "bunch", source: "fresh" },

  oil: { name: "Cooking oil", unit: "tbsp", source: "kitchen" },
  water: { name: "Water for the pot", unit: "ml", source: "kitchen" },
  salt: { name: "Salt", unit: "tsp", source: "kitchen" },
} satisfies Record<string, Ingredient>;

export type IngredientId = keyof typeof ingredients;
export const ingredient = (id: IngredientId): Ingredient => ingredients[id];
