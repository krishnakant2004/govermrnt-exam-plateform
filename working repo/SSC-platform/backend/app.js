import express from "express";
import cors from "cors";
import pool from "./src/config/db-config.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


app.get("/students", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM student_profiles");
    res.status(200).json({
      message: "Student details fetched successfully",
      data: result.rows,
    });
  } catch (err) {
    console.error("Error fetching student details:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


export default app;
