import type { Request, Response } from "express";
import * as usersService from "../services/users.service.ts";
import type { UserChanges } from "../types/user.ts";
import { parsePositiveInt } from "./params.ts";

export async function getAll(req: Request, res: Response) {
  const users = await usersService.getAll();
  res.json(users);
}

export async function getById(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const user = await usersService.getById(id);

  if (user === null) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.json(user);
}

export async function create(req: Request, res: Response) {
  const { email, displayName } = req.body as {
    email: string;
    displayName: string;
  };

  const user = await usersService.create(email.trim(), displayName.trim());

  if (user === null) {
    res.status(409).json({ error: "Email уже занят" });
    return;
  }

  res.status(201).json(user);
}

export async function update(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const body = req.body as { email?: string; displayName?: string };
  const changes: UserChanges = {};

  if (body.email !== undefined) {
    changes.email = body.email.trim();
  }

  if (body.displayName !== undefined) {
    changes.displayName = body.displayName.trim();
  }

  const result = await usersService.update(id, changes);

  if (result === null) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  if (result === "email_taken") {
    res.status(409).json({ error: "Email уже занят" });
    return;
  }

  res.json(result);
}

export async function remove(req: Request, res: Response) {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: "id должен быть целым положительным числом" });
    return;
  }

  const isDeleted = await usersService.remove(id);

  if (!isDeleted) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.status(204).end();
}
