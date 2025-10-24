import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Loader2, RefreshCw, Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { IngredientSubstitution, SubstitutionRequest } from "@/types/schema";
import { useToast } from "@/hooks/use-toast";

interface IngredientSubstitutionsProps {
  ingredient: string;
  dietary?: string;
  cuisine?: string;
  onSelect?: (original: string, substitute: string) => void;
}

export function IngredientSubstitutions({ ingredient, dietary, cuisine, onSelect }: IngredientSubstitutionsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [substitution, setSubstitution] = useState<IngredientSubstitution | null>(null);
  const { toast } = useToast();

  const substitutionMutation = useMutation({
    mutationFn: async (request: SubstitutionRequest) => {
      const res = await apiRequest("POST", "/api/ingredient-substitution", request);
      return await res.json() as IngredientSubstitution;
    },
    onSuccess: (data) => {
      setSubstitution(data);
      setIsExpanded(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to get substitutions",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGetSubstitutions = () => {
    if (!substitution) {
      substitutionMutation.mutate({
        ingredient,
        dietary: dietary as any,
        cuisine,
      });
    } else {
      setIsExpanded(!isExpanded);
    }
  };

  const handleRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    substitutionMutation.mutate({
      ingredient,
      dietary: dietary as any,
      cuisine,
    });
  };

  const handleSelectSubstitute = (substituteName: string) => {
    if (onSelect) {
      onSelect(ingredient, substituteName);
      toast({
        title: "Ingredient substituted",
        description: `${ingredient} replaced with ${substituteName}`,
      });
      setIsExpanded(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleGetSubstitutions}
        disabled={substitutionMutation.isPending}
        className="w-full justify-between gap-2"
        data-testid={`button-substitution-${ingredient}`}
      >
        <span className="flex items-center gap-2">
          {substitutionMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {substitution ? "Substitution options" : "Find substitutes"}
        </span>
        {substitution && (
          <span className="flex items-center gap-1">
            {isExpanded && !substitutionMutation.isPending && (
              <RefreshCw
                className="h-3.5 w-3.5 hover-elevate"
                onClick={handleRefresh}
              />
            )}
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        )}
      </Button>

      {isExpanded && substitution && !substitutionMutation.isPending && (
        <Card className="p-4 space-y-3" data-testid={`card-substitutions-${ingredient}`}>
          <div className="space-y-2">
            {substitution.substitutes.map((sub, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted"
                data-testid={`text-substitute-${index}`}
              >
                <Badge variant="secondary" className="flex-shrink-0 mt-0.5">
                  {index + 1}
                </Badge>
                <div className="flex-1 space-y-1">
                  <div className="font-semibold text-sm">{sub.name}</div>
                  <div className="text-sm text-muted-foreground">{sub.reason}</div>
                </div>
                {onSelect && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleSelectSubstitute(sub.name)}
                    className="gap-2 flex-shrink-0"
                    data-testid={`button-use-substitute-${index}`}
                  >
                    <Check className="h-4 w-4" />
                    Use this
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
