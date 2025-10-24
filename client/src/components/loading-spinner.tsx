import { ChefHat, Timer } from "lucide-react";
import { useState, useEffect } from "react";

interface LoadingSpinnerProps {
  message?: string;
  recipeCount?: number;
}

const COOKING_MESSAGES = [
  "Generating your recipe...",
  "Be patient, we're cooking something special...",
  "Mixing ingredients with AI magic...",
  "Adding a pinch of creativity...",
  "Consulting with our digital chef...",
  "Perfecting the flavors just for you...",
  "Almost ready, hang tight...",
];

// Estimated times based on recipe count (in seconds)
const ESTIMATED_TIMES: Record<number, number> = {
  1: 35,
  2: 50,
  3: 67,
};

export function LoadingSpinner({
  message,
  recipeCount = 1,
}: LoadingSpinnerProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(
    ESTIMATED_TIMES[recipeCount] || 35
  );
  const displayMessage = message || COOKING_MESSAGES[messageIndex];

  useEffect(() => {
    if (message) return; // Don't rotate if custom message provided

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % COOKING_MESSAGES.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(interval);
  }, [message]);

  // Countdown timer
  useEffect(() => {
    const initialTime = ESTIMATED_TIMES[recipeCount] || 40;
    setTimeRemaining(initialTime);

    const countdown = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) return 1; // Don't go below 1
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [recipeCount]);

  const formatTime = (seconds: number) => {
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}m ${secs}s`;
    }
    return `${seconds}s`;
  };

  return (
    <div
      className="flex flex-col items-center justify-center py-12 space-y-6"
      data-testid="loading-spinner"
    >
      <div className="relative">
        <ChefHat className="h-16 w-16 text-primary animate-pulse" />
      </div>

      <div className="text-center space-y-3">
        <p className="text-lg font-medium text-muted-foreground animate-pulse px-4">
          {displayMessage}
        </p>

        <div className="flex items-center justify-center gap-2 text-primary">
          <Timer className="h-5 w-5" />
          <p
            className="text-2xl font-bold font-heading"
            data-testid="text-countdown"
          >
            {formatTime(timeRemaining)}
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          {recipeCount > 1
            ? `Cooking up ${recipeCount} delicious recipes for you...`
            : "Your recipe is almost ready..."}
        </p>
      </div>
    </div>
  );
}
