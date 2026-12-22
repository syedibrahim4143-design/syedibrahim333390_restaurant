const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY;
if (!ADMIN_KEY) console.warn("NOTICE: Set ADMIN_KEY environment variable before using admin endpoints outside local testing.");

const db = new Database(path.join(__dirname, "restaurant.db"));
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    items_json TEXT NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Received',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const menu = [
  {id:1,name:"Royal Chicken Biryani",price:249},
  {id:2,name:"Smoky Grilled Platter",price:329},
  {id:3,name:"Creamy Pasta",price:219},
  {id:4,name:"Golden French Fries",price:99},
  {id:5,name:"Chocolate Lava Cake",price:149},
  {id:6,name:"Fresh Lime Cooler",price:79}
];
app.use(express.json({limit:"20kb"}));
app.use(express.static(path.join(__dirname)));

const cleanText=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
app.post("/api/orders",(req,res)=>{
  const customerName=cleanText(req.body.customerName,80),phone=cleanText(req.body.phone,20),address=cleanText(req.body.address,300);
  const items=req.body.items;
  if(!customerName||!phone||!address||!Array.isArray(items)||items.length<1||items.length>20) return res.status(400).json({error:"Please enter customer details and valid cart items."});
  let total=0;const verified=[];
  for(const entry of items){
    const item=menu.find(x=>x.id===Number(entry.menuId));const qty=Number(entry.quantity);
    if(!item||!Number.isInteger(qty)||qty<1||qty>25) return res.status(400).json({error:"Invalid menu item or quantity."});
    total+=item.price*qty;verified.push({menuId:item.id,name:item.name,price:item.price,quantity:qty});
  }
  const result=db.prepare("INSERT INTO orders (customer_name,phone,address,items_json,total) VALUES (?,?,?,?,?)").run(customerName,phone,address,JSON.stringify(verified),total);
  res.status(201).json({orderId:result.lastInsertRowid,total});
});
app.post("/api/contact",(req,res)=>{
  const name=cleanText(req.body.name,80),email=cleanText(req.body.email,120),message=cleanText(req.body.message,1000);
  if(!name||!email.includes("@")||!message) return res.status(400).json({error:"Please provide a name, valid email, and message."});
  db.prepare("INSERT INTO messages (name,email,message) VALUES (?,?,?)").run(name,email,message);
  res.status(201).json({ok:true});
});
function adminAuth(req,res,next){
  if(!ADMIN_KEY||req.get("x-admin-key")!==ADMIN_KEY) return res.status(401).json({error:"Unauthorized. Configure and enter your admin key."});
  next();
}
app.get("/api/admin/orders",adminAuth,(req,res)=>{
  const rows=db.prepare("SELECT id,customer_name AS customerName,phone,address,items_json AS items,total,status,created_at AS createdAt FROM orders ORDER BY id DESC LIMIT 100").all();
  res.json(rows.map(row=>({...row,items:JSON.parse(row.items)})));
});
app.patch("/api/admin/orders/:id",adminAuth,(req,res)=>{
  const status=cleanText(req.body.status,30);
  if(!["Received","Preparing","Ready","Completed","Cancelled"].includes(status))return res.status(400).json({error:"Invalid status."});
  const result=db.prepare("UPDATE orders SET status=? WHERE id=?").run(status,Number(req.params.id));
  if(!result.changes)return res.status(404).json({error:"Order not found."});
  res.json({ok:true});
});
app.get("/api/health",(req,res)=>res.json({ok:true}));
app.listen(PORT,()=>console.log(`Restaurant demo running at http://localhost:${PORT}`));
