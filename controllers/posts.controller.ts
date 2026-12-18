import type { Request, Response } from "express";
import * as postsService from "../services/posts.service.ts";
import type { PostChanges, PostListQuery, PostSort } from "../types/post.ts";
import { parsePositiveInt } from "./params.ts";

const MAX_LIMIT = 50;

function isPostSort(value: unknown): value is PostSort {
  return value === "new" || value === "old" || value === "title";
}

export async function getAll(req: Request, res: Response) {
  const query: PostListQuery = { sort: "new", page: 1, limit: 10 };

  if (req.query.authorId !== undefined) {
    const authorId = parsePositiveInt(req.query.authorId);

    if (authorId === null) {
      res.status(400).json({ error: "authorId должен быть целым положительным числом" });
      return;
    }

    query.authorId = authorId;
  }

  const search = req.query.q;

  if (typeof search === "string" && search.trim() !== "") {
    query.search = search.trim();
  }

  const sort = req.query.sort;

  if (sort !== undefined) {
    if (!isPostSort(sort)) {
      res.status(400).json({ error: "sort должен быть new, old или title" });
      return;
    }

    query.sort = sort;
  }

  if (req.query.limit !== undefined) {
    const limit = parsePositiveInt(req.query.limit);

    if (limit === null || limit > MAX_LIMIT) {
      res.status(400).json({ error: "limit должен быть целым числом от 1 до 50" });
      return;
    }

    query.limit = limit;
  }

  if (req.query.page !== undefined) {
    const page = parsePositiveInt(req.query.page);

    if (page === null) {
      res.status(400).json({ error: "page должен быть целым положительным числом" });
      return;
    }

    query.page = page;
  }

  const posts = await postsService.getAll(query);
  res.json(posts);
}

export async function getById(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const post = await postsService.getById(id);

  if (post === null) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.json(post);
}

export async function create(req: Request, res: Response) {
  const { title, body, authorId } = req.body as {
    title: string;
    body: string;
    authorId: number;
  };

  const post = await postsService.create(title.trim(), body.trim(), authorId);

  if (post === null) {
    res.status(400).json({ error: "Автор с таким authorId не найден" });
    return;
  }

  res.status(201).json(post);
}

export async function update(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const body = req.body as { title?: string; body?: string };
  const changes: PostChanges = {};

  if (body.title !== undefined) {
    changes.title = body.title.trim();
  }

  if (body.body !== undefined) {
    changes.body = body.body.trim();
  }

  const post = await postsService.update(id, changes);

  if (post === null) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.json(post);
}

export async function remove(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const isDeleted = await postsService.remove(id);

  if (!isDeleted) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.status(204).end();
}
