import { myPartsRepository } from "../repositories/myPartsRepository";
import type { NewPart, Part, User } from "../types/UserParts";

export const myPartsService = {
  // Retrieves all users from the repository.
  getAllUsers(): Promise<User[]> {
    return myPartsRepository.getAllUsers();
  },
  // Retrieves a user by their ID from the repository.
  getUserById(userId: string): Promise<User | undefined> {
    return myPartsRepository.getUserById(userId);
  },
  // Retrieves all parts associated with a specific user ID from the repository.
  getPartsByUserId(userId: string): Promise<Part[]> {
    return myPartsRepository.getPartsByUserId(userId);
  },
  // Retrieves all parts from the repository.
  getAllParts(): Promise<Part[]> {
    return myPartsRepository.getAllParts();
  },

  // Create a product using backend-generated IDs
  addPart(userId: string, newPart: NewPart): Promise<Part> {
    const repository = myPartsRepository as typeof myPartsRepository & {
      createPart(userId: string, newPart: NewPart): Promise<Part>;
    };
    return repository.createPart(userId, newPart);
  },
};
