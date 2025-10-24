import { useState } from "react";
import { ShoppingList, ShoppingListItem } from "@/types/schema";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, Download, Copy, Trash2, Share2, Mail, MessageCircle } from "lucide-react";
import { SiWhatsapp, SiX, SiFacebook } from "react-icons/si";
import { EmptyState } from "@/components/empty-state";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

type IngredientCategory = "Proteins" | "Vegetables" | "Fruits" | "Dairy & Eggs" | "Grains & Pasta" | "Spices & Seasonings" | "Oils & Condiments" | "Other";

// Categorization keywords for smart grouping
const CATEGORY_KEYWORDS: Record<IngredientCategory, string[]> = {
  "Proteins": ["chicken", "beef", "pork", "fish", "shrimp", "salmon", "tuna", "turkey", "lamb", "tofu", "tempeh", "meat", "steak", "bacon", "sausage", "ham"],
  "Vegetables": ["tomato", "onion", "garlic", "potato", "carrot", "broccoli", "spinach", "lettuce", "bell pepper", "sweet pepper", "cucumber", "zucchini", "eggplant", "cabbage", "celery", "mushroom", "peas", "beans", "corn", "kale", "cauliflower", "asparagus"],
  "Fruits": ["apple", "banana", "orange", "lemon", "lime", "berry", "strawberry", "blueberry", "mango", "pineapple", "peach", "pear", "grape", "watermelon", "avocado"],
  "Dairy & Eggs": ["milk", "cheese", "butter", "cream", "yogurt", "egg", "sour cream", "cottage cheese", "cheddar", "mozzarella", "parmesan", "feta"],
  "Grains & Pasta": ["rice", "pasta", "noodles", "bread", "flour", "quinoa", "oats", "couscous", "barley", "wheat", "tortilla"],
  "Spices & Seasonings": ["salt", "black pepper", "white pepper", "red pepper", "pepper flakes", "peppercorn", "cumin", "paprika", "oregano", "basil", "thyme", "cilantro", "parsley", "cinnamon", "turmeric", "curry", "chili", "cayenne", "nutmeg", "rosemary", "sage", "bay leaf", "cardamom", "coriander", "ginger"],
  "Oils & Condiments": ["oil", "olive oil", "soy sauce", "vinegar", "honey", "sugar", "ketchup", "mustard", "mayo", "mayonnaise", "salsa", "hot sauce", "worcestershire"],
  "Other": []
};

function categorizeIngredient(ingredient: string): IngredientCategory {
  const lowerIngredient = ingredient.toLowerCase();
  
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (category === "Other") continue;
    if (keywords.some(keyword => lowerIngredient.includes(keyword))) {
      return category as IngredientCategory;
    }
  }
  
  return "Other";
}

function groupItemsByCategory(items: ShoppingListItem[]): Map<IngredientCategory, ShoppingListItem[]> {
  const grouped = new Map<IngredientCategory, ShoppingListItem[]>();
  
  // Initialize all categories
  const categories: IngredientCategory[] = ["Proteins", "Vegetables", "Fruits", "Dairy & Eggs", "Grains & Pasta", "Spices & Seasonings", "Oils & Condiments", "Other"];
  categories.forEach(cat => grouped.set(cat, []));
  
  // Group items by category
  items.forEach(item => {
    const category = categorizeIngredient(item.ingredient);
    grouped.get(category)!.push(item);
  });
  
  return grouped;
}

