import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

type Context = { params: Promise<{ id: string }> };

// PATCH /api/tweets/<id>  body: { "type": "up" } or { "type": "down" }  (login required)
export async function PATCH(request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in to vote" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const { type }: { type?: string } = await request.json();
  const field = type === "up" ? "upvotes" : type === "down" ? "downvotes" : null;

  if (!field) {
    return Response.json({ error: 'type must be "up" or "down"' }, { status: 400 });
  }

  const tweet = await Tweet.findByIdAndUpdate(
    id,
    { $inc: { [field]: 1 } },
    { returnDocument: "after" }
  );

  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  return Response.json(tweet);
}

// DELETE /api/tweets/<id>  (login required, only the author)
export async function DELETE(_request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in to delete" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const tweet = await Tweet.findById(id);
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  if (tweet.author !== authUser.username) {
    return Response.json({ error: "You can only delete your own tweets" }, { status: 403 });
  }

  await tweet.deleteOne();
  return Response.json({ message: "Tweet deleted" });
}