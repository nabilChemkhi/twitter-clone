import { isValidObjectId } from "mongoose";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

type Context = { params: Promise<{ id: string }> };

// PATCH /api/tweets/<id>  body: { "type": "up" } or { "type": "down" }
export async function PATCH(request: Request, { params }: Context) {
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

// DELETE /api/tweets/<id>
export async function DELETE(_request: Request, { params }: Context) {
  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const tweet = await Tweet.findByIdAndDelete(id);
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  return Response.json({ message: "Tweet deleted" });
}