import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getQuizReview, gradeQuizSubmission } from "./quizBank.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/quiz/check", (req, res) => {
    const { questionId, selectedOptionIndex, textAnswer, language, mode } =
      req.body ?? {};
    if (typeof questionId !== "string" || !questionId.trim()) {
      return res.status(400).json({ error: "questionId is required" });
    }

    const graded = gradeQuizSubmission({
      questionId: questionId.trim(),
      selectedOptionIndex,
      textAnswer,
      language,
      mode,
    });

    if (graded.error) {
      return res.status(graded.status).json({ error: graded.error });
    }

    return res.status(200).json(graded.result);
  });

  app.post("/api/quiz/review", (req, res) => {
    const { questionIds, language } = req.body ?? {};
    const review = getQuizReview({ questionIds, language });

    if (review.error) {
      return res.status(review.status).json({ error: review.error });
    }

    return res.status(200).json(review.result);
  });

  app.all("/api/{*path}", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
    return next(err);
  });

  if (process.env.NODE_ENV === "production" && fs.existsSync(distDir)) {
    app.use(
      "/assets",
      express.static(path.join(distDir, "assets"), {
        immutable: true,
        maxAge: "1y",
      }),
    );

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: "1h",
      }),
    );

    app.get("/{*path}", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  return app;
}

const isMainModule =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const port = Number(process.env.PORT ?? 3001);
  const app = createApp();
  app.listen(port, () => {
    console.log(`[navaksara-api] listening on http://localhost:${port}`);
  });
}
