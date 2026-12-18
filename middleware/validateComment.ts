import type { NextFunction, Request, Response } from "express";
import { getBody, idError, stringError } from "./validation.ts";

export function validateNewComment(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const body = getBody(req);
  const error =
    stringError(body.body, "body", 1000) ?? idError(body.authorId, "authorId");

  if (error !== null) {
    res.status(400).json({ error });
    return;
  }

  next();
}

export function validateCommentChanges(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const body = getBody(req);
  const error = stringError(body.body, "body", 1000);

  if (error !== null) {
    res.status(400).json({ error });
    return;
  }

  next();
}
