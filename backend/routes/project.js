import express from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();


// CREATE PROJECT
router.post("/", verifyToken, async (req, res) => {

  try {

    const project = new Project(req.body);

    await project.save();

    res.json(project);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Project creation failed"
    });
  }
});


// GET PROJECTS
router.get("/", verifyToken, async (req, res) => {

  try {

    // ADMIN -> SEE ALL PROJECTS

    if (
      req.user.role === "admin" ||
      req.user.role === "lead"
    ) {

      const projects = await Project.find();

      return res.json(projects);
    }

    // USER -> SEE ONLY ASSIGNED PROJECTS

    const tasks = await Task.find({
      assignedTo: req.user.id
    });

    // GET PROJECT IDS

    const projectIds = tasks.map(
      (task) => task.projectId
    );

    // REMOVE DUPLICATES

    const uniqueProjectIds = [...new Set(projectIds)];

    // FIND PROJECTS

    const projects = await Project.find({
      _id: { $in: uniqueProjectIds }
    });

    res.json(projects);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Failed to fetch projects"
    });
  }
});


// DELETE PROJECT
router.delete("/:id", verifyToken, async (req, res) => {

  try {

    await Project.findByIdAndDelete(req.params.id);

    res.json({
      message: "Project deleted"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Delete failed"
    });
  }
});

export default router;