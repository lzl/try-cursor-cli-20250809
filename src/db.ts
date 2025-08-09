import { Database } from "bun:sqlite";

export type Feedback = {
  id: number;
  name: string | null;
  email: string | null;
  rating: number | null;
  category: string | null;
  comment: string;
  page_url: string | null;
  created_at: string;
};

const db = new Database("feedback.sqlite", { create: true });

db.run(`
  CREATE TABLE IF NOT EXISTS feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    category TEXT,
    comment TEXT NOT NULL,
    page_url TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

export function insertFeedback(params: {
  name?: string | null;
  email?: string | null;
  rating?: number | null;
  category?: string | null;
  comment: string;
  page_url?: string | null;
}): Feedback {
  const insert = db.prepare(
    `INSERT INTO feedbacks (name, email, rating, category, comment, page_url)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const info = insert.run(
    params.name ?? null,
    params.email ?? null,
    params.rating ?? null,
    params.category ?? null,
    params.comment,
    params.page_url ?? null
  );

  const getById = db.query<Feedback, [number]>(
    `SELECT id, name, email, rating, category, comment, page_url, created_at
     FROM feedbacks WHERE id = ?`
  );

  const row = getById.get(Number(info.lastInsertRowid));
  if (!row) throw new Error("Failed to fetch inserted feedback");
  return row;
}

export function getFeedbacks(limit?: number): Feedback[] {
  if (limit && (!Number.isFinite(limit) || limit <= 0)) {
    limit = undefined;
  }

  if (limit) {
    const query = db.query<Feedback, [number]>(
      `SELECT id, name, email, rating, category, comment, page_url, created_at
       FROM feedbacks
       ORDER BY datetime(created_at) DESC, id DESC
       LIMIT ?`
    );
    return query.all(limit);
  } else {
    const query = db.query<Feedback, []>(
      `SELECT id, name, email, rating, category, comment, page_url, created_at
       FROM feedbacks
       ORDER BY datetime(created_at) DESC, id DESC`
    );
    return query.all();
  }
}
