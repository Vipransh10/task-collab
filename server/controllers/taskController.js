const Task = require("../models/Task");
const Project = require("../models/Project");

const ensureMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const isMember = project.members.some((m) => m.toString() === userId.toString());
  return isMember ? project : false;
};

// @route POST /api/tasks
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, project, assignedTo } = req.body;

    if (!title || !project) {
      return res.status(400).json({ message: "Title and project are required" });
    }

    const projectDoc = await ensureMember(project, req.user._id);
    if (!projectDoc) return res.status(403).json({ message: "Not authorized for this project" });

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
    });

    const populated = await task.populate([
      { path: "assignedTo", select: "name email" },
      { path: "createdBy", select: "name email" },
    ]);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route GET /api/tasks?project=<id>&status=<status>&assignedTo=me
const getTasks = async (req, res) => {
  try {
    const { project, status, assignedTo } = req.query;
    if (!project) return res.status(400).json({ message: "project query param is required" });

    const projectDoc = await ensureMember(project, req.user._id);
    if (!projectDoc) return res.status(403).json({ message: "Not authorized for this project" });

    const filter = { project };
    if (status) filter.status = status;
    if (assignedTo === "me") filter.assignedTo = req.user._id;
    else if (assignedTo) filter.assignedTo = assignedTo;

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const projectDoc = await ensureMember(task.project, req.user._id);
    if (!projectDoc) return res.status(403).json({ message: "Not authorized for this project" });

    const fields = ["title", "description", "status", "priority", "dueDate", "assignedTo"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) task[f] = req.body[f];
    });

    await task.save();

    const populated = await task.populate([
      { path: "assignedTo", select: "name email" },
      { path: "createdBy", select: "name email" },
    ]);

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @route DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const projectDoc = await ensureMember(task.project, req.user._id);
    if (!projectDoc) return res.status(403).json({ message: "Not authorized for this project" });

    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { createTask, getTasks, updateTask, deleteTask };
