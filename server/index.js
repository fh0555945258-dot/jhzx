import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './db.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  optionalAuth,
  requireAuth,
  requireAdmin,
} from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const uploadsRoot = path.join(__dirname, 'uploads');
const coversDir = path.join(uploadsRoot, 'covers');
const videosDir = path.join(uploadsRoot, 'videos');
fs.mkdirSync(coversDir, { recursive: true });
fs.mkdirSync(videosDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// HTTP Range video streaming
app.get('/uploads/videos/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename);
  const filePath = path.join(videosDir, safeName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Video file not found' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;
  const ext = path.extname(safeName).toLowerCase();
  const mime = ext === '.webm' ? 'video/webm' : ext === '.mov' ? 'video/quicktime' : 'video/mp4';

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    if (Number.isNaN(start) || start >= fileSize || end >= fileSize) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`);
      return res.end();
    }
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': mime,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Accept-Ranges': 'bytes',
      'Content-Type': mime,
    });
    fs.createReadStream(filePath).pipe(res);
  }
});

app.use('/uploads/covers', express.static(coversDir));

const makeStorage = (destDir) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      const base = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      cb(null, `${base}${ext}`);
    },
  });

const uploadCover = multer({ storage: makeStorage(coversDir), limits: { fileSize: 15 * 1024 * 1024 } });
const uploadVideo = multer({ storage: makeStorage(videosDir), limits: { fileSize: 1024 * 1024 * 1024 } });

function serializeVideo(row) {
  if (!row) return null;
  let resources = [];
  try {
    resources = JSON.parse(row.resources_json || '[]');
  } catch {
    resources = [];
  }
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    category_slug: row.category_slug,
    category_name: row.category_name || row.category_slug,
    duration: row.duration,
    preview_seconds: Number(row.preview_seconds) || 60,
    cover_url: row.cover_url,
    video_type: row.video_type,
    video_url: row.video_url,
    resources,
    views: row.views,
    status: row.status || 'published',
    is_featured: Boolean(row.is_featured),
    created_at: row.created_at,
  };
}

function serializeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    email: row.email || '',
    role: row.role,
    status: row.status,
    created_at: row.created_at,
  };
}

// ==========================================
// Health & Authentication APIs
// ==========================================
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/auth/register', (req, res) => {
  const { username = '', nickname = '', email = '', password = '' } = req.body || {};
  const cleanUser = String(username).trim();
  const cleanPass = String(password);

  if (cleanUser.length < 2 || cleanUser.length > 32) {
    return res.status(400).json({ error: '用户名长度需在 2~32 位之间' });
  }
  if (cleanPass.length < 6) {
    return res.status(400).json({ error: '密码长度不能少于 6 位' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(cleanUser);
  if (exists) {
    return res.status(409).json({ error: '该用户名已被注册' });
  }

  const cleanNick = String(nickname).trim() || cleanUser;
  const info = db
    .prepare(`
      INSERT INTO users (username, nickname, email, password_hash, role, status)
      VALUES (?, ?, ?, ?, 'user', 'active')
    `)
    .run(cleanUser, cleanNick, String(email).trim(), hashPassword(cleanPass));

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const token = signToken({
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    role: user.role,
  });

  res.status(201).json({ token, user: serializeUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const cleanUser = String(username).trim();
  if (!cleanUser || !password) {
    return res.status(400).json({ error: '请输入用户名和密码' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(cleanUser);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  if (user.status !== 'active') {
    return res.status(403).json({ error: '该账号已被停用，请联系管理员' });
  }

  const token = signToken({
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    role: user.role,
  });

  res.json({ token, user: serializeUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user || user.status !== 'active') {
    return res.status(401).json({ error: '登录状态已失效' });
  }
  res.json({ user: serializeUser(user) });
});

// ==========================================
// Public Learning Portal APIs
// ==========================================
app.get('/api/categories', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT c.id, c.slug, c.name, c.sort_order,
        (SELECT COUNT(*) FROM videos v WHERE v.category_slug = c.slug AND v.status = 'published') AS video_count
      FROM categories c
      ORDER BY c.sort_order ASC, c.id ASC
    `)
    .all();
  res.json(rows);
});

