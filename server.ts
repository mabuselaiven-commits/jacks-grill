import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import apiRoutes from "./server/routes.js";

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. Logging and Security Middleware
  app.use(morgan("dev"));
  
  // Configure Helmet safely. In development/testing, relax some policies (CSP) so Unsplash images and local scripts can load in the iframe.
  app.use(
    helmet({
      contentSecurityPolicy: false, // Let React load external image URLs like Unsplash & Lucide icons inside our preview iframe
      crossOriginEmbedderPolicy: false,
    })
  );
  
  app.use(cors());

  // 2. Request Parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 3. Static File Handlers (Serve uploads statically)
  const uploadsPath = path.join(process.cwd(), "uploads");
  app.use("/uploads", express.static(uploadsPath));

  // 4. Mount REST API Routes
  app.use("/api", apiRoutes);

  // 5. Setup Frontend Integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve static files from the build output
    app.use(express.static(distPath));
    
    // SPA Wildcard fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // 6. Global Error Handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Express Error Handler:", err);
    res.status(err.status || 500).json({
      error: err.message || "An unexpected server error occurred",
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Jack's Grill Server] listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
