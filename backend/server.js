require("dotenv").config({
  path: require("path").resolve(__dirname, ".env"),
});


const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");



const app = express();

app.use(cors());
app.use(express.json());

app.use("/media/uploads", express.static(path.resolve(__dirname, "media/uploads"), { maxAge: "1d" }));
// Existing portfolio images remain source assets; new uploads are stored on disk separately.
app.use("/media", express.static(path.resolve(__dirname, "../frontend/src/assets")));

app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/contacts", require("./routes/contactRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/education", require("./routes/educationRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/experience", require("./routes/experienceRoutes"));
app.use("/api/skills", require("./routes/skillRoutes"));
app.use("/api/services", require("./routes/serviceRoutes"));
app.use("/api/exploring", require("./routes/exploringRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/uploads", require("./routes/uploadRoutes"));



app.get("/", (req, res) => {
  res.send("Portfolio API is running");
});

const start = async () => {
  await connectDB();
  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
};

if (require.main === module) start();

module.exports = app;
