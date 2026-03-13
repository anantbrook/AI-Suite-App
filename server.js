const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8000;
const DB_FILE = path.join(__dirname, 'db.json');
const SAVE_DIR = 'C:\\AI-Suite-Results';
const PUBLIC = path.join(__dirname, 'public');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(PUBLIC));

// ── DB ──
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) return { chats: [], savedFiles: [], history: [] };
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch { return { chats: [], savedFiles: [], history: [] }; }
}
function writeDB(d) { fs.writeFileSync(DB_FILE, JSON.stringify(d, null, 2)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

// ── API ──
app.get('/api/status', (req, res) => {
  const d = readDB();
  res.json({ status: 'running', chats: d.chats.length, savedFiles: d.savedFiles.length, history: d.history.length, uptime: Math.floor(process.uptime()) + 's' });
});

app.post('/api/chats', (req, res) => {
  const { title, messages, id } = req.body;
  if (!messages) return res.status(400).json({ error: 'messages required' });
  const db = readDB();
  const cid = id || uid();
  const i = db.chats.findIndex(c => c.id === cid);
  const chat = { id: cid, title: title || ('Chat ' + new Date().toLocaleString()), messages, updatedAt: new Date().toISOString(), createdAt: i >= 0 ? db.chats[i].createdAt : new Date().toISOString() };
  if (i >= 0) db.chats[i] = chat; else db.chats.unshift(chat);
  db.chats = db.chats.slice(0, 100);
  writeDB(db);
  res.json({ success: true, id: cid, chat });
});

app.get('/api/chats', (req, res) => {
  const db = readDB();
  res.json(db.chats.map(c => ({ id: c.id, title: c.title, messageCount: c.messages.length, updatedAt: c.updatedAt, preview: (c.messages.slice(-1)[0]?.content || '').slice(0, 80) })));
});

app.get('/api/chats/:id', (req, res) => {
  const db = readDB();
  const c = db.chats.find(c => c.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'not found' });
  res.json(c);
});

app.delete('/api/chats/:id', (req, res) => {
  const db = readDB();
  db.chats = db.chats.filter(c => c.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.post('/api/save-file', (req, res) => {
  const { content, filename, tool } = req.body;
  if (!content) return res.status(400).json({ error: 'no content' });
  try {
    const dir = path.join(SAVE_DIR, tool || 'general');
    fs.mkdirSync(dir, { recursive: true });
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const ext = path.extname(filename) || '.txt';
    const name = path.basename(filename, ext) + '_' + ts + ext;
    const fp = path.join(dir, name);
    fs.writeFileSync(fp, content, 'utf8');
    const db = readDB();
    db.savedFiles.unshift({ id: uid(), filename: name, tool, path: fp, savedAt: new Date().toISOString() });
    writeDB(db);
    res.json({ success: true, path: fp, filename: name });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/saved-files', (req, res) => res.json(readDB().savedFiles));

app.post('/api/history', (req, res) => {
  const db = readDB();
  db.history.unshift({ id: uid(), ...req.body, createdAt: new Date().toISOString() });
  db.history = db.history.slice(0, 500);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/history', (req, res) => {
  const db = readDB();
  let h = db.history;
  if (req.query.tool) h = h.filter(x => x.tool === req.query.tool);
  res.json(h.slice(0, parseInt(req.query.limit || 50)));
});

app.delete('/api/history', (req, res) => {
  const db = readDB();
  db.history = [];
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/stats', (req, res) => {
  const db = readDB();
  const byTool = db.history.reduce((a, h) => { a[h.tool] = (a[h.tool] || 0) + 1; return a; }, {});
  res.json({ totalChats: db.chats.length, totalMessages: db.chats.reduce((s, c) => s + c.messages.length, 0), totalSavedFiles: db.savedFiles.length, totalOperations: db.history.length, byTool });
});

app.get('*', (req, res) => res.sendFile(path.join(PUBLIC, 'index.html')));

app.listen(PORT, () => {
  console.log('');
  console.log('  ✅ AI Suite running at http://localhost:' + PORT);
  console.log('  💾 Auto-save folder: ' + SAVE_DIR);
  console.log('  📦 Database: ' + DB_FILE);
  console.log('');
});
