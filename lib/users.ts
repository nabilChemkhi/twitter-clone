import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";

export async function getJoinedDate(username: string): Promise<string | null> {
  await makeSureDbIsReady();
  const user = await User.findOne({ username }).select("createdAt").lean<{ createdAt: Date }>();
  return user ? user.createdAt.toISOString() : null;
}