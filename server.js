require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));
const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
};
if (process.env.DB_SSL === 'true') dbConfig.ssl = { rejectUnauthorized: true };
const pool = mysql.createPool(dbConfig);
const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('Set JWT_SECRET in your .env file');

function tokenFor(user) { return jwt.sign({ id:user.id, role:user.role, name:user.name, email:user.email }, secret, { expiresIn:'7d' }); }
function auth(requiredRole) {
  return (req,res,next) => {
    try {
      const raw = req.headers.authorization || '';
      const claims = jwt.verify(raw.startsWith('Bearer ') ? raw.slice(7) : '', secret);
      if (requiredRole && claims.role !== requiredRole) return res.status(403).json({ error:'You do not have access to this area.' });
      req.user = claims; next();
    } catch { res.status(401).json({ error:'Please sign in to continue.' }); }
  };
}
const fail = (res, err) => { console.error(err); res.status(500).json({ error:'Something went wrong. Please try again.' }); };

app.get('/api/health', async (_req,res) => { try { await pool.query('SELECT 1'); res.json({ ok:true }); } catch(err) { fail(res,err); } });
app.get('/api/meals', async (req,res) => {
  try { const { category } = req.query; const args=[]; let sql='SELECT id,name,description,category,price,image_url FROM meals WHERE active=1'; if(['veg','non-veg','snacks'].includes(category)){sql+=' AND category=?';args.push(category);} sql+=' ORDER BY id'; const [rows]=await pool.query(sql,args); res.json(rows); } catch(err){fail(res,err);}
});
app.post('/api/auth/register', async (req,res) => {
  const {name,email,phone,password}=req.body || {};
  if(!name?.trim()||!/^\S+@\S+\.\S+$/.test(email||'')||!phone?.trim()||(password||'').length<8) return res.status(400).json({error:'Enter your name, a valid email, phone number and a password of at least 8 characters.'});
  try { const hash=await bcrypt.hash(password,12); const [result]=await pool.execute('INSERT INTO users (name,email,phone,password_hash) VALUES (?,?,?,?)',[name.trim(),email.trim().toLowerCase(),phone.trim(),hash]); const user={id:result.insertId,name:name.trim(),email:email.trim().toLowerCase(),role:'customer'}; res.status(201).json({token:tokenFor(user),user}); } catch(err){ if(err.code==='ER_DUP_ENTRY') return res.status(409).json({error:'An account with this email already exists.'}); fail(res,err); }
});
async function signIn(req,res,role) {
  const {email,password}=req.body||{}; if(!email||!password) return res.status(400).json({error:'Enter your email and password.'});
  try { const [rows]=await pool.execute('SELECT id,name,email,phone,password_hash,role FROM users WHERE email=? AND role=?',[email.trim().toLowerCase(),role]); const user=rows[0]; if(!user||!await bcrypt.compare(password,user.password_hash)) return res.status(401).json({error:'Email or password is incorrect.'}); res.json({token:tokenFor(user),user:{id:user.id,name:user.name,email:user.email,phone:user.phone,role:user.role}}); } catch(err){fail(res,err);}
}
app.post('/api/auth/login',(req,res)=>signIn(req,res,'customer'));
app.post('/api/auth/admin-login',(req,res)=>signIn(req,res,'admin'));
app.get('/api/me',auth(),async(req,res)=>{try{const [rows]=await pool.execute('SELECT id,name,email,phone,role FROM users WHERE id=?',[req.user.id]); if(!rows[0]) return res.status(401).json({error:'Account not found.'}); res.json(rows[0]);}catch(err){fail(res,err);}});
app.post('/api/subscriptions',auth('customer'),async(req,res)=>{
  const {mealId,plan,address,startDate}=req.body||{}; if(!Number.isInteger(Number(mealId))||!['daily','weekly','monthly'].includes(plan)||!address?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(startDate||'')) return res.status(400).json({error:'Choose a meal, plan, delivery address and start date.'});
  try { const [meal]=await pool.execute('SELECT id FROM meals WHERE id=? AND active=1',[mealId]); if(!meal.length)return res.status(404).json({error:'That meal is no longer available.'}); const [r]=await pool.execute('INSERT INTO subscriptions (user_id,meal_id,plan,delivery_address,start_date) VALUES (?,?,?,?,?)',[req.user.id,mealId,plan,address.trim(),startDate]); res.status(201).json({id:r.insertId,message:'Your tiffin plan is booked!'}); }catch(err){fail(res,err);}
});
app.get('/api/subscriptions/mine',auth('customer'),async(req,res)=>{try{const [rows]=await pool.execute('SELECT s.id,s.plan,s.delivery_address,s.start_date,s.status,s.created_at,m.name meal_name,m.price FROM subscriptions s JOIN meals m ON m.id=s.meal_id WHERE s.user_id=? ORDER BY s.created_at DESC',[req.user.id]);res.json(rows);}catch(err){fail(res,err);}});
app.get('/api/admin/overview',auth('admin'),async(_req,res)=>{try{const [[{customers}]] = await pool.query("SELECT COUNT(*) customers FROM users WHERE role='customer'"); const [[{activePlans}]] = await pool.query("SELECT COUNT(*) activePlans FROM subscriptions WHERE status='active'");const [[{meals}]]=await pool.query('SELECT COUNT(*) meals FROM meals WHERE active=1');const [subscriptions]=await pool.query('SELECT s.id,u.name customer,u.email,m.name meal,s.plan,s.start_date,s.status,s.created_at FROM subscriptions s JOIN users u ON u.id=s.user_id JOIN meals m ON m.id=s.meal_id ORDER BY s.created_at DESC LIMIT 100');res.json({customers,activePlans,meals,subscriptions});}catch(err){fail(res,err);}});
app.post('/api/admin/meals',auth('admin'),async(req,res)=>{const {name,description,category,price,imageUrl=''}=req.body||{};if(!name?.trim()||!description?.trim()||!['veg','non-veg','snacks'].includes(category)||!Number.isFinite(Number(price))||Number(price)<=0)return res.status(400).json({error:'Fill in all meal details with a valid price.'});try{const [r]=await pool.execute('INSERT INTO meals (name,description,category,price,image_url) VALUES (?,?,?,?,?)',[name.trim(),description.trim(),category,price,imageUrl.trim()]);res.status(201).json({id:r.insertId});}catch(err){fail(res,err);}});
app.patch('/api/admin/subscriptions/:id',auth('admin'),async(req,res)=>{const {status}=req.body||{};if(!['active','paused','cancelled'].includes(status))return res.status(400).json({error:'Invalid status.'});try{const [r]=await pool.execute('UPDATE subscriptions SET status=? WHERE id=?',[status,req.params.id]);if(!r.affectedRows)return res.status(404).json({error:'Subscription not found.'});res.json({ok:true});}catch(err){fail(res,err);}});

async function bootstrapAdmin(){
  if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD)return;
  const [rows]=await pool.execute("SELECT id FROM users WHERE email=? AND role='admin'",[process.env.ADMIN_EMAIL.toLowerCase()]);
  if(!rows.length){const hash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);await pool.execute("INSERT INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?,'admin')",[process.env.ADMIN_NAME||'Administrator',process.env.ADMIN_EMAIL.toLowerCase(),'Not provided',hash]);console.log('Initial admin account created from environment settings.');}
}
const port=Number(process.env.PORT||3000);
app.listen(port,async()=>{console.log(`Ghar Ka Tiffin is running at http://localhost:${port}`);try{await bootstrapAdmin();}catch(err){console.error('Admin bootstrap failed:',err.message);}});
