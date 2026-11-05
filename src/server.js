require("dotenv").config();
import express from "express";
import configCORS from "./config/cors";
import cookieParser from "cookie-parser";
const path = require("path");

// Routers
import authApi from "./router/authApi";
import ApiUPload from "./router/fileApi";
import ApiPost from "./router/postApi";
import ApiContact from "./router/contactApi";
import LarkApi from "./router/larkApi.js";

const app = express();

// ==========================================
// 2. CÁC CẤU HÌNH MIDDLEWARE & FILE TĨNH THÔNG THƯỜNG
// ==========================================
configCORS(app);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  "/api/upload",
  express.static(
    process.env.UPLOAD_PATH || path.join(__dirname, "..", "upload"),
  ),
);

// ==========================================
// 3. KHAI BÁO CÁC ROUTER HỆ THỐNG
// ==========================================
authApi(app);
ApiUPload(app);
ApiPost(app);
ApiContact(app);
LarkApi(app);

// ==========================================
// 4. KHỞI CHẠY SERVER
// ==========================================
const PORT = process.env.PORT || 8082;
app.listen(PORT, () => {
  console.log(`🚀 app running on port ${PORT}`);
});
