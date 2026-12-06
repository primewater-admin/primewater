const express = require("express");
const helmet = require("helmet");

const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

app.get("/api/status", (req, res) => {
  res.json({
    project: "PRIME WATER",
    status: "Server ishlayapti",
    success: true
  });
});

app.get("/", (req, res) => {
  res.send( `
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PRIME WATER</title>
</head>
<body style="text-align:center;font-family:Arial">
  <h1>PRIME WATER</h1>
  <h2>Xush kelibsiz!</h2>
  <a href="/admin">Admin panel</a>
</body>
</html>`);
});
app.get("/admin", (req, res) => {
  res.send( `
    <html lang="uz">
      <head>
        <meta charset="UTF-8">
        <title>PRIME WATER Admin</title>
      </head>
      <body style="font-family:Arial;text-align:center">
        <h1>PRIME WATER</h1>
        <h2>Admin panel</h2>
        <p>Xush kelibsiz!</p>
      </body>
     </html>`);
 `);
});
app.listen(PORT, "0.0.0.0", () => {
  console.log("PRIME WATER server ishga tushdi");
});
