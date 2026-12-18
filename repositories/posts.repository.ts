import { pool } from "../db/pool.ts";
import type { Post, PostChanges, PostListParams, PostSort } from "../types/post.ts";
import type { Author } from "../types/user.ts";

type PostRow = {
  id: number;
  title: string;
  body: string;
  created_at: Date;
  author_id: number;
  author_name: string;
  comments_count: string;
};

type InsertedPostRow = {
  id: number;
  title: string;
  body: string;
  created_at: Date;
};

const SORT_ORDER: Record<PostSort, string> = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

const SELECT_POST = `SELECT p.id, p.title, p.body, p.created_at,
       u.id AS author_id, u.display_name AS author_name,
       COUNT(c.id) AS comments_count
FROM posts AS p
JOIN users AS u ON u.id = p.author_id
LEFT JOIN comments AS c ON c.post_id = p.id`;

const GROUP_POST = "GROUP BY p.id, u.id";

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: { id: row.author_id, displayName: row.author_name },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function findAll(params: PostListParams): Promise<Post[]> {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params.authorId !== undefined) {
    values.push(params.authorId);
    conditions.push(`p.author_id = $${values.length}::bigint`);
  }

  if (params.search !== undefined) {
    values.push(`%${escapeLike(params.search)}%`);
    conditions.push(`p.title ILIKE $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  values.push(params.limit);
  const limitSql = `LIMIT $${values.length}`;

  values.push(params.offset);
  const offsetSql = `OFFSET $${values.length}`;

  const result = await pool.query<PostRow>(
    `${SELECT_POST}
     ${where}
     ${GROUP_POST}
     ORDER BY ${SORT_ORDER[params.sort]}
     ${limitSql} ${offsetSql}`,
    values,
  );

  return result.rows.map(toPost);
}

export async function findById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `${SELECT_POST}
     WHERE p.id = $1::bigint
     ${GROUP_POST}`,
    [id],
  );

  return result.rows.length === 1 ? toPost(result.rows[0]) : null;
}

export async function existsById(id: number): Promise<boolean> {
  const result = await pool.query<{ id: number }>(
    "SELECT id FROM posts WHERE id = $1::bigint",
    [id],
  );

  return result.rows.length === 1;
}

export async function insert(
  title: string,
  body: string,
  author: Author,
): Promise<Post> {
  const result = await pool.query<InsertedPostRow>(
    `INSERT INTO posts (title, body, author_id)
     VALUES ($1, $2, $3)
     RETURNING id, title, body, created_at`,
    [title, body, author.id],
  );
  const row = result.rows[0];

  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: { id: author.id, displayName: author.displayName },
    commentsCount: 0,
    createdAt: row.created_at.toISOString(),
  };
}

export async function update(
  id: number,
  changes: PostChanges,
): Promise<Post | null> {
  const assignments: string[] = [];
  const values: unknown[] = [];

  if (changes.title !== undefined) {
    values.push(changes.title);
    assignments.push(`title = $${values.length}`);
  }

  if (changes.body !== undefined) {
    values.push(changes.body);
    assignments.push(`body = $${values.length}`);
  }

  values.push(id);

  const result = await pool.query(
    `UPDATE posts SET ${assignments.join(", ")}
     WHERE id = $${values.length}::bigint`,
    values,
  );

  if (result.rowCount === 0) {
    return null;
  }

  return findById(id);
}

export async function deleteById(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1::bigint", [
    id,
  ]);

  return result.rowCount === 1;
}
