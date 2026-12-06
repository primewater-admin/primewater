const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const sessions = new Set();
const orders = [];
const clients = [];
const payments = [];
const rooms = [
  { id: 1, name: "1-xona", status: "Bo‘sh" },
  { id: 2, name: "2-xona", status: "Bo‘sh" },
  { id: 3, name: "3-xona", status: "Bo‘sh" }
];

function auth(req, res, next) {
  const token = req.headers.cookie?.match(/pw_session=([^;]+)/)?.[1];
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Avval tizimga kiring" });
  }
  next();
}

app.get("/api/status", (req, res) => {
  res.json({
    project: "PRIME WATER",
    status: "Server ishlayapti",
    success: true
  });
});

app.post("/api/login", (req, res) => {
  if (!ADMIN_USER || !ADMIN_PASSWORD) {
    return res.status(503).json({
      error: "Render Environment Variables sozlanmagan"
    });
  }

  const { username, password } = req.body;

  if (username !== ADMIN_USER || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Login yoki parol noto‘g‘ri" });
  }

  const token = crypto.randomBytes(32).toString("hex");
  sessions.add(token);

  res.setHeader("Set-Cookie",
    pw_session=${token}; HttpOnly; SameSite=Lax; Path=/; Secure
  );
  res.json({ success: true });
});

app.post("/api/logout", auth, (req, res) => {
  const token = req.headers.cookie?.match(/pw_session=([^;]+)/)?.[1];
  sessions.delete(token);
  res.setHeader("Set-Cookie",
    "pw_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0; Secure"
  );
  res.json({ success: true });
});

app.get("/api/admin/data", auth, (req, res) => {
  res.json({ orders, clients, payments, rooms });
});

app.post("/api/admin/orders", auth, (req, res) => {
  const { name, phone, service, date, amount } = req.body;
  if (!name  !phone  !service) {
    return res.status(400).json({ error: "Ma’lumotlarni to‘ldiring" });
  }

  const order = {
    id: Date.now(),
    name, phone, service,
    date: date || new Date().toLocaleDateString("uz-UZ"),
    amount: Number(amount) || 0,
    status: "Yangi"
  };

  orders.push(order);
  if (!clients.some(c => c.phone === phone)) {
    clients.push({ name, phone });
  }
  res.json({ success: true, order });
});

app.patch("/api/admin/orders/:id", auth, (req, res) => {
  const order = orders.find(o => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: "Buyurtma topilmadi" });
  order.status = String(req.body.status || order.status);
  res.json({ success: true, order });
});

app.post("/api/admin/payments", auth, (req, res) => {
  const { name, amount, method } = req.body;
  if (!name  !Number(amount)  Number(amount) <= 0) {
    return res.status(400).json({ error: "To‘lov ma’lumotlari noto‘g‘ri" });
  }
  const payment = {
    id: Date.now(),
    name,
    amount: Number(amount),
    method: method || "Naqd",
    date: new Date().toLocaleDateString("uz-UZ")
  };
  payments.push(payment);
  res.json({ success: true, payment });
});

app.patch("/api/admin/rooms/:id", auth, (req, res) => {
  const room = rooms.find(r => r.id === Number(req.params.id));
  if (!room) return res.status(404).json({ error: "Xona topilmadi" });
  room.status = String(req.body.status || room.status);
  res.json({ success: true, room });
});

