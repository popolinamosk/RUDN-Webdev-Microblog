import express from "express";
import type { NextFunction, Request, Response } from "express";
import { commentsRouter } from "./routes/comments.routes.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { usersRouter } from "./routes/users.routes.ts";

const app = express();

app.use(express.json());

app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use(commentsRouter);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: `Такого пути нет: ${req.method} ${req.url}` });
});

app.use(
  (
    err: Error & { status?: number },
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (err.status !== undefined && err.status >= 400 && err.status < 500) {
      res.status(err.status).json({ error: "Некорректный запрос" });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Что-то сломалось на сервере" });
  },
);

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`);
});
