import express from "express";
import { identifier } from "../middleware/identification.js";
import {
  createPost,
  deletePost,
  getPost,
  singlePost,
  updatePost,
} from "../controllers/postController.js";

const postRouter = express.Router();

postRouter.get("/getpost", getPost);
postRouter.get("/singlepost", singlePost);
postRouter.post("/createpost", identifier, createPost);
postRouter.put("/updatepost", identifier,updatePost);
postRouter.delete("/delete", identifier, deletePost);

export default postRouter;

