// server.js
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static("public")); // folder untuk index.html

// =============================
//  DATA PENYIMPANAN SENSOR IR
// =============================
let irData = { raw: 0, distance: 0 };

// =============================
//  ENDPOINT UNTUK IR SENSOR
// =============================

// ESP32 ngirim data ke sini
app.post("/ir", (req, res) => {
  irData = req.body;
  console.log("IR Data:", irData);
  res.sendStatus(200);
});

// Frontend / web ambil data dari sini
app.get("/ir", (req, res) => {
  res.json(irData);
});

// =============================
//  RUN SERVER
// =============================
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
