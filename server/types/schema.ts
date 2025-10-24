import { z } from "zod";

// Recipe data model
export const recipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  prepTime: z.string(),
  cookTime: z.string(),
  servings: z.number(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  ingredients: z.array(z.string()),
  instructions: z.array(z.string()),
  nutrition: z.object({
    calories: z.number(),
    protein: z.string(),
    carbs: z.string(),
    fat: z.string(),
  }),
  chefTip: z.string(),
  cuisine: z.string().optional(),
  dietary: z.string().optional(),
  createdAt: z.string().optional(),
});

export type Recipe = z.infer<typeof recipeSchema>;

// Recipe generation request
export const recipeGenerationRequestSchema = z.object({
  ingredients: z.array(z.string()).min(1, "At least one ingredient is required"),
  dietary: z.enum(["None", "Vegetarian", "Vegan", "Gluten-Free", "Keto", "Paleo"]).default("None"),
  cuisine: z.enum(["Any", "Italian", "Mexican", "Asian", "Mediterranean", "American", "Chinese", "Japanese", "Korean", "Thai", "Indian", "Pakistani", "French", "Spanish", "Middle Eastern"]).default("Any"),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Easy"),
  cookingTime: z.number().default(30),
  calorieRange: z.number().min(200).max(2000).default(1200),
  count: z.number().min(1).max(3).default(1),
});

export type RecipeGenerationRequest = z.infer<typeof recipeGenerationRequestSchema>;

export const multipleRecipesResponseSchema = z.object({
  recipes: z.array(recipeSchema),
});

export type MultipleRecipesResponse = z.infer<typeof multipleRecipesResponseSchema>;

// Simplified recipe for favorites display
export const favoritesRecipeSchema = recipeSchema.extend({
  savedAt: z.string(),
});

export type FavoritesRecipe = z.infer<typeof favoritesRecipeSchema>;

// Ingredient substitution
export const ingredientSubstitutionSchema = z.object({
  original: z.string(),
  substitutes: z.array(z.object({
    name: z.string(),
    reason: z.string(),
  })),
});

export type IngredientSubstitution = z.infer<typeof ingredientSubstitutionSchema>;

export const substitutionRequestSchema = z.object({
  ingredient: z.string().min(1),
  dietary: z.enum(["None", "Vegetarian", "Vegan", "Gluten-Free", "Keto", "Paleo"]).optional(),
  cuisine: z.string().optional(),
});

export type SubstitutionRequest = z.infer<typeof substitutionRequestSchema>;

// Shopping list
export const shoppingListItemSchema = z.object({
  ingredient: z.string(),
  checked: z.boolean().default(false),
  fromRecipes: z.array(z.string()), // Recipe names that need this ingredient
});

export type ShoppingListItem = z.infer<typeof shoppingListItemSchema>;

export const shoppingListSchema = z.object({
  id: z.string(),
  name: z.string(),
  items: z.array(shoppingListItemSchema),
  recipes: z.array(recipeSchema),
  createdAt: z.string(),
});

export type ShoppingList = z.infer<typeof shoppingListSchema>;
