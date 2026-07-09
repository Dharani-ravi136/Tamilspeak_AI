"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const auth_1 = __importDefault(require("./routes/auth"));
const learning_1 = __importDefault(require("./routes/learning"));
const tasks_1 = __importDefault(require("./routes/tasks"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const challenges_1 = __importDefault(require("./routes/challenges"));
const leaderboard_1 = __importDefault(require("./routes/leaderboard"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/tamilai";
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use("/api/auth", auth_1.default);
app.use("/api/learning", learning_1.default);
app.use("/api/tasks", tasks_1.default);
app.use("/api/notifications", notifications_1.default);
app.use("/api/challenges", challenges_1.default);
app.use("/api/leaderboard", leaderboard_1.default);
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "TamilAI backend" });
});
const httpServer = http_1.default.createServer(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: "*",
    },
});
app.set("io", io);
io.on("connection", (socket) => {
    console.log("Socket connected", socket.id);
    socket.on("joinRoom", (room) => {
        socket.join(room);
    });
    socket.on("disconnect", () => {
        console.log("Socket disconnected", socket.id);
    });
});
mongoose_1.default
    .connect(mongoUri)
    .then(() => {
    console.log("Connected to MongoDB");
    httpServer.listen(port, () => {
        console.log(`Server listening on http://localhost:${port}`);
    });
})
    .catch((error) => {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
});
