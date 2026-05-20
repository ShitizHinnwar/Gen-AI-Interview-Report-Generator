const express = require('express');
const authRouter = require('./routes/auth.routes');
const app = express();
const cookieParser = require('cookie-parser');
const cors = require('cors');
const interviewRouter = require("./routes/interview.routes")

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: 'https://gen-ai-interview-report-generator-woad.vercel.app/login',
    credentials: true
}));

app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter)


module.exports = app;
