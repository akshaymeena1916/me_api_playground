import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import profileRoutes from "./routes/profileRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

// use the route
app.use("/api/profile", profileRoutes);

// 👇 This line starts your server on port 5000
app.listen(5000, () => console.log("✅ Server running on port 5000"));
