import express from "express";
import connectToDatabase from "./database/db.js";
import userRouter from "../routes/userRoute.js";
import postRouter from "../routes/postRoute.js";
import { config } from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";


const app = express();
config();

app.use(express.json());
app.use(express.urlencoded());
app.use(cookieParser());
app.use(helmet())
app.use(cors())

connectToDatabase();
app.use("/api/users", userRouter);
app.use("/api/post", postRouter);

app.listen(process.env.PORT);
try {
  console.log("Connected to server");
} catch (error) {
  console.log("Failed to connect to the server");
}
