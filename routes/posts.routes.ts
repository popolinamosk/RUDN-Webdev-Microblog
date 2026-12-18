import { Router } from "express";
import * as postsController from "../controllers/posts.controller.ts";
import {
  validateNewPost,
  validatePostChanges,
} from "../middleware/validatePost.ts";

export const postsRouter = Router();

postsRouter.get("/", postsController.getAll);
postsRouter.post("/", validateNewPost, postsController.create);
postsRouter.get("/:id", postsController.getById);
postsRouter.patch("/:id", validatePostChanges, postsController.update);
postsRouter.delete("/:id", postsController.remove);
