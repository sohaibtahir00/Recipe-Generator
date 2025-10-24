import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Heart, Printer, Share2, RefreshCw, Clock, Users, ChefHat, Lightbulb, ArrowRightLeft, Copy, Mail, MessageCircle } from "lucide-react";
import { SiWhatsapp, SiX, SiFacebook } from "react-icons/si";
import type { Recipe } from "@/types/schema";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { IngredientSubstitutions } from "./ingredient-substitutions";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface RecipeDisplayProps {
  recipe: Recipe;
  onSave: () => void;
  onRegenerate: () => void;
  isSaved: boolean;
  compact?: boolean;
  onSubstitute?: (original: string, substitute: string) => void;
}

export function RecipeDisplay({ recipe, onSave, onRegenerate, isSaved, compact = false, onSubstitute }: RecipeDisplayProps) {
  const { toast } = useToast();
  const [showSubstitutions, setShowSubstitutions] = useState(false);

  const handlePrint = () => {
    window.print();
    toast({
      title: "Print dialog opened",
      description: "Your recipe is ready to print",
    });
  };

  // Format recipe as text
  const getRecipeText = () => {
    return `${recipe.name}\n\nIngredients:\n${recipe.ingredients.join("\n")}\n\nInstructions:\n${recipe.instructions.map((step, i) => `${i + 1}. ${step}`).join("\n")}\n\nChef's Tip: ${recipe.chefTip}`;
  };

  // Format recipe as URL-safe text
  const getRecipeUrlText = () => {
    return encodeURIComponent(`${recipe.name}\n\n${recipe.ingredients.join(", ")}\n\nCook time: ${recipe.cookTime} | Servings: ${recipe.servings}`);
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(getRecipeText());
      toast({
        title: "Recipe copied!",
        description: "Recipe has been copied to your clipboard",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Check out this recipe: ${recipe.name}`);
    const body = encodeURIComponent(getRecipeText());
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    toast({
      title: "Email opened",
      description: "Your email client should open with the recipe",
    });
  };

  const handleSmsShare = () => {
    const text = getRecipeUrlText();
    window.open(`sms:?body=${text}`, '_blank');
    toast({
      title: "Message opened",
      description: "Your messaging app should open with the recipe",
    });
  };

  const handleWhatsAppShare = () => {
    const text = getRecipeUrlText();
    window.open(`https://wa.me/?text=${text}`, '_blank');
    toast({
      title: "WhatsApp opened",
      description: "Share your recipe on WhatsApp",
    });
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(`Just found this amazing recipe: ${recipe.name}!`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
    toast({
      title: "Twitter opened",
      description: "Share your recipe on Twitter",
    });
  };

  const handleFacebookShare = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    toast({
      title: "Facebook opened",
      description: "Share your recipe on Facebook",
    });
  };

  return (
    <Card className="w-full h-full flex flex-col" data-testid="card-recipe">
      <CardHeader className={`space-y-4 ${compact ? "pb-4" : "pb-6"}`}>
        <div className="space-y-2">
          <h2 className={`font-heading ${compact ? "text-xl md:text-2xl" : "text-3xl md:text-4xl"} font-bold leading-tight`} data-testid="text-recipe-name">
            {recipe.name}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Prep: {recipe.prepTime}
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Cook: {recipe.cookTime}
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {recipe.servings} servings
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <ChefHat className="h-3.5 w-3.5" />
              {recipe.difficulty}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={onSave}
            variant={isSaved ? "default" : "outline"}
            className="gap-2"
            size={compact ? "sm" : "default"}
            data-testid="button-save-recipe"
          >
            <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
            {isSaved ? "Saved" : compact ? "Save" : "Save to Favorites"}
          </Button>
          {!compact && (
            <>
              <Button
                onClick={handlePrint}
                variant="outline"
                className="gap-2"
                data-testid="button-print-recipe"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="gap-2"
                    data-testid="button-share-recipe"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56 p-2">
                  <DropdownMenuItem 
                    onClick={handleCopyToClipboard} 
                    data-testid="button-share-copy"
                    className="gap-3 px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
                      <Copy className="h-4 w-4 text-primary" />
                    </div>
                    <span className="font-medium">Copy to Clipboard</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-2" />
                  <DropdownMenuItem 
                    onClick={handleEmailShare} 
                    data-testid="button-share-email"
                    className="gap-3 px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10">
                      <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-medium">Email</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleSmsShare} 
                    data-testid="button-share-sms"
                    className="gap-3 px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10">
                      <MessageCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="font-medium">Message</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleWhatsAppShare} 
                    data-testid="button-share-whatsapp"
                    className="gap-3 px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10">
                      <SiWhatsapp className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="font-medium">WhatsApp</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-2" />
                  <DropdownMenuItem 
                    onClick={handleTwitterShare} 
                    data-testid="button-share-twitter"
                    className="gap-3 px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-slate-500/10">
                      <SiX className="h-4 w-4 text-slate-900 dark:text-slate-100" />
                    </div>
                    <span className="font-medium">Twitter</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleFacebookShare} 
                    data-testid="button-share-facebook"
                    className="gap-3 px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10">
                      <SiFacebook className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-medium">Facebook</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                onClick={onRegenerate}
                variant="outline"
                className="gap-2"
                data-testid="button-regenerate-recipe"
              >
                <RefreshCw className="h-4 w-4" />
                Regenerate
              </Button>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className={`flex-1 ${compact ? "space-y-4" : "space-y-8"}`}>
        {/* Ingredients */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className={`font-heading ${compact ? "text-lg" : "text-xl"} font-semibold`}>Ingredients</h3>
            {onSubstitute && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSubstitutions(!showSubstitutions)}
                className="gap-2 text-sm"
                data-testid="button-toggle-substitutions"
              >
                <ArrowRightLeft className="h-4 w-4" />
                {showSubstitutions ? "Hide" : "Show"} Substitutions
              </Button>
            )}
          </div>
          <div className="space-y-2">
            {(compact ? recipe.ingredients.slice(0, 5) : recipe.ingredients).map((ingredient, index) => (
              <div key={index} className="space-y-2">
                <div
                  className={`flex items-start gap-2 ${compact ? "text-sm" : "text-base"}`}
                  data-testid={`text-ingredient-${index}`}
                >
                  <span className="text-primary mt-1">•</span>
                  <span className="flex-1">{ingredient}</span>
                </div>
                {showSubstitutions && onSubstitute && (
                  <div className="ml-6">
                    <IngredientSubstitutions
                      ingredient={ingredient}
                      dietary={recipe.dietary}
                      cuisine={recipe.cuisine}
                      onSelect={onSubstitute}
                    />
                  </div>
                )}
              </div>
            ))}
            {compact && recipe.ingredients.length > 5 && (
              <div className="text-sm text-muted-foreground">
                +{recipe.ingredients.length - 5} more...
              </div>
            )}
          </div>
        </div>

        {!compact && <Separator />}

        {/* Instructions */}
        {!compact && (
          <>
            <div className="space-y-3">
              <h3 className="font-heading text-xl font-semibold">Instructions</h3>
              <ol className="space-y-4">
                {recipe.instructions.map((instruction, index) => (
                  <li
                    key={index}
                    className="flex gap-4"
                    data-testid={`text-instruction-${index}`}
                  >
                    <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold text-sm">
                      {index + 1}
                    </span>
                    <p className="flex-1 text-lg leading-relaxed pt-1">{instruction}</p>
                  </li>
                ))}
              </ol>
            </div>

            <Separator />
          </>
        )}

        {/* Nutrition */}
        <div className="space-y-3">
          <h3 className={`font-heading ${compact ? "text-lg" : "text-xl"} font-semibold`}>Nutrition Information</h3>
          <div className={`grid ${compact ? "grid-cols-2 gap-3" : "grid-cols-2 md:grid-cols-4 gap-4"}`}>
            <div className={`text-center ${compact ? "p-3" : "p-4"} rounded-lg bg-muted`}>
              <div className={`${compact ? "text-xl" : "text-2xl"} font-bold text-primary`} data-testid="text-calories">
                {recipe.nutrition.calories}
              </div>
              <div className="text-sm text-muted-foreground">Calories</div>
            </div>
            <div className={`text-center ${compact ? "p-3" : "p-4"} rounded-lg bg-muted`}>
              <div className={`${compact ? "text-xl" : "text-2xl"} font-bold text-primary`} data-testid="text-protein">
                {recipe.nutrition.protein}
              </div>
              <div className="text-sm text-muted-foreground">Protein</div>
            </div>
            {!compact && (
              <>
                <div className="text-center p-4 rounded-lg bg-muted">
                  <div className="text-2xl font-bold text-primary" data-testid="text-carbs">
                    {recipe.nutrition.carbs}
                  </div>
                  <div className="text-sm text-muted-foreground">Carbs</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted">
                  <div className="text-2xl font-bold text-primary" data-testid="text-fat">
                    {recipe.nutrition.fat}
                  </div>
                  <div className="text-sm text-muted-foreground">Fat</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Chef's Tip */}
        {!compact && recipe.chefTip && (
          <>
            <Separator />
            <div className="bg-accent/30 rounded-lg p-6 border border-accent-border">
              <div className="flex gap-3">
                <Lightbulb className="h-6 w-6 text-primary flex-shrink-0" />
                <div className="space-y-1">
                  <h4 className="font-semibold">Chef's Tip</h4>
                  <p className="text-sm leading-relaxed" data-testid="text-chef-tip">
                    {recipe.chefTip}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
