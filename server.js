const express = require("express");
const helmet = require("helmet");

const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.static("public"));

app.get("/api/status", (req, res) => {
  res.json({
    project: "PRIME WATER",
    status: "Server ishlayapti",
    success: true
  });
});

const PORT = process.env.PORT || 3000;       
  app.get("/", (req, res) => {
    res.send(`
    <html>
      <head>
        <title>PRIME WATER</title>
      </head>
      <body style="text-align:center; font-family:Arial">
        <h1>PRIME WATER</h1>
        <h2>Xush kelibsiz!</h2>
        <a href="/admin">Admin panel</a>
      </body>
        </html>
     `);      
  );
});

app.listen(PORT, "0.0.0.0", () => {
  console.log('PRIME WATER server ishga tushdi');
});
