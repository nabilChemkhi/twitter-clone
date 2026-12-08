import bcrypt from "bcryptjs";
import { setAuthCookie } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { signToken } from "@/lib/jwt";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const { username, password }: { username?: unknown; password?: unknown } =
    await request.json();

  if (typeof username !== "string" || typeof password !== "string") {
    return Response.json({ error: "Username and password are required" }, { status: 400 });
  }

  await makeSureDbIsReady();
  const user = await User.findOne({ username });

  const passwordIsCorrect = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  if (!user || !passwordIsCorrect) {
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const token = signToken({ id: user._id.toString(), username: user.username });
  await setAuthCookie(token);

  return Response.json({ user: { username: user.username } });
}