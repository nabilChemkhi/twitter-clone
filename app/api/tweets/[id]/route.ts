import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

type Context = { params: Promise<{ id: string }> };

// PATCH /api/tweets/<id>  body: { "type": "up" } or { "type": "down" }  (login required, one vote per user)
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
  if (type !== "up" && type !== "down") {
    return Response.json({ error: 'type must be "up" or "down"' }, { status: 400 });
  }

  const tweet = await Tweet.findById(id);
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  const me = authUser.username;
  const sameField = type === "up" ? "upvotedBy" : "downvotedBy";
  const otherField = type === "up" ? "downvotedBy" : "upvotedBy";
  const alreadyVoted = tweet[sameField].includes(me);

  const update = alreadyVoted
    ? { $pull: { [sameField]: me } }
    : { $addToSet: { [sameField]: me }, $pull: { [otherField]: me } };

  const updated = await Tweet.findByIdAndUpdate(id, update, { returnDocument: "after" });

  return Response.json({
    upvotes: updated?.upvotedBy.length ?? 0,
    downvotes: updated?.downvotedBy.length ?? 0,
  });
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