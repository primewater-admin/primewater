const express = require("express");
const helmet = require("helmet");
const crypto = require("crypto");

const app = express();

app.use(helmet());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const sessions = new Set();
const orders = [];
let nextId = 1;

const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[c]);

function isAdmin(req) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)pw_session=([^;]+)/)?.[1];
  return token && sessions.has(token);
}

function protect(req, res, next) {
  if (!isAdmin(req)) return res.redirect("/login");
  next();
}

app.get("/api/status", (req, res) => {
  res.json({
    project: "PRIME WATER",
    status: "Server ishlayapti",
    success: true
  });
});

app.get("/", (req, res) => {
  res.send(
    <h1>PRIME WATER</h1>
    <h2>Xush kelibsiz!</h2>
    <a href="/login">Admin panel</a>
  );
});

app.get("/login", (req, res) => {
  res.send(
    <h1>PRIME WATER</h1>
    <h2>Admin tizimiga kirish</h2>
    <form method="POST" action="/login">
      <input name="username" placeholder="Login" required>
      <br><br>
      <input name="password" type="password"
        placeholder="Parol" required>
      <br><br>
      <button type="submit">Kirish</button>
    </form>
  );
});

app.post("/login", (req, res) => {
  const username = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    return res.status(503).send(
      "Admin login va parolini Render Environment'da sozlang."
    );
  }

  if (
    req.body.username !== username ||
    req.body.password !== password
  ) {
    return res.status(401).send(
      'Login yoki parol xato. <a href="/login">Qayta urinish</a>'
    );
  }

  const token = crypto.randomBytes(32).toString("hex");
  sessions.add(token);

  res.setHeader("Set-Cookie",
    pw_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800 +
    (process.env.NODE_ENV === "production" ? "; Secure" : "")
  );

  res.redirect("/admin");
});

app.get("/admin", protect, (req, res) => {
  const rows = orders.map(order => 
    <tr>
      <td>${order.id}</td>
      <td>${escapeHTML(order.name)}</td>
      <td>${escapeHTML(order.phone)}</td>
      <td>${escapeHTML(order.address)}</td>
      <td>${escapeHTML(order.product)}</td>
      <td>${escapeHTML(order.status)}</td>
      <td>
        <form method="POST"
          action="/admin/orders/${order.id}/status">
          <select name="status">
            <option>Yangi</option>
            <option>Qabul qilindi</option>
            <option>Yetkazilmoqda</option>
            <option>Yakunlandi</option>
          </select>
          <button>Saqlash</button>
        </form>
      </td>
    </tr>
  ).join("");

  res.send(
    <h1>PRIME WATER — Admin panel</h1>
    <p>Buyurtmalar soni: ${orders.length}</p>
    <h2>Yangi buyurtma qo'shish</h2>
    <form method="POST" action="/admin/orders">
      <input name="name" placeholder="Mijoz ismi" required>
      <input name="phone" placeholder="Telefon" required>
      <input name="address" placeholder="Manzil" required>
      <input name="product" placeholder="Mahsulot" required>
      <button>Buyurtma qo'shish</button>
    </form>
    <h2>Buyurtmalar</h2>
    <table border="1" cellpadding="8">
      <tr>
        <th>ID</th><th>Ism</th><th>Telefon</th>
        <th>Manzil</th><th>Mahsulot</th>
        <th>Holat</th><th>Boshqarish</th>
      </tr>
      ${rows}
    </table>
    <br><a href="/logout">Chiqish</a>
  );
});

app.post("/admin/orders", protect, (req, res) => {
  const { name, phone, address, product } = req.body;

  if (![name, phone, address, product].every(
    value => typeof value === "string" && value.trim()
  )) {
    return res.status(400).send("Ma'lumotlarni to'liq kiriting.");
  }
  orders.push({
    id: nextId++,
    name: name.trim(),
    phone: phone.trim(),
    address: address.trim(),
    product: product.trim(),
    status: "Yangi"
  });

  res.redirect("/admin");
});

app.post("/admin/orders/:id/status", protect, (req, res) => {
  const order = orders.find(o => o.id === Number(req.params.id));
  const allowed = [
    "Yangi", "Qabul qilindi",
    "Yetkazilmoqda", "Yakunlandi"
  ];

  if (!order || !allowed.includes(req.body.status)) {
    return res.status(400).send("Noto'g'ri buyurtma yoki holat.");
  }

  order.status = req.body.status;
  res.redirect("/admin");
});

app.get("/logout", (req, res) => {
  const token = req.headers.cookie?.match(/(?:^|;\s*)pw_session=([^;]+)/)?.[1];
  if (token) sessions.delete(token);

  res.setHeader("Set-Cookie",
    "pw_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
  );
  res.redirect("/login");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("PRIME WATER server ishga tushdi");
});
