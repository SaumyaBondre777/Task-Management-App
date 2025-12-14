import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Task from "./task.model.js"; // Importing your existing model

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "";

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Could not connect to MongoDB", err));

// Local Task definition removed to avoid conflict

app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    console.error("Could not fetch tasks", err);
    res.status(500).json({ error: "Could not fetch tasks" });
  }
});
app.get("/tasks/categories", async (req, res) => {
  try {
    const categories = await Task.distinct("category");
    res.json(categories);
  } catch (err) {
    console.error("Could not fetch categories", err);
    res.status(500).json({ error: "Could not fetch categories" });
  }
});


app.post("/tasks", async (req, res) => {
  try {
    console.log("Received POST /tasks body:", req.body);
    // Now using the imported Task model to create
    const newTask = await Task.create(req.body); 
    res.json(newTask);
  } catch (err) {
    console.error("Error creating task", err);
    res.status(500).json({ error: "Could not create task" });
  }
});


app.put("/tasks/:id", async (req, res) => {
  try {
    const taskId = req.params.id;
    const updatedTask = await Task.findByIdAndUpdate(taskId, req.body, {
      new: true, // Return the updated document
      runValidators: true, // Ensure updates follow schema rules
    });
    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(updatedTask);
  } catch (err) {
    console.error("Error updating task", err);
    res.status(500).json({ error: "Could not update task" });
  }
});

app.delete("/tasks/:id", async (req, res) => {
  try {
    const taskId = req.params.id;
    const deletedTask = await Task.findByIdAndDelete(taskId);
    if (!deletedTask) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(deletedTask);
  } catch (err) {
    console.error("Error deleting task", err);
    res.status(500).json({ error: "Could not delete task" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});