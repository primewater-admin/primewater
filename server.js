const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;

app.get("/api/status", (req, res) => {
  res.json({
    project: "PRIME WATER",
    status: "Server ishlayapti",
    success: true
  });
});

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="uz">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>PRIME WATER</title>
    </head>
    <body style="font-family:Arial;text-align:center;padding:40px">
      <h1>PRIME WATER</h1>
      <h2>Admin panel</h2>
      <p>Xush kelibsiz!</p>
      <p>Server ishlayapti</p>
    </body>
    </html>
 ` );
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("PRIME WATER server ishga tushdi");
});
