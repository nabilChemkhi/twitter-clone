import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { getAuthUser } from "@/lib/auth";

// GET /api/tweets → all tweets, newest first
export async function GET() {
  await makeSureDbIsReady();
  try {
    const tweets = await Tweet.find({}).sort({ createdAt: -1 });
    return Response.json(tweets);
  } catch {
    return Response.json({ error: "Error fetching tweets" }, { status: 500 });
  }
}

// POST /api/tweets → create a new tweet
export async function POST(request: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in to tweet" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const body: { content?: unknown } = await request.json();

  if (typeof body.content !== "string") {
    return Response.json({ error: "Content is required" }, { status: 400 });
  }

  try {
    const tweet = await Tweet.create({
      content: body.content,
      author: authUser.username,
    });
    return Response.json(tweet, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error creating tweet";
    return Response.json({ error: message }, { status: 400 });
  }
}