app.get("/", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>PRIME WATER Admin</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#eef2f7;font-family:Arial;color:#172033}
header{background:#073b68;color:white;padding:22px;text-align:center}
main{max-width:950px;margin:25px auto;padding:15px}
.card{background:white;padding:20px;margin:14px 0;border-radius:12px;box-shadow:0 2px 10px #0001}
input,select,button{padding:12px;margin:6px 0;border:1px solid #ccd5df;border-radius:7px;width:100%;font-size:15px}
button{background:#0879bd;color:white;border:0;cursor:pointer}
button:hover{background:#055b91}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.stat{background:#e4f3ff;padding:18px;border-radius:9px}
table{width:100%;border-collapse:collapse}
td,th{padding:10px;border-bottom:1px solid #ddd;text-align:left}
.hidden{display:none}
.small{font-size:13px;color:#667}
</style>
</head>
<body>
<header><h1>PRIME WATER</h1><div>Admin boshqaruv paneli</div></header>
<main>
<section id="login" class="card">
<h2>Admin kirish</h2>
<input id="username" placeholder="Login">
<input id="password" type="password" placeholder="Parol">
<button onclick="login()">Kirish</button>
<p id="loginMsg"></p>
</section>

<section id="panel" class="hidden">
<div class="card">
<h2>Boshqaruv paneli</h2>
<button onclick="loadData()">Yangilash</button>
<button onclick="logout()">Chiqish</button>
</div>
<div class="grid">
<div class="stat">Buyurtmalar: <b id="orderCount">0</b></div>
<div class="stat">Mijozlar: <b id="clientCount">0</b></div>
<div class="stat">To‘lovlar: <b id="paymentTotal">0</b> so‘m</div>
</div>
<div class="card">
<h3>Yangi buyurtma</h3>
<input id="name" placeholder="Mijoz ismi">
<input id="phone" placeholder="Telefon raqami">
<input id="service" placeholder="Xizmat turi">
<input id="date" type="date">
<input id="amount" type="number" placeholder="Summa (so‘m)">
<button onclick="addOrder()">Buyurtma qo‘shish</button>
</div>
<div class="card">
<h3>Buyurtmalar</h3>
<div id="orders"></div>
</div>
<div class="card">
<h3>Mijozlar</h3>
<div id="clients"></div>
</div>
<div class="card">
<h3>To‘lov qo‘shish</h3>
<input id="payName" placeholder="Mijoz ismi">
<input id="payAmount" type="number" placeholder="To‘lov summasi">
<select id="payMethod"><option>Naqd</option><option>Click</option><option>Bank kartasi</option></select>
<button onclick="addPayment()">To‘lovni saqlash</button>
<div id="payments"></div>
</div>
<div class="card">
<h3>Xonalar</h3>
<div id="rooms"></div>
</div>
</section>
</main>
<script>
const el = id => document.getElementById(id);
async function api(url, options={}) {
  const r = await fetch(url, {
    ...options,
    headers: {"Content-Type":"application/json",...(options.headers||{})}
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Xatolik");
  return data;
}
function safe(s) {
  return String(s ?? "").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
async function login() {
  try {
    await api("/api/login",{method:"POST",body:JSON.stringify({
      username:el("username").value,password:el("password").value
    })});
    el("login").classList.add("hidden");
    el("panel").classList.remove("hidden");
    el("loginMsg").textContent="";
    loadData();
  } catch(e) { el("loginMsg").textContent=e.message; }
}
async function logout() {
  try { await api("/api/logout",{method:"POST"}); } catch(e) {}
  el("panel").classList.add("hidden");
  el("login").classList.remove("hidden");
}
async function loadData() {
  try {
    const d=await api("/api/admin/data");
    el("orderCount").textContent=d.orders.length;
    el("clientCount").textContent=d.clients.length;
    el("paymentTotal").textContent=d.payments.reduce((s,p)=>s+p.amount,0).toLocaleString("uz-UZ");
    el("orders").innerHTML=d.orders.length ? "<table><tr><th>Mijoz</th><th>Xizmat</th><th>Holat</th><th></th></tr>"+d.orders.map(o=>
    "<tr><td>"+safe(o.name)+"<br>"+safe(o.phone)+"</td><td>"+safe(o.service)+"</td><td>"+safe(o.status)+"</td><td><button onclick='finishOrder("+o.id+")'>Bajarildi</button></td></tr>"
    ).join("")+"</table>" : "Hozircha buyurtma yo‘q";
    el("clients").innerHTML=d.clients.map(c=>"<p>"+safe(c.name)+" — "+safe(c.phone)+"</p>").join("") || "Mijoz yo‘q";
    el("payments").innerHTML=d.payments.map(p=>"<p>"+safe(p.name)+" — "+p.amount.toLocaleString("uz-UZ")+" so‘m ("+safe(p.method)+")</p>").join("") || "To‘lov yo‘q";
    el("rooms").innerHTML=d.rooms.map(r=>
      "<p>"+safe(r.name)+" — <b>"+safe(r.status)+"</b> <button onclick='roomStatus("+r.id+",\\"Band\\")'>Band</button> <button onclick='roomStatus("+r.id+",\\"Bo‘sh\\")'>Bo‘sh</button></p>"
    ).join("");
  } catch(e) { alert(e.message); logout(); }
}
async function addOrder() {
  try {
    await api("/api/admin/orders",{method:"POST",body:JSON.stringify({
      name:el("name").value,phone:el("phone").value,
      service:el("service").value,date:el("date").value,
      amount:el("amount").value
    })});
    ["name","phone","service","date","amount"].forEach(id=>el(id).value="");
    loadData();
  } catch(e) { alert(e.message); }
}
async function finishOrder(id) {
  try {
    await api("/api/admin/orders/" + id, {
      method: "PATCH",
      body: JSON.stringify({ status: "Bajarildi" })
    });
    loadData();
  } catch (e) {
    alert(e.message);
  }
}
async function addPayment() {
  try {
    await api("/api/admin/payments",{method:"POST",body:JSON.stringify({
      name:el("payName").value,amount:el("payAmount").value,method:el("payMethod").value
    })});
    el("payName").value="";el("payAmount").value="";loadData();
  } catch(e){alert(e.message);}
}
async function roomStatus(id,status) {
  try { await api("/api/admin/rooms/"+id,{method:"PATCH",body:JSON.stringify({status})});loadData(); }
  catch(e){alert(e.message);}
}
</script>
</body>
</html>`);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("PRIME WATER server ishga tushdi");
});
