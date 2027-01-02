import { per100g } from "./foodValues";

/**
 * What can go in a lunchbox. The items are the ones Ecovive chose. Weights per unit are our
 * estimates, so correct `grams` when the real portion is known.
 *
 * Supplier costs do not belong here: this repository is public.
 */
export type FoodId = keyof typeof per100g;
export type SectionId = "main" | "fruit" | "veg" | "snack" | "dairy" | "drink";
export type Colour = "red" | "orange" | "yellow" | "green" | "purple";

export interface Food {
  name: string;
  /** How a number of units is written. */
  unit: (n: number) => string;
  section: SectionId;
  /** Edible grams in one unit. */
  grams: number;
  /** Units added by one tap. */
  step: number;
  /** Size in the picture, per unit. */
  size: [number, number];
  nuts?: boolean;
  chilled?: boolean;
  /**
   * Days it stays good in a fridge after delivery. Left out when it lasts the whole week. Cautious readings of
   * https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts (meat, eggs) and
   * https://extension.umd.edu/resource/storing-garden-fruits-and-vegetables (fruit, veg). Brownie and banana are our estimates.
   */
  keeps?: number;
  colour?: Colour;
}

const count = (one: string, many = `${one}s`) => (n: number) => `${n} ${n === 1 ? one : many}`;

export const foods: Record<FoodId, Food> = {
  ham: { name: "Ham", unit: count("slice"), section: "main", grams: 25, step: 1, size: [96, 62], keeps: 3, chilled: true },
  eggs: { name: "Boiled egg", unit: count("egg"), section: "main", grams: 50, step: 1, size: [104, 66], keeps: 5, chilled: true },
  chickenBalls: { name: "Chicken balls", unit: count("ball"), section: "main", grams: 20, step: 1, size: [56, 54], keeps: 3, chilled: true },
  beefBalls: { name: "Beef balls", unit: count("ball"), section: "main", grams: 20, step: 1, size: [56, 54], keeps: 3, chilled: true },
  chickenNuggets: { name: "Chicken nuggets", unit: count("nugget"), section: "main", grams: 18, step: 1, size: [68, 50], keeps: 3, chilled: true },
  pie: { name: "Mini pie", unit: count("mini pie"), section: "main", grams: 60, step: 1, size: [96, 96], keeps: 3, chilled: true },
  droewors: { name: "Droëwors", unit: (n) => `${n * 10} g`, section: "main", grams: 10, step: 1, size: [150, 24] },

  strawberries: { name: "Strawberries", unit: count("strawberry", "strawberries"), section: "fruit", grams: 15, step: 1, size: [46, 52], keeps: 3, colour: "red" },
  blueberries: { name: "Blueberries", unit: count("blueberry", "blueberries"), section: "fruit", grams: 1.5, step: 8, size: [25, 25], keeps: 3, colour: "purple" },
  grapes: { name: "Grapes", unit: count("grape"), section: "fruit", grams: 5, step: 5, size: [30, 34], keeps: 5, colour: "purple" },
  apple: { name: "Apple", unit: count("small apple"), section: "fruit", grams: 130, step: 1, size: [92, 98], colour: "red" },
  banana: { name: "Banana", unit: count("banana"), section: "fruit", grams: 100, step: 1, size: [170, 76], keeps: 4, colour: "yellow" },

  carrots: { name: "Carrot sticks", unit: count("handful"), section: "veg", grams: 30, step: 1, size: [88, 54], keeps: 3, colour: "orange" },
  cucumber: { name: "Cucumber", unit: count("handful"), section: "veg", grams: 30, step: 1, size: [92, 48], keeps: 3, colour: "green" },
  cherryTomatoes: { name: "Cherry tomatoes", unit: count("tomato", "tomatoes"), section: "veg", grams: 15, step: 1, size: [42, 44], keeps: 3, colour: "red" },

  riceCracker: { name: "Rice cracker", unit: count("cracker"), section: "snack", grams: 9, step: 1, size: [78, 78] },
  wholeGrainCracker: { name: "Whole grain cracker", unit: count("cracker"), section: "snack", grams: 8, step: 1, size: [68, 68] },
  pretzels: { name: "Pretzels", unit: count("pretzel"), section: "snack", grams: 3, step: 3, size: [44, 38] },
  dateBalls: { name: "Date balls", unit: count("ball"), section: "snack", grams: 20, step: 1, size: [50, 50], nuts: true },
  proteinBrownie: { name: "Protein brownie", unit: count("brownie"), section: "snack", grams: 40, step: 1, size: [78, 64], keeps: 5, chilled: true },
  muffin: { name: "Muffin", unit: count("small muffin"), section: "snack", grams: 40, step: 1, size: [84, 84] },
  cookie: { name: "Cookie", unit: count("cookie"), section: "snack", grams: 25, step: 1, size: [76, 76] },
  fruitRoll: { name: "Fruit roll", unit: (n) => `${n * 10} g`, section: "snack", grams: 10, step: 1, size: [50, 50] },
  almonds: { name: "Almonds", unit: count("almond"), section: "snack", grams: 1.2, step: 5, size: [32, 20], nuts: true },
  walnuts: { name: "Walnuts", unit: count("half", "halves"), section: "snack", grams: 2, step: 4, size: [36, 32], nuts: true },
  pecans: { name: "Pecan nuts", unit: count("half", "halves"), section: "snack", grams: 1.5, step: 4, size: [36, 20], nuts: true },

  yoghurt: { name: "Yoghurt (100 g)", unit: count("tub"), section: "dairy", grams: 100, step: 1, size: [112, 112], chilled: true },
  cheese: { name: "Gouda", unit: (n) => `${n * 10} g`, section: "dairy", grams: 10, step: 1, size: [42, 42], chilled: true },

  // Drinks stand beside the box. 200 ml of juice weighs about 210 g.
  water250: { name: "Water 250\u00a0ml", unit: count("bottle"), section: "drink", grams: 250, step: 1, size: [58, 166] },
  water500: { name: "Water 500\u00a0ml", unit: count("bottle"), section: "drink", grams: 500, step: 1, size: [72, 226] },
  fruitJuice: { name: "100% fruit juice 200\u00a0ml", unit: count("box", "boxes"), section: "drink", grams: 210, step: 1, size: [76, 140] },
};

export const foodIds = Object.keys(foods) as FoodId[];
/** What one tap adds, such as "5 grapes". */
export const oneTap = (id: FoodId) => foods[id].unit(foods[id].step);
