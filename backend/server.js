require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const limiter = require("./middleware/limiter");

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://vercel.app",
      /\.vercel\.app$/
    ],
    credentials: true
  }),
  express.json(),
  limiter
);

app.use("/", require("./routes/authRoutes"));
app.use("/notes", require("./routes/noteRoutes"));

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log("Server on " + PORT)));
