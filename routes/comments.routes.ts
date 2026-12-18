import { Router } from "express";
import * as commentsController from "../controllers/comments.controller.ts";
import {
  validateCommentChanges,
  validateNewComment,
} from "../middleware/validateComment.ts";

export const commentsRouter = Router();

commentsRouter.get("/posts/:postId/comments", commentsController.getByPostId);
commentsRouter.post(
  "/posts/:postId/comments",
  validateNewComment,
  commentsController.createForPost,
);
commentsRouter.patch(
  "/comments/:id",
  validateCommentChanges,
  commentsController.update,
);
commentsRouter.delete("/comments/:id", commentsController.remove);
