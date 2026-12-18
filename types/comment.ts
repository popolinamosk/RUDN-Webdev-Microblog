import type { Author } from "./user.ts";

export type Comment = {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
};

export type CreateCommentResult =
  | Comment
  | "post_not_found"
  | "author_not_found";
