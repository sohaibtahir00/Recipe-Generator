import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface PreferencesSectionProps {
  dietary: string;
  cuisine: string;
  difficulty: string;
  cookingTime: number;
  calorieRange: number;
  onDietaryChange: (value: string) => void;
  onCuisineChange: (value: string) => void;
  onDifficultyChange: (value: string) => void;
  onCookingTimeChange: (value: number) => void;
  onCalorieRangeChange: (value: number) => void;
}

const cookingTimeLabels: { [key: number]: string } = {
  15: "15 min",
  30: "30 min",
  45: "45 min",
  60: "1 hour",
  90: "1+ hours",
};

const calorieLabels: { [key: number]: string } = {
  200: "200 cal",
  400: "400 cal",
  600: "600 cal",
  800: "800 cal",
  1000: "1000 cal",
  1200: "1200 cal",
  1400: "1400 cal",
  1600: "1600 cal",
  1800: "1800 cal",
  2000: "2000 cal",
};

export function PreferencesSection({
  dietary,
  cuisine,
  difficulty,
  cookingTime,
  calorieRange,
  onDietaryChange,
  onCuisineChange,
  onDifficultyChange,
  onCookingTimeChange,
  onCalorieRangeChange,
}: PreferencesSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Preferences</CardTitle>
        <CardDescription>Customize your recipe to match your needs and preferences</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="dietary">Dietary Preference</Label>
          <Select value={dietary} onValueChange={onDietaryChange}>
            <SelectTrigger id="dietary" data-testid="select-dietary">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="None">None</SelectItem>
              <SelectItem value="Vegetarian">Vegetarian</SelectItem>
              <SelectItem value="Vegan">Vegan</SelectItem>
              <SelectItem value="Gluten-Free">Gluten-Free</SelectItem>
              <SelectItem value="Keto">Keto</SelectItem>
              <SelectItem value="Paleo">Paleo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="cuisine">Cuisine Type</Label>
          <Select value={cuisine} onValueChange={onCuisineChange}>
            <SelectTrigger id="cuisine" data-testid="select-cuisine">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Any">Any</SelectItem>
              <SelectItem value="Italian">Italian</SelectItem>
              <SelectItem value="Mexican">Mexican</SelectItem>
              <SelectItem value="Chinese">Chinese</SelectItem>
              <SelectItem value="Japanese">Japanese</SelectItem>
              <SelectItem value="Korean">Korean</SelectItem>
              <SelectItem value="Thai">Thai</SelectItem>
              <SelectItem value="Indian">Indian</SelectItem>
              <SelectItem value="Pakistani">Pakistani</SelectItem>
              <SelectItem value="Mediterranean">Mediterranean</SelectItem>
              <SelectItem value="French">French</SelectItem>
              <SelectItem value="Spanish">Spanish</SelectItem>
              <SelectItem value="American">American</SelectItem>
              <SelectItem value="Middle Eastern">Middle Eastern</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty Level</Label>
          <Select value={difficulty} onValueChange={onDifficultyChange}>
            <SelectTrigger id="difficulty" data-testid="select-difficulty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Easy">Easy</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="cooking-time">Cooking Time</Label>
            <span className="text-sm font-medium text-muted-foreground" data-testid="text-cooking-time">
              {cookingTimeLabels[cookingTime]}
            </span>
          </div>
          <Slider
            id="cooking-time"
            min={15}
            max={90}
            step={15}
            value={[cookingTime]}
            onValueChange={(value) => onCookingTimeChange(value[0])}
            className="pt-2"
            data-testid="slider-cooking-time"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="calorie-range">Calorie Range</Label>
            <span className="text-sm font-medium text-muted-foreground" data-testid="text-calorie-range">
              {calorieLabels[calorieRange]}
            </span>
          </div>
          <Slider
            id="calorie-range"
            min={200}
            max={2000}
            step={200}
            value={[calorieRange]}
            onValueChange={(value) => onCalorieRangeChange(value[0])}
            className="pt-2"
            data-testid="slider-calorie-range"
          />
        </div>
      </CardContent>
    </Card>
  );
}
