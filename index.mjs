import express from "express";
import cors from "cors";
import TodoRouter from "./Routers/ToDoRouter.mjs";
import helmet from "helmet";

const app = express();
app.use(cors()); // allow localhost:3000 frontend
app.use(helmet());
app.use(express.json());

app.get("/", (_req, res) => res.send("Todos API"));
app.use("/api/todos", TodoRouter);

app.listen(5000, () => {
  console.log("🚀 API on http://localhost:5000");
});
