import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { FavoritesList } from "@/components/favorites-list";
import { RecipeDisplay } from "@/components/recipe-display";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Heart, ArrowLeft, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Recipe, ShoppingList, ShoppingListItem } from "@/types/schema";

export default function Favorites() {
  const [, setLocation] = useLocation();
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [shoppingDialogOpen, setShoppingDialogOpen] = useState(false);
  const [selectedRecipes, setSelectedRecipes] = useState<string[]>([]);
  const [listName, setListName] = useState("");
  const { toast } = useToast();

  const loadFavorites = () => {
    try {
      const saved = localStorage.getItem("favorite-recipes");
      setFavorites(saved ? JSON.parse(saved) : []);
    } catch {
      setFavorites([]);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleDelete = (id: string) => {
    try {
      const updated = favorites.filter((r) => r.id !== id);
      localStorage.setItem("favorite-recipes", JSON.stringify(updated));
      setFavorites(updated);
      if (selectedRecipe?.id === id) {
        setSelectedRecipe(null);
      }
      toast({
        title: "Recipe deleted",
        description: "Recipe has been removed from favorites",
      });
    } catch (error) {
      toast({
        title: "Failed to delete",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleSave = () => {
    if (!selectedRecipe) return;
    handleDelete(selectedRecipe.id);
  };

  const handleRegenerate = () => {
    setLocation("/");
    toast({
      title: "Redirecting",
      description: "Go to the home page to generate a new recipe",
    });
  };

  const handleToggleRecipe = (recipeId: string) => {
    setSelectedRecipes((prev) =>
      prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  const handleCreateShoppingList = () => {
    if (selectedRecipes.length === 0) {
      toast({
        title: "No recipes selected",
        description: "Please select at least one recipe",
        variant: "destructive",
      });
      return;
    }

    if (!listName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for your shopping list",
        variant: "destructive",
      });
      return;
    }

    const recipes = favorites.filter((r) => selectedRecipes.includes(r.id));

    // Map to store: original ingredient -> recipe names
    const ingredientMap = new Map<string, Set<string>>();

    recipes.forEach((recipe) => {
      recipe.ingredients.forEach((ingredient) => {
        const key = ingredient.trim();
        if (!ingredientMap.has(key)) {
          ingredientMap.set(key, new Set());
        }
        ingredientMap.get(key)!.add(recipe.name);
      });
    });

    const items: ShoppingListItem[] = Array.from(ingredientMap.entries()).map(
      ([ingredient, recipeNames]) => ({
        ingredient,
        checked: false,
        fromRecipes: Array.from(recipeNames),
      })
    );

    // Sort items alphabetically for better organization
    items.sort((a, b) => a.ingredient.localeCompare(b.ingredient));

    const newList: ShoppingList = {
      id: crypto.randomUUID(),
      name: listName.trim(),
      items,
      recipes,
      createdAt: new Date().toISOString(),
    };

    const existingLists = JSON.parse(
      localStorage.getItem("shopping-lists") || "[]"
    );
    localStorage.setItem(
      "shopping-lists",
      JSON.stringify([...existingLists, newList])
    );

    toast({
      title: "Shopping list created",
      description: `Created list with ${items.length} ingredients from ${recipes.length} recipes`,
    });

    setShoppingDialogOpen(false);
    setSelectedRecipes([]);
    setListName("");
    setLocation("/shopping-list");
  };

  if (selectedRecipe) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container max-w-5xl mx-auto space-y-6">
          <Button
            variant="ghost"
            onClick={() => setSelectedRecipe(null)}
            className="gap-2"
            data-testid="button-back-to-favorites"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Favorites
          </Button>
          <RecipeDisplay
            recipe={selectedRecipe}
            onSave={handleSave}
            onRegenerate={handleRegenerate}
            isSaved={true}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-heading text-3xl md:text-4xl font-bold">
              Your Favorite Recipes
            </h1>
            <p className="text-muted-foreground">
              {favorites.length === 0
                ? "You haven't saved any recipes yet"
                : `${favorites.length} saved recipe${
                    favorites.length !== 1 ? "s" : ""
                  }`}
            </p>
          </div>

          {favorites.length > 0 && (
            <Dialog
              open={shoppingDialogOpen}
              onOpenChange={setShoppingDialogOpen}
            >
              <DialogTrigger asChild>
                <Button
                  className="gap-2"
                  data-testid="button-create-shopping-list"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Create Shopping List
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                  <DialogTitle>Create Shopping List</DialogTitle>
                  <DialogDescription>
                    Select recipes to combine their ingredients into a shopping
                    list
                  </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto space-y-4 py-4 px-1">
                  <div className="space-y-2">
                    <Label htmlFor="list-name">Shopping List Name</Label>
                    <Input
                      id="list-name"
                      placeholder="e.g., Weekend Meals"
                      value={listName}
                      onChange={(e) => setListName(e.target.value)}
                      data-testid="input-list-name"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">
                      Select Recipes ({selectedRecipes.length} selected)
                    </Label>
                    <div className="space-y-2">
                      {favorites.map((recipe) => (
                        <div
                          key={recipe.id}
                          className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                          onClick={() => handleToggleRecipe(recipe.id)}
                          data-testid={`recipe-selector-${recipe.id}`}
                        >
                          <Checkbox
                            checked={selectedRecipes.includes(recipe.id)}
                            onCheckedChange={() =>
                              handleToggleRecipe(recipe.id)
                            }
                            data-testid={`checkbox-recipe-${recipe.id}`}
                            className="mt-0.5"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{recipe.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {recipe.ingredients.length} ingredients • {recipe.difficulty}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <DialogFooter className="flex-shrink-0 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setShoppingDialogOpen(false)}
                    data-testid="button-cancel-dialog"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateShoppingList}
                    disabled={selectedRecipes.length === 0 || !listName.trim()}
                    data-testid="button-confirm-create-list"
                  >
                    Create List
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {favorites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Recipes you save will appear here. Start generating recipes and save your favorites!"
          />
        ) : (
          <FavoritesList
            favorites={favorites}
            onDelete={handleDelete}
            onView={setSelectedRecipe}
          />
        )}
      </div>
    </div>
  );
}
