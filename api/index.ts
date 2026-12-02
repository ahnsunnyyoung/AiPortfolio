import express, { type Request, type Response, type NextFunction } from "express";
import { registerRoutes } from "../server/routes.js";

const app = express();
app.set("trust proxy", true);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));

let initialization: Promise<void> | undefined;

function initialize(): Promise<void> {
  if (!initialization) {
    initialization = registerRoutes(app, false).then(() => {
      app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
        console.error("API error:", err);
        res.status(500).json({ error: "Internal Server Error" });
      });
    }).catch((error: unknown) => {
      initialization = undefined;
      throw error;
    });
  }
  return initialization;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    await initialize();
    app(req, res);
  } catch (error) {
    console.error("API initialization failed:", error);
    res.status(500).json({ error: "API initialization failed" });
  }
}
