"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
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
router.get("/progress", verifyToken, (_req, res) => {
    res.json({
        level: "Beginner",
        lessonsCompleted: 12,
        streakDays: 8,
        pronunciationScore: 84,
        learnedWords: 74,
    });
});
router.get("/challenges", verifyToken, (_req, res) => {
    res.json([
        { id: "challenge-1", title: "Balloon Pop Quiz", status: "Ready" },
        { id: "challenge-2", title: "Fill in the Blank", status: "Locked" },
        { id: "challenge-3", title: "Roleplay Sprint", status: "Locked" },
    ]);
});
router.post("/progress", verifyToken, (req, res) => {
    const updates = req.body;
    res.json({ message: "Progress updated.", updates });
});
router.get("/certificate", verifyToken, (_req, res) => {
    res.json({
        certificateId: "CERT-2026-0001",
        title: "Tamil Basics",
        issuedOn: new Date().toISOString(),
    });
});
exports.default = router;
