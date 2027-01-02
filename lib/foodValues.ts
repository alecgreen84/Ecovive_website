/**
 * Nutrients per 100 g, in the order of `columns`.
 *
 * From the USDA National Nutrient Database for Standard Reference, release 28, matched to the
 * closest food. Exceptions, all estimates:
 *   droewors         energy, protein, fats and sodium from a Protea Foods label; minerals from beef jerky
 *   proteinBrownie   worked out from a sample recipe (egg, oats, yoghurt, whey, cocoa)
 *   dateBalls        worked out from a sample recipe (dates, almonds, oats, cocoa)
 *   addedSugar       not in the USDA table, so estimated from total sugar. All the sugar in juice counts,
 *                    as in the World Health Organization's "free sugars"
 *   fruitJuice       plain apple juice, the usual base of a 100% blend, with no vitamin C added
 * Replace these with the supplier's label values when they are known.
 */
export const columns = [
  "kj",
  "protein",
  "fat",
  "satFat",
  "carb",
  "fibre",
  "addedSugar",
  "sodium",
  "calcium",
  "iron",
  "zinc",
  "magnesium",
  "potassium",
  "vitA",
  "vitC",
  "folate",
  "b12",
] as const;

export const per100g = {
  strawberries: [134, 0.67, 0.3, 0.015, 7.68, 2, 0, 1, 16, 0.41, 0.14, 13, 153, 1, 58.8, 24, 0],
  blueberries: [238, 0.74, 0.33, 0.028, 14.5, 2.4, 0, 1, 6, 0.28, 0.16, 6, 77, 3, 9.7, 6, 0],
  grapes: [289, 0.72, 0.16, 0.054, 18.1, 0.9, 0, 2, 10, 0.36, 0.07, 7, 191, 3, 3.2, 2, 0],
  apple: [218, 0.26, 0.17, 0.028, 13.8, 2.4, 0, 1, 6, 0.12, 0.04, 5, 107, 3, 4.6, 3, 0],
  banana: [372, 1.09, 0.33, 0.112, 22.8, 2.6, 0, 1, 5, 0.26, 0.15, 27, 358, 3, 8.7, 20, 0],
  cucumber: [62.8, 0.65, 0.11, 0.037, 3.63, 0.5, 0, 2, 16, 0.28, 0.2, 13, 147, 5, 2.8, 7, 0],
  carrots: [172, 0.93, 0.24, 0.037, 9.58, 2.8, 0, 69, 33, 0.3, 0.24, 12, 320, 835, 5.9, 19, 0],
  cherryTomatoes: [75.3, 0.88, 0.2, 0.028, 3.89, 1.2, 0, 5, 10, 0.27, 0.17, 11, 237, 42, 13.7, 15, 0],
  ham: [682, 16.6, 8.6, 2.94, 3.83, 1.3, 0, 1143, 24, 1.02, 1.35, 22, 287, 0, 4, 7, 0.42],
  chickenBalls: [1201, 14.8, 19.6, 3.66, 12.8, 0.3, 0, 532, 19, 0.95, 1.05, 24, 261, 0, 0, 7, 0.29],
  chickenNuggets: [1092, 14.4, 15.4, 3.37, 16.2, 0.7, 0, 538, 38, 1.43, 0.75, 35, 281, 16, 0, 5, 0.23],
  beefBalls: [1197, 14.4, 22.2, 7.63, 8.06, 2.3, 0, 666, 80, 1.77, 1.66, 31, 296, 22, 0, 36, 1],
  droewors: [1845, 43.2, 28, 13.2, 4, 0, 1.8, 2000, 20, 5.42, 8.11, 51, 597, 0, 0, 134, 0.99],
  eggs: [649, 12.6, 10.6, 3.27, 1.12, 0, 0, 124, 50, 1.19, 1.05, 10, 126, 149, 0, 44, 1.11],
  pie: [920, 7.25, 11.4, 4.15, 22.1, 0.8, 0, 365, 14, 1.25, 1.1, 13, 115, 0, 0.3, 28, 0.32],
  cheese: [1490, 24.9, 27.4, 17.6, 2.22, 0, 0, 819, 700, 0.24, 3.9, 29, 121, 165, 0, 21, 1.54],
  yoghurt: [414, 3.98, 1.15, 0.742, 18.6, 0, 12, 53, 138, 0.06, 0.67, 13, 177, 11, 0.6, 9, 0.43],
  muffin: [1569, 4.49, 16.1, 2.84, 53, 1.1, 29, 336, 44, 1.3, 0.37, 10, 121, 21, 0.9, 73, 0.16],
  cookie: [2059, 5.1, 24.7, 8.09, 65.4, 2, 32.9, 311, 21, 5.58, 0.72, 41, 171, 0, 0, 92, 0.03],
  fruitRoll: [1552, 0.1, 3, 0.672, 85.8, 0, 49.2, 317, 32, 1.01, 0.19, 20, 294, 6, 120, 2, 0],
  pretzels: [1607, 10, 2.93, 0.391, 80.4, 3.4, 1, 1240, 27, 4.58, 1.04, 29, 223, 0, 2.1, 166, 0],
  proteinBrownie: [939, 21, 6.7, 2.54, 25.1, 6.69, 0, 69.5, 139, 2.93, 2.93, 119, 388, 44, 0.125, 28.9, 0.738],
  riceCracker: [1619, 8.2, 2.8, 0.57, 81.5, 4.2, 0, 326, 11, 1.49, 3, 131, 290, 0, 0, 21, 0],
  wholeGrainCracker: [1787, 10.6, 14.1, 2.06, 69.5, 10.3, 0.5, 704, 36, 3.34, 2.63, 110, 345, 0, 0, 28, 0],
  dateBalls: [1396, 7.18, 9.1, 1.11, 65.4, 10.3, 0, 3.2, 79.2, 2.39, 1.38, 109, 682, 0, 0.28, 24.7, 0],
  walnuts: [2736, 15.2, 65.2, 6.13, 13.7, 6.7, 0, 2, 98, 2.91, 3.09, 158, 441, 1, 1.3, 98, 0],
  pecans: [2891, 9.17, 72, 6.18, 13.9, 9.6, 0, 0, 70, 2.53, 4.53, 121, 410, 3, 1.1, 22, 0],
  almonds: [2423, 21.1, 49.9, 3.8, 21.6, 12.5, 0, 1, 269, 3.71, 3.12, 270, 733, 0, 0, 44, 0],
  fruitJuice: [192, 0.1, 0.13, 0.022, 11.3, 0.2, 9.62, 4, 8, 0.12, 0.02, 5, 101, 0, 0.9, 0, 0],
  water250: [0, 0, 0, 0, 0, 0, 0, 2, 10, 0, 0, 2, 0, 0, 0, 0, 0],
  water500: [0, 0, 0, 0, 0, 0, 0, 2, 10, 0, 0, 2, 0, 0, 0, 0, 0],
} satisfies Record<string, number[]>;
