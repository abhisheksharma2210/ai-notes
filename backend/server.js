require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const limiter = require("./middleware/limiter");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }), express.json(), limiter);

app.use("/", require("./routes/authRoutes"));
app.use("/notes", require("./routes/noteRoutes"));

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log("Server on " + PORT)));