import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeView } from "@/components/RecipeView";
import { findRecipe, recipes } from "@/lib/recipes";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => recipes.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = findRecipe((await params).slug);
  return recipe ? { title: recipe.name, description: recipe.summary } : {};
}

export default async function Page({ params }: Props) {
  const recipe = findRecipe((await params).slug);
  if (!recipe) notFound();
  return <RecipeView recipe={recipe} />;
}
