"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Notification_1 = __importDefault(require("../models/Notification"));
const notificationService_1 = require("../services/notificationService");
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
router.get("/", verifyToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Invalid token." });
        }
        const notifications = await Notification_1.default.find({
            userId: new mongoose_1.Types.ObjectId(userId),
        }).sort({ createdAt: -1 });
        res.json({ notifications });
    }
    catch (error) {
        res.status(500).json({ message: "Unable to load notifications.", error });
    }
});
router.post("/send-email", async (req, res) => {
    try {
        const { to, subject, body } = req.body;
        const result = await (0, notificationService_1.sendEmailNotification)(to, subject, body);
        const io = req.app.get("io");
        if (io) {
            io.emit("notification", { title: subject, message: body, type: "info" });
        }
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: "Email send failed.", error });
    }
});
router.post("/send-sms", async (req, res) => {
    try {
        const { to, body } = req.body;
        const result = await (0, notificationService_1.sendSmsNotification)(to, body);
        const io = req.app.get("io");
        if (io) {
            io.emit("notification", {
                title: "SMS reminder",
                message: body,
                type: "reminder",
            });
        }
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: "SMS send failed.", error });
    }
});
router.post("/send-push", async (req, res) => {
    try {
        const { deviceToken, title, body } = req.body;
        const result = await (0, notificationService_1.sendPushNotification)(deviceToken, title, body);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: "Push notification failed.", error });
    }
});
exports.default = router;
