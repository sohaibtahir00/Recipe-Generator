import type { Express } from "express";
import { createServer, type Server } from "http";
import { openai } from "./lib/openai";
import { recipeGenerationRequestSchema, recipeSchema, substitutionRequestSchema, ingredientSubstitutionSchema } from "./types/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Recipe generation endpoint
  app.post("/api/generate-recipe", async (req, res) => {
    try {
      // Validate request body
      const validationResult = recipeGenerationRequestSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request",
          details: validationResult.error.errors,
        });
      }

      const { ingredients, dietary, cuisine, difficulty, cookingTime, calorieRange, count } = validationResult.data;

      // Build the prompt for OpenAI
      const dietaryText = dietary !== "None" ? dietary : "";
      const cuisineText = cuisine !== "Any" ? cuisine : "";
      
      // Helper function to generate a single recipe
      const generateSingleRecipe = async (recipeNumber?: number) => {
        const uniquenessHint = recipeNumber ? ` (Make this recipe unique and different from other recipes by using different cooking methods and flavor profiles. This is recipe ${recipeNumber}.)` : "";
        const prompt = `You are a professional chef and recipe creator. Based on the following ingredients: ${ingredients.join(", ")}, create a delicious ${cuisineText ? cuisineText + " " : ""}recipe${dietaryText ? " that is " + dietaryText : ""} and is ${difficulty} difficulty level with approximately ${cookingTime} minutes total cooking time and around ${calorieRange} calories per serving.${uniquenessHint}

Include:
1. Creative recipe name that's appetizing and descriptive
2. Preparation time (in minutes format like "15 minutes")
3. Cooking time (in minutes format like "30 minutes")
4. Number of servings (realistic for the ingredients)
5. Complete ingredient list with specific quantities
6. Step-by-step cooking instructions (at least 5-8 steps)
7. Estimated nutrition information per serving (calories as a number, protein/carbs/fat as strings with units like "25g")
8. A helpful chef's tip or variation suggestion

Format the response as a JSON object with this exact structure:
{
  "name": "Recipe Name",
  "prepTime": "15 minutes",
  "cookTime": "30 minutes",
  "servings": 4,
  "difficulty": "${difficulty}",
  "ingredients": [
    "2 cups rice",
    "1 lb chicken breast"
  ],
  "instructions": [
    "Step 1 description",
    "Step 2 description"
  ],
  "nutrition": {
    "calories": 450,
    "protein": "32g",
    "carbs": "48g",
    "fat": "12g"
  },
  "chefTip": "For extra flavor, marinate the chicken..."
}`;

        // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        const completion = await openai.chat.completions.create({
          model: "gpt-5",
          messages: [
            {
              role: "system",
              content: "You are a professional chef and recipe creator. Always respond with valid JSON only, no other text.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: { type: "json_object" },
          max_completion_tokens: 8192,
        });

        const responseContent = completion.choices[0]?.message?.content;
        
        if (!responseContent) {
          throw new Error("No response from AI");
        }

        // Parse the JSON response
        const recipeData = JSON.parse(responseContent);
        
        const recipe = {
          id: randomUUID(),
          ...recipeData,
          cuisine: cuisineText || undefined,
          dietary: dietaryText || undefined,
          createdAt: new Date().toISOString(),
        };

        // Validate the recipe structure
        const recipeValidation = recipeSchema.safeParse(recipe);
        
        if (!recipeValidation.success) {
          console.error("Recipe validation failed:", recipeValidation.error);
          throw new Error("Invalid recipe format from AI");
        }

        return recipeValidation.data;
      };

      // Generate recipes in parallel if count > 1
      if (count > 1) {
        const recipePromises = Array.from({ length: count }, (_, i) => 
          generateSingleRecipe(i + 1)
        );
        
        const recipes = await Promise.all(recipePromises);
        return res.json({ recipes });
      } else {
        // Handle single recipe
        const recipe = await generateSingleRecipe();
        return res.json(recipe);
      }
      
    } catch (error) {
      console.error("Recipe generation error:", error);
      
      return res.status(500).json({
        error: "Failed to generate recipe",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // Ingredient substitution endpoint
  app.post("/api/ingredient-substitution", async (req, res) => {
    try {
      const validationResult = substitutionRequestSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request",
          details: validationResult.error.errors,
        });
      }

      const { ingredient, dietary, cuisine } = validationResult.data;

      const dietaryText = dietary && dietary !== "None" ? ` that are ${dietary}` : "";
      const cuisineText = cuisine ? ` in ${cuisine} cuisine` : "";

      const prompt = `You are a professional chef and culinary expert. Suggest 3-5 alternative ingredients that can be substituted for "${ingredient}"${dietaryText}${cuisineText}.

For each substitute, provide:
1. The substitute ingredient name
2. A brief reason why it works as a substitute (cooking properties, flavor profile, texture)

Format the response as a JSON object with this exact structure:
{
  "original": "${ingredient}",
  "substitutes": [
    {
      "name": "Substitute ingredient name",
      "reason": "Brief explanation of why this works as a substitute"
    }
  ]
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional chef and culinary expert. Always respond with valid JSON only, no other text.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 2048,
      });

      const responseContent = completion.choices[0]?.message?.content;
      
      if (!responseContent) {
        console.error("No response content from AI");
        throw new Error("No response from AI");
      }

      let substitutionData;
      try {
        substitutionData = JSON.parse(responseContent);
      } catch (parseError) {
        console.error("JSON parse error:", parseError, "Content:", responseContent);
        throw new Error("Invalid JSON response from AI");
      }
      
      const validation = ingredientSubstitutionSchema.safeParse(substitutionData);
      
      if (!validation.success) {
        console.error("Substitution validation failed:", validation.error);
        console.error("Received data:", JSON.stringify(substitutionData, null, 2));
        
        if (substitutionData && substitutionData.original && Array.isArray(substitutionData.substitutes)) {
          const validSubstitutes = substitutionData.substitutes.filter((sub: any) => 
            sub && typeof sub.name === 'string' && typeof sub.reason === 'string'
          );
          
          if (validSubstitutes.length >= 3) {
            return res.json({
              original: substitutionData.original,
              substitutes: validSubstitutes.slice(0, 5)
            });
          }
        }
        
        throw new Error("Invalid substitution format from AI");
      }

      return res.json(validation.data);
      
    } catch (error) {
      console.error("Substitution generation error:", error);
      
      return res.status(500).json({
        error: "Failed to generate substitutions",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
