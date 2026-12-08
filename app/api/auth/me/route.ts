import { getAuthUser } from "@/lib/auth";

export async function GET() {
  const authUser = await getAuthUser();
  return Response.json({
    user: authUser ? { username: authUser.username } : null,
  });
}