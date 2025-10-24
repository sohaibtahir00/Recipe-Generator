// Storage interface for the recipe generator app
// Note: Favorites are managed client-side with localStorage
// This file is kept for potential future server-side storage needs

export interface IStorage {
  // Add server-side storage methods here if needed in the future
}

export class MemStorage implements IStorage {
  constructor() {
    // Initialize any server-side storage here
  }
}

export const storage = new MemStorage();
