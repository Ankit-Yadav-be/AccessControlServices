// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./src/config/db.js";
import userRoutes from "./src/route/userRoutes.js";
import axios from "axios";
import { routesMeta } from "./src/routesMeta.js";

dotenv.config(); // Must be at top

const app = express();

// CORS + JSON body parsing
app.use(cors());
app.use(express.json({ limit: "5mb" })); // match Gateway size
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Connect to MongoDB
connectDB();

// Business Logic Service PORT
const PORT = 3001;

// Routes
app.use("/api/users", userRoutes);

// Start server + register routes to Gateway
app.listen(PORT, async () => {
  console.log(`🚀 Business Service running on port ${PORT}`);

  const payload = routesMeta.map((route) => ({
    ...route,
    target: `http://127.0.0.1:3001${route.path}`, // Use 127.0.0.1
  }));

  try {
    await axios.post("http://127.0.0.1:3000/register", payload, {
      headers: { "Content-Type": "application/json" },
      timeout: 10000, // 10s
    });
    console.log("✅ Routes registered with Gateway");
  } catch (error) {
    console.error("❌ Failed to register routes with Gateway:", error.message);
  }
});
