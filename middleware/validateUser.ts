import type { NextFunction, Request, Response } from "express";
import {
  emailError,
  getBody,
  optionalError,
  stringError,
} from "./validation.ts";

export function validateNewUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const body = getBody(req);
  const error =
    emailError(body.email) ?? stringError(body.displayName, "displayName", 50);

  if (error !== null) {
    res.status(400).json({ error });
    return;
  }

  next();
}

export function validateUserChanges(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const body = getBody(req);

  if (body.email === undefined && body.displayName === undefined) {
    res.status(400).json({ error: "Передайте email или displayName" });
    return;
  }

  const error =
    optionalError(body.email, emailError) ??
    optionalError(body.displayName, (value) =>
      stringError(value, "displayName", 50),
    );

  if (error !== null) {
    res.status(400).json({ error });
    return;
  }

  next();
}
