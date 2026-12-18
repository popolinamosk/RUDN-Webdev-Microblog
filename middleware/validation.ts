import type { Request } from "express";

export function getBody(req: Request): Record<string, unknown> {
  const body: unknown = req.body;

  if (typeof body === "object" && body !== null && !Array.isArray(body)) {
    return body as Record<string, unknown>;
  }

  return {};
}

export function stringError(
  value: unknown,
  name: string,
  maxLength: number,
): string | null {
  if (typeof value !== "string") {
    return `${name} обязателен и должен быть строкой`;
  }

  const length = Array.from(value.trim()).length;

  if (length < 1 || length > maxLength) {
    return `${name} должен содержать от 1 до ${maxLength} символов`;
  }

  return null;
}

export function emailError(value: unknown): string | null {
  if (typeof value !== "string") {
    return "email обязателен и должен быть строкой";
  }

  const email = value.trim();
  const parts = email.split("@");

  if (
    parts.length !== 2 ||
    parts[0] === "" ||
    parts[1] === "" ||
    /\s/.test(email)
  ) {
    return "email имеет неверный формат";
  }

  return null;
}

export function idError(value: unknown, name: string): string | null {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    return `${name} должен быть целым положительным числом`;
  }

  return null;
}

export function optionalError(
  value: unknown,
  check: (value: unknown) => string | null,
): string | null {
  return value === undefined ? null : check(value);
}
