const express = require("express");
const cors = require("cors");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const safeName = Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, safeName);
  }
});

const upload = multer({ storage: storage });

const DATA_FILE = path.join(__dirname, "documents.json");
function loadDocuments() {
  if (fs.existsSync(DATA_FILE)) {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  }
  return [];
}

function saveDocuments() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(documents, null, 2));
}

let documents = loadDocuments();

function extractTitle(text, originalName) {
  const lines = text
    .split("\n")
    .map(line => line.trim())
    .filter(line => line.length > 0);

  return lines.length > 0 ? lines[0] : path.parse(originalName).name;
}

function classifyText(text) {
  const categories = {
    Technology: ["cloud", "software", "computer", "database", "network", "programming"],
    Education: ["student", "school", "university", "course", "learning", "teacher"],
    Health: ["doctor", "medicine", "patient", "health", "disease", "treatment"],
    Business: ["business", "company", "market", "finance", "sales", "management"]
  };

  const lowerText = text.toLowerCase();
  let bestCategory = "Other";
  let maxScore = 0;

  for (const category in categories) {
    let score = 0;

    categories[category].forEach(keyword => {
      if (lowerText.includes(keyword)) {
        score++;
      }
    });

    if (score > maxScore) {
      maxScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

app.post("/upload", upload.single("document"), async (req, res) => {
  try {
    const startTime = Date.now();

    const file = req.file;
    const ext = path.extname(file.originalname).toLowerCase();

    let text = "";

    if (ext === ".pdf") {
      const dataBuffer = fs.readFileSync(file.path);
      const pdfData = await pdfParse(dataBuffer);
      text = pdfData.text;
    } else if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: file.path });
      text = result.value;
    } else {
      return res.status(400).json({ message: "Only PDF and DOCX files are allowed." });
    }

    const title = extractTitle(text, file.originalname);
    const category = classifyText(text);
        
    const document = {
      id: Date.now(),
      fileName: file.originalname,
      title,
      type: ext,
      size: file.size,
      text,
      category,
      uploadTime: new Date(),
      processingTime: Date.now() - startTime
    };

    documents.push(document);
    saveDocuments();

    res.json({
      message: "Document uploaded successfully",
      document
    });
  } catch (error) {
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
});

app.get("/documents", (req, res) => {
  res.json(documents);
});

app.get("/sort", (req, res) => {
  const startTime = Date.now();

  const sortedDocuments = [...documents].sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  res.json({
    time: Date.now() - startTime,
    documents: sortedDocuments
  });
});

app.get("/search", (req, res) => {
  const startTime = Date.now();
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ message: "Search query is required." });
  }

  const lowerQuery = query.toLowerCase();

  const results = documents
    .filter(doc => doc.text.toLowerCase().includes(lowerQuery))
    .map(doc => ({
      ...doc,
      highlightedText: doc.text.replace(
        new RegExp(query, "gi"),
        match => `<mark>${match}</mark>`
      )
    }));

  res.json({
    searchQuery: query,
    time: Date.now() - startTime,
    results
  });
});

app.get("/classify", (req, res) => {
  const startTime = Date.now();

  documents = documents.map(doc => ({
    ...doc,
    category: classifyText(doc.text)
  }));
saveDocuments();
  res.json({
    time: Date.now() - startTime,
    documents
  });
});

app.get("/statistics", (req, res) => {
  const totalSize = documents.reduce((sum, doc) => sum + doc.size, 0);

  res.json({
    numberOfDocuments: documents.length,
    totalSizeInBytes: totalSize,
    totalSizeInKB: (totalSize / 1024).toFixed(2)
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});