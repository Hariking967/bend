import { Router } from "express";
import { db, schema } from "../db/index.js";
import { eq, ilike, and } from "drizzle-orm";

const { todos } = schema;
const router = Router();

/** CREATE */
router.post("/", async (req, res) => {
  const { title, description } = req.body || {};
  if (!title) return res.status(400).json({ error: "title is required" });

  const [created] = await db
    .insert(todos)
    .values({ title, description })
    .returning();
  res.json(created);
});

/** GET ALL */
router.get("/", async (_req, res) => {
  const all = await db.select().from(todos).orderBy(todos.createdAt);
  res.json(all);
});

/** GET BY ID */
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const result = await db.select().from(todos).where(eq(todos.id, id));
  if (!result[0]) return res.status(404).json({ error: "Not found" });
  res.json(result[0]);
});

/** GET BY NAME (param) — case-insensitive match in title */
router.get("/name/:name", async (req, res) => {
  const name = req.params.name;
  // ilike for case-insensitive contains
  const result = await db
    .select()
    .from(todos)
    .where(ilike(todos.title, `%${name}%`))
    .orderBy(todos.createdAt);
  res.json(result);
});

/** UPDATE (title/description/completed) */
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, description, completed } = req.body || {};

  const [updated] = await db
    .update(todos)
    .set({
      ...(title !== undefined ? { title } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(completed !== undefined ? { completed } : {}),
    })
    .where(eq(todos.id, id))
    .returning();

  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

/** TOGGLE/SET COMPLETED */
router.patch("/:id/complete", async (req, res) => {
  const id = Number(req.params.id);
  const { completed } = req.body || {};
  if (typeof completed !== "boolean") {
    return res.status(400).json({ error: "completed (boolean) is required" });
  }
  const [updated] = await db
    .update(todos)
    .set({ completed })
    .where(eq(todos.id, id))
    .returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

/** DELETE */
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deletedRow] = await db
    .delete(todos)
    .where(eq(todos.id, id))
    .returning();
  if (!deletedRow) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

export default router;
