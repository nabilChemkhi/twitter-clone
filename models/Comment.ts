import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IComment {
  tweetId: Types.ObjectId;
  author: string;
  content: string;
  reportedBy: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    tweetId: { type: Schema.Types.ObjectId, ref: "Tweet", required: true, index: true },
    author: { type: String, required: true, trim: true },
    content: {
      type: String,
      required: true,
      maxlength: [280, "Comment cannot be more than 280 characters"],
    },
    reportedBy: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Comment: Model<IComment> =
  (models.Comment as Model<IComment>) ?? model<IComment>("Comment", CommentSchema);