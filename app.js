import express from "express";
import cookieParser from "cookie-parser"
import cors from "cors"
import mongoose from "mongoose";

const app = express()
app.use(cookieParser());
app.use(express.urlencoded({extended: true}));
app.use(express.json());

app.use(cors({
    origin: ["http://localhost:3000", "http://localhost:5500", "http://localhost:5174"],
    credentials: true,
    methods: ["POST", "GET", "PATCH", "DELETE", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

app.get("/", (req, res) => {
    res.send("User Microservice Working...")
})

app.get("/mongo", (req, res) => {
    if (mongoose.connection.readyState === 1) {
        return res.send("MongoDB Connected");
    }

    return res.status(500).send("MongoDB Not Connected");
});

//route import 
import ProfileRouter from "./src/routes/profile.route.js"

// route declartion
app.use("/api/v1/profile", ProfileRouter);

export { app }