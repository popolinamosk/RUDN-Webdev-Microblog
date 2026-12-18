import * as postsRepository from "../repositories/posts.repository.ts";
import * as usersRepository from "../repositories/users.repository.ts";
import type { Post, PostChanges, PostListQuery } from "../types/post.ts";

export async function getAll(query: PostListQuery): Promise<Post[]> {
  return postsRepository.findAll({
    authorId: query.authorId,
    search: query.search,
    sort: query.sort,
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
  });
}

export async function getById(id: number): Promise<Post | null> {
  return postsRepository.findById(id);
}

export async function create(
  title: string,
  body: string,
  authorId: number,
): Promise<Post | null> {
  const author = await usersRepository.findById(authorId);

  if (author === null) {
    return null;
  }

  return postsRepository.insert(title, body, author);
}

export async function update(
  id: number,
  changes: PostChanges,
): Promise<Post | null> {
  return postsRepository.update(id, changes);
}

export async function remove(id: number): Promise<boolean> {
  return postsRepository.deleteById(id);
}