export default function ShoppingListPage() {
  const { toast } = useToast();
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>(() => {
    const saved = localStorage.getItem("shopping-lists");
    return saved ? JSON.parse(saved) : [];
  });

  const handleToggleItem = (listId: string, itemIndex: number) => {
    setShoppingLists(prev => {
      const updated = prev.map(list => {
        if (list.id === listId) {
          const newItems = [...list.items];
          newItems[itemIndex] = {
            ...newItems[itemIndex],
            checked: !newItems[itemIndex].checked,
          };
          return { ...list, items: newItems };
        }
        return list;
      });
      localStorage.setItem("shopping-lists", JSON.stringify(updated));
      return updated;
    });
  };

  const handleDeleteList = (listId: string) => {
    setShoppingLists(prev => {
      const updated = prev.filter(list => list.id !== listId);
      localStorage.setItem("shopping-lists", JSON.stringify(updated));
      return updated;
    });
    toast({
      title: "Shopping list deleted",
      description: "The shopping list has been removed",
    });
  };

  const handleCopyToClipboard = (list: ShoppingList) => {
    const text = formatShoppingListAsText(list);
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Shopping list copied successfully",
    });
  };

  const handleDownloadAsText = (list: ShoppingList) => {
    const text = formatShoppingListAsText(list);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${list.name}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Downloaded",
      description: "Shopping list downloaded as text file",
    });
  };

  const getShoppingListUrlText = (list: ShoppingList) => {
    return encodeURIComponent(`${list.name}\n\n${list.items.map(item => `- ${item.ingredient}`).join("\n")}`);
  };

  const handleEmailShare = (list: ShoppingList) => {
    const subject = encodeURIComponent(`Shopping List: ${list.name}`);
    const body = encodeURIComponent(formatShoppingListAsText(list));
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    toast({
      title: "Email opened",
      description: "Your email client should open with the shopping list",
    });
  };

  const handleSmsShare = (list: ShoppingList) => {
    const text = getShoppingListUrlText(list);
    window.open(`sms:?body=${text}`, '_blank');
    toast({
      title: "Message opened",
      description: "Your messaging app should open with the shopping list",
    });
  };

  const handleWhatsAppShare = (list: ShoppingList) => {
    const text = getShoppingListUrlText(list);
    window.open(`https://wa.me/?text=${text}`, '_blank');
    toast({
      title: "WhatsApp opened",
      description: "Share your shopping list on WhatsApp",
    });
  };

  const handleTwitterShare = (list: ShoppingList) => {
    const text = encodeURIComponent(`Check out my shopping list: ${list.name}!`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
    toast({
      title: "Twitter opened",
      description: "Share your shopping list on Twitter",
    });
  };

  const handleFacebookShare = (list: ShoppingList) => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    toast({
      title: "Facebook opened",
      description: "Share your shopping list on Facebook",
    });
  };

  const formatShoppingListAsText = (list: ShoppingList): string => {
    const header = `${list.name}\n${"=".repeat(list.name.length)}\n\n`;
    const recipeSection = `Recipes:\n${list.recipes.map(r => `- ${r.name}`).join("\n")}\n\n`;
    const itemsSection = `Shopping List:\n${list.items.map(item => {
      const checkbox = item.checked ? "[x]" : "[ ]";
      const recipes = item.fromRecipes.length > 1 
        ? ` (for ${item.fromRecipes.join(", ")})`
        : ` (for ${item.fromRecipes[0]})`;
      return `${checkbox} ${item.ingredient}${recipes}`;
    }).join("\n")}`;
    
    return header + recipeSection + itemsSection;
  };

  const getProgress = (list: ShoppingList) => {
    const total = list.items.length;
    const checked = list.items.filter(item => item.checked).length;
    return { checked, total, percentage: total > 0 ? (checked / total) * 100 : 0 };
  };

  if (shoppingLists.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Shopping Lists</h1>
            <p className="text-muted-foreground">
              Combine ingredients from multiple recipes into organized shopping lists
            </p>
          </div>
        </div>
        
        <EmptyState
          icon={ShoppingCart}
          title="No Shopping Lists Yet"
          description="Create a shopping list from your favorite recipes to organize your grocery shopping"
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-4xl font-bold mb-2">Shopping Lists</h1>
          <p className="text-muted-foreground">
            {shoppingLists.length} {shoppingLists.length === 1 ? "list" : "lists"}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {shoppingLists.map(list => {
          const progress = getProgress(list);
          return (
            <Card key={list.id} data-testid={`card-shopping-list-${list.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                      {list.name}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {list.recipes.length} {list.recipes.length === 1 ? "recipe" : "recipes"} • {list.items.length} items • {progress.checked}/{progress.total} checked
                    </CardDescription>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {list.recipes.map((recipe, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-1 rounded-md bg-muted"
                          data-testid={`text-recipe-name-${idx}`}
                        >
                          {recipe.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`button-share-${list.id}`}
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 p-2">
                        <DropdownMenuItem 
                          onClick={() => handleCopyToClipboard(list)} 
                          data-testid={`button-share-copy-${list.id}`}
                          className="gap-3 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
                            <Copy className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium">Copy to Clipboard</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDownloadAsText(list)} 
                          data-testid={`button-share-download-${list.id}`}
                          className="gap-3 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-purple-500/10">
                            <Download className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                          </div>
                          <span className="font-medium">Download as Text</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-2" />
                        <DropdownMenuItem 
                          onClick={() => handleEmailShare(list)} 
                          data-testid={`button-share-email-${list.id}`}
                          className="gap-3 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10">
                            <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <span className="font-medium">Email</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleSmsShare(list)} 
                          data-testid={`button-share-sms-${list.id}`}
                          className="gap-3 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10">
                            <MessageCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                          </div>
                          <span className="font-medium">Message</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleWhatsAppShare(list)} 
                          data-testid={`button-share-whatsapp-${list.id}`}
                          className="gap-3 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-500/10">
                            <SiWhatsapp className="h-4 w-4 text-green-600 dark:text-green-400" />
                          </div>
                          <span className="font-medium">WhatsApp</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-2" />
                        <DropdownMenuItem 
                          onClick={() => handleTwitterShare(list)} 
                          data-testid={`button-share-twitter-${list.id}`}
                          className="gap-3 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-slate-500/10">
                            <SiX className="h-4 w-4 text-slate-900 dark:text-slate-100" />
                          </div>
                          <span className="font-medium">Twitter</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleFacebookShare(list)} 
                          data-testid={`button-share-facebook-${list.id}`}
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
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteList(list.id)}
                      data-testid={`button-delete-${list.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from(groupItemsByCategory(list.items)).map(([category, categoryItems]) => {
                    if (categoryItems.length === 0) return null;

                    return (
                      <div key={category} className="space-y-3">
                        <h3 className="font-semibold text-sm text-primary flex items-center gap-2 pb-2 border-b">
                          {category}
                          <span className="text-xs text-muted-foreground font-normal">
                            ({categoryItems.length})
                          </span>
                        </h3>
                        <div className="space-y-2">
                          {categoryItems.map((item) => {
                            const idx = list.items.indexOf(item);
                            return (
                              <div
                                key={idx}
                                className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                                data-testid={`item-${list.id}-${idx}`}
                              >
                                <Checkbox
                                  checked={item.checked}
                                  onCheckedChange={() => handleToggleItem(list.id, idx)}
                                  data-testid={`checkbox-item-${list.id}-${idx}`}
                                  className="mt-1"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm break-words ${item.checked ? "line-through text-muted-foreground" : ""}`}>
                                    {item.ingredient}
                                  </p>
                                  {item.fromRecipes.length > 0 && (
                                    <p className="text-xs text-muted-foreground mt-1 truncate" title={`For: ${item.fromRecipes.join(", ")}`}>
                                      For: {item.fromRecipes.join(", ")}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
