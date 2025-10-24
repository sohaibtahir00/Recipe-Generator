import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { IngredientInput } from "@/components/ingredient-input";
import { PreferencesSection } from "@/components/preferences-section";
import { RecipeDisplay } from "@/components/recipe-display";
import { RecipeComparison } from "@/components/recipe-comparison";
import { LoadingSpinner } from "@/components/loading-spinner";
import { EmptyState } from "@/components/empty-state";
import { ChefHat, Sparkles, UtensilsCrossed, ArrowUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Recipe, RecipeGenerationRequest, MultipleRecipesResponse } from "@/types/schema";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Home() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [dietary, setDietary] = useState("None");
  const [cuisine, setCuisine] = useState("Any");
  const [difficulty, setDifficulty] = useState("Easy");
  const [cookingTime, setCookingTime] = useState(30);
  const [calorieRange, setCalorieRange] = useState(1200);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);
  const [recipeCount, setRecipeCount] = useState<number>(1);
  const [sortBy, setSortBy] = useState<'none' | 'calories' | 'time'>('none');
  const { toast} = useToast();

  // Helper function to parse cooking time string to minutes
  const parseTime = (timeStr: string): number => {
    let total = 0;
    
    // Handle "X hour(s)" format
    const hourMatch = timeStr.match(/(\d+)\s*hour/i);
    if (hourMatch) {
      total += parseInt(hourMatch[1]) * 60;
    }
    
    // Handle "X minute(s)" format
    const minuteMatch = timeStr.match(/(\d+)\s*min/i);
    if (minuteMatch) {
      total += parseInt(minuteMatch[1]);
    }
    
    // If no matches found, try to parse as a simple number
    if (total === 0) {
      const num = parseInt(timeStr);
      if (!isNaN(num)) {
        total = num;
      }
    }
    
    return total;
  };

  // Sort recipes based on selected criteria
  const sortedRecipes = useMemo(() => {
    if (sortBy === 'none') return generatedRecipes;
    
    const recipes = [...generatedRecipes];
    
    if (sortBy === 'calories') {
      return recipes.sort((a, b) => a.nutrition.calories - b.nutrition.calories);
    } else if (sortBy === 'time') {
      const getTotalTime = (recipe: Recipe) => {
        return parseTime(recipe.prepTime) + parseTime(recipe.cookTime);
      };
      return recipes.sort((a, b) => getTotalTime(a) - getTotalTime(b));
    }
    
    return recipes;
  }, [generatedRecipes, sortBy]);

  const generateMutation = useMutation({
    mutationFn: async (request: RecipeGenerationRequest) => {
      const res = await apiRequest("POST", "/api/generate-recipe", request);
      const data = await res.json();
      return data as Recipe | MultipleRecipesResponse;
    },
    onSuccess: (data) => {
      if ('recipes' in data) {
        setGeneratedRecipes(data.recipes);
        setGeneratedRecipe(null);
        toast({
          title: "Recipes generated!",
          description: `${data.recipes.length} delicious recipes are ready for you`,
        });
      } else {
        setGeneratedRecipe(data);
        setGeneratedRecipes([]);
        toast({
          title: "Recipe generated!",
          description: "Your delicious recipe is ready",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to generate recipe",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (ingredients.length === 0) {
      toast({
        title: "No ingredients",
        description: "Please add at least one ingredient",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({
      ingredients,
      dietary: dietary as any,
      cuisine: cuisine as any,
      difficulty: difficulty as any,
      cookingTime,
      calorieRange,
      count: recipeCount,
    });
  };

  const handleRegenerate = () => {
    handleGenerate();
  };

  const getSavedRecipes = (): Recipe[] => {
    try {
      const saved = localStorage.getItem("favorite-recipes");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const handleSave = () => {
    if (!generatedRecipe) return;

    try {
      const saved = getSavedRecipes();
      const exists = saved.some((r) => r.id === generatedRecipe.id);

      if (exists) {
        const filtered = saved.filter((r) => r.id !== generatedRecipe.id);
        localStorage.setItem("favorite-recipes", JSON.stringify(filtered));
        toast({
          title: "Removed from favorites",
          description: "Recipe has been removed",
        });
      } else {
        saved.push(generatedRecipe);
        localStorage.setItem("favorite-recipes", JSON.stringify(saved));
        toast({
          title: "Saved to favorites!",
          description: "Recipe has been added to your favorites",
        });
      }

      setGeneratedRecipe({ ...generatedRecipe });
    } catch (error) {
      toast({
        title: "Failed to save",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleSaveRecipe = (recipe: Recipe) => {
    try {
      const saved = getSavedRecipes();
      const exists = saved.some((r) => r.id === recipe.id);

      if (exists) {
        const filtered = saved.filter((r) => r.id !== recipe.id);
        localStorage.setItem("favorite-recipes", JSON.stringify(filtered));
        toast({
          title: "Removed from favorites",
          description: "Recipe has been removed",
        });
      } else {
        saved.push(recipe);
        localStorage.setItem("favorite-recipes", JSON.stringify(saved));
        toast({
          title: "Saved to favorites!",
          description: "Recipe has been added to your favorites",
        });
      }

      setGeneratedRecipes([...generatedRecipes]);
    } catch (error) {
      toast({
        title: "Failed to save",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleSubstitute = (original: string, substitute: string) => {
    if (generatedRecipe) {
      const updatedIngredients = generatedRecipe.ingredients.map(ing => 
        ing.toLowerCase().trim() === original.toLowerCase().trim() ? substitute : ing
      );
      setGeneratedRecipe({
        ...generatedRecipe,
        ingredients: updatedIngredients,
      });
    }
  };

  const handleSubstituteInMultiple = (recipeId: string, original: string, substitute: string) => {
    setGeneratedRecipes(prev => prev.map(recipe => {
      if (recipe.id === recipeId) {
        const updatedIngredients = recipe.ingredients.map(ing => 
          ing.toLowerCase().trim() === original.toLowerCase().trim() ? substitute : ing
        );
        return { ...recipe, ingredients: updatedIngredients };
      }
      return recipe;
    }));
  };

  const isSaved = generatedRecipe
    ? getSavedRecipes().some((r) => r.id === generatedRecipe.id)
    : false;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 md:py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
        <div className="container relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 mb-4">
            <ChefHat className="h-12 w-12 text-primary" />
          </div>
          <h1 className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            Turn Your Ingredients Into{" "}
            <span className="text-primary">Amazing Recipes</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Just tell us what you have in your kitchen, and our AI will create personalized recipes
            with step-by-step instructions and nutrition information.
          </p>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              AI-Powered
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <UtensilsCrossed className="h-4 w-4 text-primary" />
              Personalized
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ChefHat className="h-4 w-4 text-primary" />
              Chef-Quality
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-4">
        <div className="container max-w-4xl mx-auto space-y-6">
          <IngredientInput ingredients={ingredients} onIngredientsChange={setIngredients} />

          <PreferencesSection
            dietary={dietary}
            cuisine={cuisine}
            difficulty={difficulty}
            cookingTime={cookingTime}
            calorieRange={calorieRange}
            onDietaryChange={setDietary}
            onCuisineChange={setCuisine}
            onDifficultyChange={setDifficulty}
            onCookingTimeChange={setCookingTime}
            onCalorieRangeChange={setCalorieRange}
          />

          <div className="space-y-4">
            <div className="bg-card rounded-lg border p-6 space-y-4">
              <Label className="text-base font-semibold">How many recipes would you like?</Label>
              <RadioGroup value={recipeCount.toString()} onValueChange={(v) => setRecipeCount(parseInt(v))} data-testid="radio-recipe-count">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1" id="count-1" data-testid="radio-count-1" />
                  <Label htmlFor="count-1" className="cursor-pointer">
                    Single recipe - Get one detailed recipe
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3" id="count-3" data-testid="radio-count-3" />
                  <Label htmlFor="count-3" className="cursor-pointer">
                    Multiple recipes - Compare 3 different options
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-center pt-2">
              <Button
                size="lg"
                onClick={handleGenerate}
                disabled={ingredients.length === 0 || generateMutation.isPending}
                className="w-full md:w-auto px-12 gap-2 text-lg h-12"
                data-testid="button-generate-recipe"
              >
                <Sparkles className="h-5 w-5" />
                {generateMutation.isPending ? "Generating..." : recipeCount > 1 ? `Generate ${recipeCount} Recipes` : "Generate Recipe"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Recipe Display Section */}
      <section className="py-8 px-4">
        <div className={`container ${generatedRecipes.length > 0 ? "max-w-7xl" : "max-w-5xl"} mx-auto`}>
          {generateMutation.isPending ? (
            <LoadingSpinner recipeCount={recipeCount} />
          ) : generatedRecipes.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="font-heading text-2xl md:text-3xl font-bold">
                    Your Generated Recipes
                  </h2>
                  <p className="text-muted-foreground">
                    {generatedRecipes.length} recipes found
                  </p>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2" data-testid="button-sort">
                      <ArrowUpDown className="h-4 w-4" />
                      {sortBy === 'calories' ? 'Sort by Calories' : sortBy === 'time' ? 'Sort by Time' : 'Sort'}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setSortBy('none')} data-testid="sort-none">
                      No sorting
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('calories')} data-testid="sort-calories">
                      Sort by Calories (Low to High)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('time')} data-testid="sort-time">
                      Sort by Cooking Time (Low to High)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              
              <RecipeComparison
                recipes={sortedRecipes}
                onSaveRecipe={handleSaveRecipe}
                onRegenerate={handleRegenerate}
                getSavedRecipes={getSavedRecipes}
                onSubstitute={handleSubstituteInMultiple}
              />
            </div>
          ) : generatedRecipe ? (
            <RecipeDisplay
              recipe={generatedRecipe}
              onSave={handleSave}
              onRegenerate={handleRegenerate}
              isSaved={isSaved}
              onSubstitute={handleSubstitute}
            />
          ) : (
            <EmptyState
              icon={ChefHat}
              title="No recipe yet"
              description="Add your ingredients and preferences above, then click Generate Recipe to get started!"
            />
          )}
        </div>
      </section>
    </div>
  );
}
