import { clerkClient } from "@clerk/express";
import { userPartRepository } from "../repositories/userPartRepository";
import type { User } from "../types/UserParts";

export const clerkUserService = {
  async getOrLinkUser(clerkUserId: string): Promise<User> {
    const linkedUser = await userPartRepository.getUserByClerkId(clerkUserId);
    if (linkedUser) return linkedUser;

    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    const fullName = [clerkUser.firstName, clerkUser.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();
    const userName = fullName || clerkUser.username || "";

    return userPartRepository.linkOrCreateClerkUser(clerkUserId, userName);
  },
};
