import { pool } from "../db/pool.ts";
import type { Comment } from "../types/comment.ts";
import type { Author } from "../types/user.ts";

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  created_at: Date;
  author_id: number;
  author_name: string;
};

type InsertedCommentRow = {
  id: number;
  post_id: number;
  body: string;
  created_at: Date;
};

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: { id: row.author_id, displayName: row.author_name },
    createdAt: row.created_at.toISOString(),
  };
}

export async function findByPostId(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `SELECT c.id, c.post_id, c.body, c.created_at,
            u.id AS author_id, u.display_name AS author_name
     FROM comments AS c
     JOIN users AS u ON u.id = c.author_id
     WHERE c.post_id = $1::bigint
     ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );

  return result.rows.map(toComment);
}

export async function insert(
  postId: number,
  body: string,
  author: Author,
): Promise<Comment> {
  const result = await pool.query<InsertedCommentRow>(
    `INSERT INTO comments (post_id, author_id, body)
     VALUES ($1, $2, $3)
     RETURNING id, post_id, body, created_at`,
    [postId, author.id, body],
  );
  const row = result.rows[0];

  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: { id: author.id, displayName: author.displayName },
    createdAt: row.created_at.toISOString(),
  };
}

export async function update(id: number, body: string): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(
    `WITH updated AS (
       UPDATE comments SET body = $1
       WHERE id = $2::bigint
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT updated.id, updated.post_id, updated.body, updated.created_at,
            u.id AS author_id, u.display_name AS author_name
     FROM updated
     JOIN users AS u ON u.id = updated.author_id`,
    [body, id],
  );

  return result.rows.length === 1 ? toComment(result.rows[0]) : null;
}

export async function deleteById(id: number): Promise<boolean> {
  const result = await pool.query(
    "DELETE FROM comments WHERE id = $1::bigint",
    [id],
  );

  return result.rowCount === 1;
}
