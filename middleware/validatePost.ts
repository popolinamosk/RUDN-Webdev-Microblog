import type { NextFunction, Request, Response } from "express";
import {
  getBody,
  idError,
  optionalError,
  stringError,
} from "./validation.ts";

export function validateNewPost(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const body = getBody(req);
  const error =
    stringError(body.title, "title", 100) ??
    stringError(body.body, "body", 5000) ??
    idError(body.authorId, "authorId");

  if (error !== null) {
    res.status(400).json({ error });
    return;
  }

  next();
}

export function validatePostChanges(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const body = getBody(req);

  if (body.title === undefined && body.body === undefined) {
    res.status(400).json({ error: "Передайте title или body" });
    return;
  }

  const error =
    optionalError(body.title, (value) => stringError(value, "title", 100)) ??
    optionalError(body.body, (value) => stringError(value, "body", 5000));

  if (error !== null) {
    res.status(400).json({ error });
    return;
  }

  next();
}
