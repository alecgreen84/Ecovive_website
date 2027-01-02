# Ecovive website

Free family recipes, with a pack of dry ingredients scaled to the number of people eating.

This is a preview. Recipes and prices are samples, and the lunchbox checkout stops before payment. It does not save or send anyone's details.

```
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
npm run build
```

- `lib/recipes.ts`: recipes, and how each ingredient grows from 1 to 10 people
- `lib/ingredients.ts`: units, sample prices, and whether an item is delivered, bought fresh or already at home
- `lib/scale.ts`: scaling, rounding, combining recipes into one pack, and prices
- `lib/foods.ts`: what can go in a lunchbox, with estimated weights per unit
- `lib/foodValues.ts`: nutrients per 100 g, with sources
- `lib/nutrition.ts`: daily needs by age, and how a box compares with one school lunch (a third of the day)
- `lib/lunchbox.ts`: how food fits in the box, the five week ideas, and the advice after a check
- `lib/prices.ts`: what customers pay for lunchbox food. Prices stay hidden while any food in a box has none
- `lib/delivery.ts`: delivery settings (hours of notice, delivery days, time slots), school terms, the delivery calendar and the fresh-food check
- `lib/checkout.ts`: the checkout form and its checks

Add the next year's school terms to `lib/delivery.ts` when they are published. Dates in a year without terms are only checked for weekends and public holidays.

This repository is public. Keep supplier costs, customer details and keys out of it.
