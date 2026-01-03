import express from "express";
import { login, signup } from "../controller/authController.js";

const router = express.Router();

// Sample user route
router.post("/register", signup);
router.post("/login", login);

export default router;
