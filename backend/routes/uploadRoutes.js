const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const protect = require("../middleware/authMiddleware");

const router = express.Router();
const uploadDirectory = path.resolve(__dirname, "../media/uploads");
const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};
const acceptedExtensions = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "application/pdf": [".pdf"],
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const extension = allowedTypes[file.mimetype];
    if (!extension || !acceptedExtensions[file.mimetype].includes(path.extname(file.originalname).toLowerCase())) {
      return callback(new Error("Upload a JPG, PNG, WEBP, GIF, or PDF file with a matching extension."));
    }
    callback(null, true);
  },
});

function hasValidSignature(file) {
  const bytes = file.buffer;
  switch (file.mimetype) {
    case "image/jpeg": return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png": return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "image/webp": return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
    case "image/gif": return ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6));
    case "application/pdf": return bytes.toString("ascii", 0, 5) === "%PDF-";
    default: return false;
  }
}

router.post("/", protect, (req, res) => {
  upload.single("file")(req, res, async (error) => {
    if (error) {
      const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: error.message });
    }
    if (!req.file) return res.status(400).json({ message: "Choose a file to upload." });

    const maxSize = req.file.mimetype === "application/pdf" ? 15 * 1024 * 1024 : 8 * 1024 * 1024;
    if (req.file.size > maxSize) return res.status(413).json({ message: "Images must be 8 MB or smaller. PDFs can be up to 15 MB." });
    if (!hasValidSignature(req.file)) return res.status(400).json({ message: "The file contents do not match the selected file type." });

    try {
      await fs.promises.mkdir(uploadDirectory, { recursive: true });
      const extension = allowedTypes[req.file.mimetype];
      const filename = `${crypto.randomUUID()}${extension}`;
      await fs.promises.writeFile(path.join(uploadDirectory, filename), req.file.buffer, { flag: "wx" });
      res.status(201).json({
        url: `/media/uploads/${filename}`,
        filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
      });
    } catch {
      res.status(500).json({ message: "Unable to store the uploaded file." });
    }
  });
});

module.exports = router;
