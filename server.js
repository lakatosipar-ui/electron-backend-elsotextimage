const express = require("express");
const fs = require("fs");
const bcrypt = require("bcrypt");
const multer = require("multer");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(cors());
app.use("/images", express.static("images"));

const dataFile = "./data.json";
let data = JSON.parse(fs.readFileSync(dataFile));

const storage = multer.diskStorage({
  destination: "./images",
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// LOGIN
app.post("/login", async (req, res) => {
  const { password } = req.body;
  const match = await bcrypt.compare(password, data.password);
  if (!match) return res.status(403).json({ success: false, message: "Wrong password" });
  res.json({ success: true });
});

// LOAD DATA
app.get("/load", (req, res) => {
  res.json({ text: data.text, images: data.images });
});

// SAVE TEXT
app.post("/save", (req, res) => {
  data.text = req.body.text;
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  res.json({ success: true });
});

// UPLOAD IMAGE
app.post("/uploadImage", upload.single("image"), (req, res) => {
  const filePath = "/images/" + req.file.filename;
  data.images.push(filePath);
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  res.json({ success: true, path: filePath });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Server running on port " + port));