app.get('/api/videos', (req, res) => {
  const { category = '', q = '' } = req.query;
  const conditions = ["v.status = 'published'"];
  const params = [];

  if (category && category !== 'all') {
    conditions.push('v.category_slug = ?');
    params.push(String(category));
  }
  if (q && String(q).trim()) {
    conditions.push('(v.title LIKE ? OR v.summary LIKE ?)');
    const like = `%${String(q).trim()}%`;
    params.push(like, like);
  }

  const rows = db
    .prepare(`
      SELECT v.*, c.name AS category_name
      FROM videos v
      LEFT JOIN categories c ON v.category_slug = c.slug
      WHERE ${conditions.join(' AND ')}
      ORDER BY v.is_featured DESC, v.id DESC
    `)
    .all(...params);

  res.json(rows.map(serializeVideo));
});

app.get('/api/videos/:id', optionalAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid video id' });
  }

  const row = db
    .prepare(`
      SELECT v.*, c.name AS category_name
      FROM videos v
      LEFT JOIN categories c ON v.category_slug = c.slug
      WHERE v.id = ? AND v.status = 'published'
    `)
    .get(id);

  if (!row) {
    return res.status(404).json({ error: '视频不存在或未发布' });
  }

  const relatedRows = db
    .prepare(`
      SELECT v.*, c.name AS category_name
      FROM videos v
      LEFT JOIN categories c ON v.category_slug = c.slug
      WHERE v.id != ? AND v.status = 'published'
      ORDER BY (v.category_slug = ?) DESC, v.id DESC
      LIMIT 6
    `)
    .all(id, row.category_slug);

  res.json({
    video: serializeVideo(row),
    related: relatedRows.map(serializeVideo),
    can_watch_full: Boolean(req.user),
  });
});

app.post('/api/videos/:id/view', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid video id' });
  }
  db.prepare('UPDATE videos SET views = views + 1 WHERE id = ?').run(id);
  const row = db.prepare('SELECT views FROM videos WHERE id = ?').get(id);
  res.json({ views: row ? row.views : 0 });
});

// ==========================================
// Standalone Admin Management APIs (JWT + admin role)
// ==========================================
app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const totalVideos = db.prepare('SELECT COUNT(*) AS c FROM videos').get().c;
  const publishedVideos = db.prepare("SELECT COUNT(*) AS c FROM videos WHERE status = 'published'").get().c;
  const totalUsers = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'user'").get().c;
  const totalViews = db.prepare('SELECT COALESCE(SUM(views), 0) AS s FROM videos').get().s;
  const totalCategories = db.prepare('SELECT COUNT(*) AS c FROM categories').get().c;
  res.json({ totalVideos, publishedVideos, totalUsers, totalViews, totalCategories });
});

app.get('/api/admin/videos', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT v.*, c.name AS category_name
      FROM videos v
      LEFT JOIN categories c ON v.category_slug = c.slug
      ORDER BY v.id DESC
    `)
    .all();
  res.json(rows.map(serializeVideo));
});

app.post('/api/admin/videos', requireAdmin, (req, res) => {
  const {
    title,
    summary = '',
    category_slug = 'ai-workflow',
    duration = '10:00',
    preview_seconds = 60,
    cover_url = '/uploads/covers/cover-ai-workflow.jpg',
    video_type = 'local',
    video_url,
    resources = [],
    status = 'published',
    is_featured = false,
  } = req.body || {};

  if (!title || !video_url) {
    return res.status(400).json({ error: '标题和视频地址不能为空' });
  }

  const info = db
    .prepare(`
      INSERT INTO videos (
        title, summary, category_slug, duration, preview_seconds, cover_url,
        video_type, video_url, resources_json, status, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(title).trim(),
      String(summary).trim(),
      String(category_slug),
      String(duration).trim() || '10:00',
      Math.max(1, Number(preview_seconds) || 60),
      String(cover_url).trim(),
      String(video_type),
      String(video_url).trim(),
      JSON.stringify(Array.isArray(resources) ? resources : []),
      status === 'draft' ? 'draft' : 'published',
      is_featured ? 1 : 0
    );

  const created = db
    .prepare(`
      SELECT v.*, c.name AS category_name
      FROM videos v
      LEFT JOIN categories c ON v.category_slug = c.slug
      WHERE v.id = ?
    `)
    .get(info.lastInsertRowid);

  res.status(201).json(serializeVideo(created));
});

