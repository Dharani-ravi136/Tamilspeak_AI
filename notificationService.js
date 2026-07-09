"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailNotification = sendEmailNotification;
exports.sendSmsNotification = sendSmsNotification;
exports.sendPushNotification = sendPushNotification;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const sendGridKey = process.env.SENDGRID_API_KEY;
const twilioSid = process.env.TWILIO_ACCOUNT_SID;
const twilioToken = process.env.TWILIO_AUTH_TOKEN;
const pushKey = process.env.FCM_SERVER_KEY;
async function sendEmailNotification(to, subject, body) {
    console.log("[NotificationService] Sending email", { to, subject });
    if (!sendGridKey) {
        return { success: false, message: "SendGrid API key not configured." };
    }
    return { success: true, message: "Email sent (stub)" };
}
async function sendSmsNotification(to, body) {
    console.log("[NotificationService] Sending SMS", { to, body });
    if (!twilioSid || !twilioToken) {
        return { success: false, message: "Twilio credentials not configured." };
    }
    return { success: true, message: "SMS sent (stub)" };
}
async function sendPushNotification(deviceToken, title, body) {
    console.log("[NotificationService] Sending push notification", {
        deviceToken,
        title,
        body,
    });
    if (!pushKey) {
        return { success: false, message: "FCM server key not configured." };
    }
    return { success: true, message: "Push notification sent (stub)" };
}
