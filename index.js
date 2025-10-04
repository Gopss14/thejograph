const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"))); // serve frontend files

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/thejo", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on("error", console.error.bind(console, "❌ MongoDB connection error:"));
db.once("open", () => console.log("✅ MongoDB connected"));

// ✅ Schema for OTDR data
const eventSchema = new mongoose.Schema(
    {
        "Distance (km)": Number,
        "Loss (dB)": Number,
    },
    {
        collection: "thejo01",
    }
);

const OTDRData = mongoose.model("OTDRData", eventSchema, "otdr"); // specify collection name

// 📌 API: Fetch all OTDR data
app.get("/api/events", async (req, res) => {
    try {
        const events = await OTDRData.find({});
        // Map fields to expected names for frontend
        const mapped = events.map((e) => ({
            distance: e["Distance (km)"],
            loss: e["Loss (dB)"],
        }));
        res.json(mapped);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "expert.html"));
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});