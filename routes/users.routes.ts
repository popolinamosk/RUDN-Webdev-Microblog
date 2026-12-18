import { Router } from "express";
import * as usersController from "../controllers/users.controller.ts";
import {
  validateNewUser,
  validateUserChanges,
} from "../middleware/validateUser.ts";

export const usersRouter = Router();

usersRouter.get("/", usersController.getAll);
usersRouter.post("/", validateNewUser, usersController.create);
usersRouter.get("/:id", usersController.getById);
usersRouter.patch("/:id", validateUserChanges, usersController.update);
usersRouter.delete("/:id", usersController.remove);
