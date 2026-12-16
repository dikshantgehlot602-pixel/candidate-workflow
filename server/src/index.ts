import express from "express";
import cors from "cors";
import applicationsRouter from "./routes/applications";
import workflowRouter from "./routes/workflow";
import schemaRouter from "./routes/schema";
import validationRouter from "./routes/validation";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true, service: "candidate-workflow-server" }));

app.use("/api/applications", applicationsRouter);
app.use("/api/workflow", workflowRouter);
app.use("/api/schema", schemaRouter);
app.use("/api/validation", validationRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});