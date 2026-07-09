"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Task_1 = __importDefault(require("../models/Task"));
const TaskAssignment_1 = __importDefault(require("../models/TaskAssignment"));
const mongoose_1 = require("mongoose");
const router = (0, express_1.Router)();
const jwtSecret = process.env.JWT_SECRET || "tamilai-secret";
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: "Missing authorization header." });
    }
    const token = authHeader.replace("Bearer ", "");
    try {
        const payload = jsonwebtoken_1.default.verify(token, jwtSecret);
        req.user = payload;
        next();
    }
    catch (error) {
        res.status(401).json({ message: "Invalid token." });
    }
};
const defaultTasks = [
    {
        title: "Learn 5 Tamil vowels",
        description: "Review Uyir Ezhuthukkal and sound each vowel aloud.",
        category: "Lesson",
        difficulty: "Beginner",
        xpReward: 50,
    },
    {
        title: "Practice 3 Tamil words",
        description: "Speak basic words from daily conversation.",
        category: "Practice",
        difficulty: "Beginner",
        xpReward: 40,
    },
    {
        title: "Complete balloon pop challenge",
        description: "Complete the level 3 Balloon Pop task to unlock XP.",
        category: "Challenge",
        difficulty: "Beginner",
        xpReward: 60,
    },
    {
        title: "Review pronunciation score",
        description: "Check weak areas and repeat the tough sounds.",
        category: "Assessment",
        difficulty: "Beginner",
        xpReward: 30,
    },
];
const createAssignment = async (userId, task) => {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 1);
    return TaskAssignment_1.default.create({ userId, taskId: task._id, dueDate });
};
router.get("/", verifyToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Invalid token." });
        }
        const tasks = await Task_1.default.find();
        if (!tasks.length) {
            await Task_1.default.insertMany(defaultTasks);
        }
        const assignments = await TaskAssignment_1.default.find({
            userId: new mongoose_1.Types.ObjectId(userId),
        }).populate("taskId");
        if (!assignments.length) {
            const seededTasks = await Task_1.default.find().limit(4);
            const created = await Promise.all(seededTasks.map((task) => createAssignment(new mongoose_1.Types.ObjectId(userId), task)));
            return res.json({ assignments: created, tasks: seededTasks });
        }
        res.json({ assignments, tasks });
    }
    catch (error) {
        res.status(500).json({ message: "Unable to load tasks.", error });
    }
});
router.post("/:taskId/complete", verifyToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Invalid token." });
        }
        const { taskId } = req.params;
        const assignment = await TaskAssignment_1.default.findOne({
            userId: new mongoose_1.Types.ObjectId(userId),
            taskId: new mongoose_1.Types.ObjectId(taskId),
        }).populate("taskId");
        if (!assignment) {
            return res.status(404).json({ message: "Task assignment not found." });
        }
        assignment.completed = true;
        await assignment.save();
        res.json({ message: "Task completed.", assignment });
    }
    catch (error) {
        res.status(500).json({ message: "Unable to complete task.", error });
    }
});
// Complete a task assignment based on a challenge id.
// Currently maps:
// - challengeId: "balloon-pop" -> seeded Task title "Complete balloon pop challenge"
router.post("/complete-by-challenge/:challengeId", verifyToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Invalid token." });
        }
        const { challengeId } = req.params;
        const challengeToTaskTitle = {
            "balloon-pop": "Complete balloon pop challenge",
        };
        const taskTitle = challengeToTaskTitle[challengeId];
        if (!taskTitle) {
            return res
                .status(400)
                .json({ message: `Unsupported challengeId: ${challengeId}` });
        }
        // Ensure tasks exist (same behavior as GET /)
        const tasksCount = await Task_1.default.countDocuments({});
        if (tasksCount === 0) {
            await Task_1.default.insertMany(defaultTasks);
        }
        const task = await Task_1.default.findOne({ title: taskTitle });
        if (!task) {
            return res
                .status(404)
                .json({ message: `Task not found for title: ${taskTitle}` });
        }
        const assignment = await TaskAssignment_1.default.findOne({
            userId: new mongoose_1.Types.ObjectId(userId),
            taskId: task._id,
        }).populate("taskId");
        if (!assignment) {
            return res.status(404).json({ message: "Task assignment not found." });
        }
        assignment.completed = true;
        await assignment.save();
        res.json({ message: "Task completed by challenge.", assignment });
    }
    catch (error) {
        res.status(500).json({ message: "Unable to complete task.", error });
    }
});
exports.default = router;
