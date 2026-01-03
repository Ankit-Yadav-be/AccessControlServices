import express from "express";
import jwt from "jsonwebtoken";
import axios from "axios";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { match } from "path-to-regexp";

dotenv.config();

const app = express();
app.use(express.json({ limit: "5mb" })); // Increase JSON limit
const PORT = 3000;

const ROUTES_FILE = path.join(process.cwd(), "routes.json");

// Load and save routes
const loadRoutes = () => {
  if (!fs.existsSync(ROUTES_FILE)) {
    fs.writeFileSync(ROUTES_FILE, JSON.stringify([]));
  }
  const data = fs.readFileSync(ROUTES_FILE, "utf-8");
  return JSON.parse(data);
};

const saveRoutes = (routes) => {
  fs.writeFileSync(ROUTES_FILE, JSON.stringify(routes, null, 2));
};

let registeredRoutes = loadRoutes();

// ============================
// Route Registration
// ============================
app.post("/register", (req, res) => {
  const newRoutes = req.body;
  let added = [], skipped = [];

  newRoutes.forEach((r) => {
    if (registeredRoutes.some(rt => rt.method === r.method && rt.path === r.path)) {
      skipped.push(r);
    } else {
      registeredRoutes.push(r);
      added.push(r);
    }
  });

  saveRoutes(registeredRoutes);
  console.log("✅ Added Routes:", added);
  console.log("⚠️ Skipped Routes:", skipped);

  res.json({ message: "Route registration completed", added, skipped });
});

// ============================
// Global Proxy Handler
// ============================
app.use(async (req, res) => {
  registeredRoutes = loadRoutes();

  const { method, path: reqPath } = req;
  let matchedRoute = null, params = {};

  // Match route including :id params
  for (let route of registeredRoutes) {
    if (route.method !== method) continue;
    const matcher = match(route.path, { decode: decodeURIComponent });
    const matched = matcher(reqPath);
    if (matched) {
      matchedRoute = route;
      params = matched.params;
      break;
    }
  }

  if (!matchedRoute) return res.status(404).json({ message: "Route not found in gateway" });

  // JWT auth if required
  if (matchedRoute.auth) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Token missing" });
    const token = authHeader.split(" ")[1];
    try { jwt.verify(token, process.env.SECRET_KEY); }
    catch (e) { return res.status(403).json({ message: "Invalid token" }); }
  }

  // Replace params in target URL
  let targetURL = matchedRoute.target;
  for (let key in params) targetURL = targetURL.replace(`:${key}`, params[key]);

  try {
    // Only forward necessary headers to avoid backend abort
    const forwardHeaders = {
      authorization: req.headers.authorization,
      "content-type": req.headers["content-type"] || "application/json",
    };

    const response = await axios({
      method: req.method,
      url: targetURL,
      headers: forwardHeaders,
      data: req.body,
      timeout: 15000, // 15s timeout
    });

    res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Proxy Error:", err.message);
    res.status(500).json({ message: "Error forwarding request", error: err.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Gateway running on port ${PORT}`));
