import * as commentsRepository from "../repositories/comments.repository.ts";
import * as postsRepository from "../repositories/posts.repository.ts";
import * as usersRepository from "../repositories/users.repository.ts";
import type { Comment, CreateCommentResult } from "../types/comment.ts";

export async function getByPostId(postId: number): Promise<Comment[] | null> {
  if (!(await postsRepository.existsById(postId))) {
    return null;
  }

  return commentsRepository.findByPostId(postId);
}

export async function create(
  postId: number,
  body: string,
  authorId: number,
): Promise<CreateCommentResult> {
  if (!(await postsRepository.existsById(postId))) {
    return "post_not_found";
  }

  const author = await usersRepository.findById(authorId);

  if (author === null) {
    return "author_not_found";
  }

  return commentsRepository.insert(postId, body, author);
}

export async function update(id: number, body: string): Promise<Comment | null> {
  return commentsRepository.update(id, body);
}

export async function remove(id: number): Promise<boolean> {
  return commentsRepository.deleteById(id);
}
