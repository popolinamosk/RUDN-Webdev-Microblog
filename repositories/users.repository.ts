import { DatabaseError } from "pg";
import { pool } from "../db/pool.ts";
import type { User, UserChanges } from "../types/user.ts";

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
};

const UNIQUE_VIOLATION = "23505";
const USER_COLUMNS = "id, email, display_name, created_at";

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function findAll(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users ORDER BY id ASC`,
  );

  return result.rows.map(toUser);
}

export async function findById(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1::bigint`,
    [id],
  );

  return result.rows.length === 1 ? toUser(result.rows[0]) : null;
}

export async function insert(
  email: string,
  displayName: string,
): Promise<User | null> {
  try {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (email, display_name)
       VALUES ($1, $2)
       RETURNING ${USER_COLUMNS}`,
      [email, displayName],
    );

    return toUser(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
      return null;
    }

    throw error;
  }
}

export async function update(
  id: number,
  changes: UserChanges,
): Promise<User | null | "email_taken"> {
  const assignments: string[] = [];
  const values: unknown[] = [];

  if (changes.email !== undefined) {
    values.push(changes.email);
    assignments.push(`email = $${values.length}`);
  }

  if (changes.displayName !== undefined) {
    values.push(changes.displayName);
    assignments.push(`display_name = $${values.length}`);
  }

  values.push(id);

  try {
    const result = await pool.query<UserRow>(
      `UPDATE users SET ${assignments.join(", ")}
       WHERE id = $${values.length}::bigint
       RETURNING ${USER_COLUMNS}`,
      values,
    );

    return result.rows.length === 1 ? toUser(result.rows[0]) : null;
  } catch (error) {
    if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
      return "email_taken";
    }

    throw error;
  }
}

export async function deleteById(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM users WHERE id = $1::bigint", [
    id,
  ]);

  return result.rowCount === 1;
}
