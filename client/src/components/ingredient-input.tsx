import { useState, KeyboardEvent, useRef, useEffect } from "react";
import { X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Common ingredients for autocomplete
const COMMON_INGREDIENTS = [
  "Chicken", "Beef", "Pork", "Fish", "Shrimp", "Salmon", "Tuna",
  "Rice", "Pasta", "Noodles", "Bread", "Flour", "Quinoa",
  "Tomato", "Onion", "Garlic", "Ginger", "Potato", "Carrot", "Broccoli", "Spinach", "Lettuce", "Bell pepper",
  "Olive oil", "Butter", "Milk", "Cheese", "Eggs", "Yogurt", "Cream",
  "Salt", "Pepper", "Soy sauce", "Honey", "Sugar", "Vinegar", "Lemon",
  "Basil", "Oregano", "Thyme", "Cilantro", "Parsley", "Cumin", "Paprika",
  "Mushroom", "Zucchini", "Eggplant", "Cucumber", "Corn", "Peas", "Beans"
];

interface IngredientInputProps {
  ingredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
}

export function IngredientInput({ ingredients, onIngredientsChange }: IngredientInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Get the current word being typed (after the last comma)
  const getCurrentWord = (value: string): string => {
    const parts = value.split(',');
    return parts[parts.length - 1].trim();
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setSelectedIndex(-1);
    
    const currentWord = getCurrentWord(value);
    
    if (currentWord.length >= 2) {
      const filtered = COMMON_INGREDIENTS
        .filter(ing => 
          ing.toLowerCase().startsWith(currentWord.toLowerCase()) &&
          !ingredients.includes(ing)
        )
        .slice(0, 8); // Limit to 8 suggestions
      
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Add ingredient from autocomplete - append comma for next ingredient
  const selectIngredient = (ingredient: string) => {
    const parts = inputValue.split(',');
    parts[parts.length - 1] = ingredient;
    setInputValue(parts.join(', ') + ', ');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  // Parse and add all comma-separated ingredients
  const addAllIngredients = () => {
    const parsed = inputValue
      .split(',')
      .map(ing => ing.trim())
      .filter(ing => ing.length > 0);
    
    // Remove duplicates within the parsed list using Set
    const uniqueParsed = Array.from(new Set(parsed));
    
    // Filter out ingredients already in the list
    const newIngredients = uniqueParsed.filter(ing => !ingredients.includes(ing));
    
    if (newIngredients.length > 0) {
      onIngredientsChange([...ingredients, ...newIngredients]);
      setInputValue("");
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const removeIngredient = (ingredient: string) => {
    onIngredientsChange(ingredients.filter((i) => i !== ingredient));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        selectIngredient(suggestions[selectedIndex]);
      } else {
        addAllIngredients();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }
  };

  const clearAll = () => {
    onIngredientsChange([]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Your Ingredients</CardTitle>
        <CardDescription>
          Type ingredients separated by commas, or select from suggestions. Click Add when done.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., chicken, rice, tomatoes"
              data-testid="input-ingredient"
            />
            
            {showSuggestions && suggestions.length > 0 && (
              <div
                ref={suggestionsRef}
                className="absolute z-10 w-full mt-1 bg-card border rounded-md shadow-lg max-h-60 overflow-auto"
                data-testid="suggestions-dropdown"
              >
                {suggestions.map((suggestion, index) => (
                  <button
                    key={suggestion}
                    onClick={() => selectIngredient(suggestion)}
                    className={`w-full text-left px-4 py-2 hover-elevate ${
                      index === selectedIndex ? 'bg-accent' : ''
                    }`}
                    data-testid={`suggestion-${suggestion}`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <Button
            onClick={addAllIngredients}
            disabled={!inputValue.trim()}
            data-testid="button-add-ingredient"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>

        {ingredients.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {ingredients.length} ingredient{ingredients.length !== 1 ? "s" : ""} added
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                data-testid="button-clear-all"
              >
                Clear All
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {ingredients.map((ingredient) => (
                <Badge
                  key={ingredient}
                  variant="secondary"
                  className="pl-3 pr-2 py-1.5 gap-1"
                  data-testid={`badge-ingredient-${ingredient}`}
                >
                  <span>{ingredient}</span>
                  <button
                    onClick={() => removeIngredient(ingredient)}
                    className="ml-1 hover-elevate rounded-full p-0.5"
                    data-testid={`button-remove-${ingredient}`}
                    aria-label={`Remove ${ingredient}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
