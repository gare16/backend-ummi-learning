import express from "express";
import cors from "cors";
import type { Request, Response } from "express";
import routes from "./routes";
import { ResponseHandler } from "./lib/ResponseHandler";

const app = express();

// Enable CORS for all routes
app.use(
  cors({
    origin: "*",
  }),
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use(routes);

// Handle 404 - Route not found
app.use((req: Request, res: Response) => {
  ResponseHandler.sendNotFound(res, "Route not found");
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response) => {
  console.error(err.stack);
  ResponseHandler.sendInternalServerError(res, "Something went wrong!");
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
