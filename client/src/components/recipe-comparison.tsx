import type { Recipe } from "@/types/schema";
import { RecipeDisplay } from "./recipe-display";

interface RecipeComparisonProps {
  recipes: Recipe[];
  onSaveRecipe: (recipe: Recipe) => void;
  onRegenerate: () => void;
  getSavedRecipes: () => Recipe[];
  onSubstitute?: (recipeId: string, original: string, substitute: string) => void;
}

export function RecipeComparison({
  recipes,
  onSaveRecipe,
  onRegenerate,
  getSavedRecipes,
  onSubstitute,
}: RecipeComparisonProps) {
  const savedRecipes = getSavedRecipes();

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="font-heading text-2xl md:text-3xl font-bold">
          Choose Your Favorite Recipe
        </h2>
        <p className="text-muted-foreground">
          We generated {recipes.length} unique recipes for you. Compare and pick the one you like best!
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => {
          const isSaved = savedRecipes.some((r) => r.id === recipe.id);
          return (
            <div key={recipe.id} className="h-full">
              <RecipeDisplay
                recipe={recipe}
                onSave={() => onSaveRecipe(recipe)}
                onRegenerate={onRegenerate}
                isSaved={isSaved}
                compact={true}
                onSubstitute={onSubstitute ? (original, substitute) => onSubstitute(recipe.id, original, substitute) : undefined}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