app.put('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid video id' });
  }
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: '视频不存在' });
  }

  const {
    title = existing.title,
    summary = existing.summary,
    category_slug = existing.category_slug,
    duration = existing.duration,
    preview_seconds = existing.preview_seconds,
    cover_url = existing.cover_url,
    video_type = existing.video_type,
    video_url = existing.video_url,
    resources,
    status = existing.status,
    is_featured = Boolean(existing.is_featured),
  } = req.body || {};

  const resourcesJson =
    resources !== undefined ? JSON.stringify(Array.isArray(resources) ? resources : []) : existing.resources_json;

  db.prepare(`
    UPDATE videos
    SET title = ?, summary = ?, category_slug = ?, duration = ?, preview_seconds = ?,
        cover_url = ?, video_type = ?, video_url = ?, resources_json = ?, status = ?, is_featured = ?
    WHERE id = ?
  `).run(
    String(title).trim(),
    String(summary).trim(),
    String(category_slug),
    String(duration).trim(),
    Math.max(1, Number(preview_seconds) || 60),
    String(cover_url).trim(),
    String(video_type),
    String(video_url).trim(),
    resourcesJson,
    status === 'draft' ? 'draft' : 'published',
    is_featured ? 1 : 0,
    id
  );

  const updated = db
    .prepare(`
      SELECT v.*, c.name AS category_name
      FROM videos v
      LEFT JOIN categories c ON v.category_slug = c.slug
      WHERE v.id = ?
    `)
    .get(id);

  res.json(serializeVideo(updated));
});

app.delete('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid video id' });
  }
  db.prepare('DELETE FROM videos WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM videos v WHERE v.category_slug = c.slug) AS video_count
      FROM categories c
      ORDER BY c.sort_order ASC, c.id ASC
    `)
    .all();
  res.json(rows);
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const { name = '', slug = '', sort_order = 10 } = req.body || {};
  const cleanName = String(name).trim();
  const cleanSlug =
    String(slug).trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') ||
    `cat-${Date.now().toString(36)}`;
  if (!cleanName) {
    return res.status(400).json({ error: '分类名称不能为空' });
  }
  try {
    const info = db
      .prepare('INSERT INTO categories (slug, name, sort_order) VALUES (?, ?, ?)')
      .run(cleanSlug, cleanName, Number(sort_order) || 10);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch {
    res.status(409).json({ error: '分类标识已存在' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM users ORDER BY id DESC').all();
  res.json(rows.map(serializeUser));
});

app.patch('/api/admin/users/:id/status', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!Number.isInteger(id) || !['active', 'disabled'].includes(status)) {
    return res.status(400).json({ error: '参数错误' });
  }
  if (id === req.user.id) {
    return res.status(400).json({ error: '不能停用当前登录的管理员账号' });
  }
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.json(serializeUser(updated));
});

app.post('/api/admin/upload/cover', requireAdmin, uploadCover.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请选择图片文件' });
  res.json({ url: `/uploads/covers/${req.file.filename}` });
});

app.post('/api/admin/upload/video', requireAdmin, uploadVideo.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请选择视频文件' });
  res.json({ url: `/uploads/videos/${req.file.filename}` });
});

// ==========================================
// Production Static Serving (Admin app + User app)
// ==========================================
const adminDist = path.join(__dirname, '..', 'admin', 'dist');
if (fs.existsSync(adminDist)) {
  app.use('/admin', express.static(adminDist));
  app.get('/admin/{*splat}', (_req, res) => {
    res.sendFile(path.join(adminDist, 'index.html'));
  });
}

const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Beiruan IXD server running at http://localhost:${PORT}`);
  console.log(`  User Portal : http://localhost:${PORT}/`);
  console.log(`  Admin System: http://localhost:${PORT}/admin/`);
});
