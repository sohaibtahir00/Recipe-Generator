import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Clock, Users, ChefHat } from "lucide-react";
import type { Recipe } from "@/types/schema";

interface FavoritesListProps {
  favorites: Recipe[];
  onDelete: (id: string) => void;
  onView: (recipe: Recipe) => void;
}

export function FavoritesList({ favorites, onDelete, onView }: FavoritesListProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {favorites.map((recipe) => (
        <Card
          key={recipe.id}
          className="hover-elevate cursor-pointer transition-all"
          onClick={() => onView(recipe)}
          data-testid={`card-favorite-${recipe.id}`}
        >
          <CardHeader className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="font-heading text-xl line-clamp-2">
                {recipe.name}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(recipe.id);
                }}
                className="flex-shrink-0 -mt-1 -mr-2"
                data-testid={`button-delete-${recipe.id}`}
                aria-label="Delete recipe"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline" className="gap-1 text-xs">
                <Clock className="h-3 w-3" />
                {recipe.prepTime}
              </Badge>
              <Badge variant="outline" className="gap-1 text-xs">
                <Users className="h-3 w-3" />
                {recipe.servings}
              </Badge>
              <Badge variant="outline" className="gap-1 text-xs">
                <ChefHat className="h-3 w-3" />
                {recipe.difficulty}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {recipe.ingredients.slice(0, 3).join(", ")}
              {recipe.ingredients.length > 3 && "..."}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
