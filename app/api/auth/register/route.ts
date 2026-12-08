import bcrypt from "bcryptjs";
import { setAuthCookie } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { signToken } from "@/lib/jwt";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const { username, password }: { username?: unknown; password?: unknown } =
    await request.json();

  if (typeof username !== "string" || typeof password !== "string" || password.length < 8) {
    return Response.json(
      { error: "Username and a password of at least 8 characters are required" },
      { status: 400 }
    );
  }

  await makeSureDbIsReady();
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, passwordHash });

    const token = signToken({ id: user._id.toString(), username: user.username });
    await setAuthCookie(token);

    return Response.json({ user: { username: user.username } }, { status: 201 });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return Response.json({ error: "Username already taken" }, { status: 409 });
    }
    if (error instanceof Error && error.name === "ValidationError") {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Could not create user" }, { status: 500 });
  }
}