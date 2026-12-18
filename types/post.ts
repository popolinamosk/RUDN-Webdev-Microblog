import type { Author } from "./user.ts";

export type PostSort = "new" | "old" | "title";

export type Post = {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
};

export type PostChanges = {
  title?: string;
  body?: string;
};

export type PostListQuery = {
  authorId?: number;
  search?: string;
  sort: PostSort;
  page: number;
  limit: number;
};

export type PostListParams = {
  authorId?: number;
  search?: string;
  sort: PostSort;
  limit: number;
  offset: number;
};
