# Ecovive website

Free family recipes, with a pack of dry ingredients scaled to the number of people eating.

This is a preview. Recipes and prices are samples, and there is no checkout.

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

This repository is public. Keep supplier costs, customer details and keys out of it.
