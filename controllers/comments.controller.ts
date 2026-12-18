import type { Request, Response } from "express";
import * as commentsService from "../services/comments.service.ts";
import { parsePositiveInt } from "./params.ts";

export async function getByPostId(req: Request, res: Response) {
  const postId = parsePositiveInt(req.params.postId);

  if (postId === null) {
    res.status(400).json({ error: "postId должен быть целым положительным числом" });
    return;
  }

  const comments = await commentsService.getByPostId(postId);

  if (comments === null) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  res.json(comments);
}

export async function createForPost(req: Request, res: Response) {
  const postId = parsePositiveInt(req.params.postId);

  if (postId === null) {
    res.status(400).json({ error: "postId должен быть целым положительным числом" });
    return;
  }

  const { body, authorId } = req.body as { body: string; authorId: number };
  const result = await commentsService.create(postId, body.trim(), authorId);

  if (result === "post_not_found") {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }

  if (result === "author_not_found") {
    res.status(400).json({ error: "Автор с таким authorId не найден" });
    return;
  }

  res.status(201).json(result);
}

export async function update(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const { body } = req.body as { body: string };
  const comment = await commentsService.update(id, body.trim());

  if (comment === null) {
    res.status(404).json({ error: "Комментарий не найден" });
    return;
  }

  res.json(comment);
}

export async function remove(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const isDeleted = await commentsService.remove(id);

  if (!isDeleted) {
    res.status(404).json({ error: "Комментарий не найден" });
    return;
  }

  res.status(204).end();
}
