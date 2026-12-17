import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'beiruan.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    nickname TEXT NOT NULL,
    email TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT DEFAULT '',
    category_slug TEXT NOT NULL,
    duration TEXT DEFAULT '08:00',
    preview_seconds INTEGER DEFAULT 60,
    cover_url TEXT DEFAULT '',
    video_type TEXT DEFAULT 'local',
    video_url TEXT NOT NULL,
    resources_json TEXT DEFAULT '[]',
    views INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    is_featured INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

// Safe migration for existing databases created in earlier pass
const videoCols = db.prepare('PRAGMA table_info(videos)').all().map((c) => c.name);
if (!videoCols.includes('preview_seconds')) {
  db.exec('ALTER TABLE videos ADD COLUMN preview_seconds INTEGER DEFAULT 5');
}
if (!videoCols.includes('status')) {
  db.exec("ALTER TABLE videos ADD COLUMN status TEXT NOT NULL DEFAULT 'published'");
}

// Ensure default admin account exists (admin / 123456)
const existingAdmin = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!existingAdmin) {
  db.prepare(`
    INSERT INTO users (username, nickname, email, password_hash, role, status)
    VALUES (?, ?, ?, ?, 'admin', 'active')
  `).run('admin', '中心管理员', 'admin@beiruan-ixd.edu.cn', hashPassword('123456'));
}

// Seed default categories
const existingCatCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
if (existingCatCount === 0) {
  const insertCat = db.prepare(
    'INSERT INTO categories (slug, name, sort_order) VALUES (?, ?, ?)'
  );
  const defaultCategories = [
    ['ai-workflow', 'AI 设计工作流', 1],
    ['interaction-motion', '交互与动效', 2],
    ['ai-video', 'AI 视频生成', 3],
    ['design-system', '规范与实战', 4],
  ];
  for (const row of defaultCategories) {
    insertCat.run(...row);
  }
}

// Seed default videos if empty
const existingVideoCount = db.prepare('SELECT COUNT(*) AS count FROM videos').get().count;
if (existingVideoCount === 0) {
  const insertVideo = db.prepare(`
    INSERT INTO videos (
      title, summary, category_slug, duration, preview_seconds, cover_url,
      video_type, video_url, resources_json, views, status, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)
  `);

  const seedVideos = [
    [
      'AI 辅助界面探索：从需求文档到高保真初稿',
      '围绕真实教学项目，演示如何拆解交互需求、编写结构化设计提示词，并将生成结果转化为可编辑的组件结构。',
      'ai-workflow',
      '14:20',
      5,
      '/uploads/covers/cover-ai-workflow.jpg',
      'local',
      '/uploads/videos/demo-course.mp4',
      JSON.stringify([{ label: '结构化设计提示词清单', url: 'https://www.figma.com' }]),
      128,
      1,
    ],
    [
      '微交互与贝塞尔曲线：让界面反馈自然克制',
      '系统讲解缓动曲线、位移节奏与组件状态切换，结合按钮、抽屉与卡片过渡案例分析交互手感的核心参数。',
      'interaction-motion',
      '18:45',
      5,
      '/uploads/covers/cover-interaction-motion.jpg',
      'local',
      '/uploads/videos/demo-course.mp4',
      JSON.stringify([{ label: '缓动曲线参考工具', url: 'https://cubic-bezier.com' }]),
      96,
      1,
    ],
    [
      'AI 视频分镜与视觉一致性：概念宣传片全流程',
      '从脚本拆解、关键帧定调、镜头语言控制到后期剪辑衔接，完整演示设计概念展示片的 AI 视频制作链路。',
      'ai-video',
      '21:10',
      5,
      '/uploads/covers/cover-ai-video.jpg',
      'local',
      '/uploads/videos/demo-course.mp4',
      JSON.stringify([]),
      154,
      1,
    ],
    [
      '现代设计系统搭建：栅格、间距与色彩 Token 实践',
      '以中大型 Web 应用为例，梳理字体阶梯、8px 栅格体系与语义化色彩变量，确保设计与前端开发高度一致。',
      'design-system',
      '16:30',
      5,
      '/uploads/covers/cover-design-system.jpg',
      'local',
      '/uploads/videos/demo-course.mp4',
      JSON.stringify([]),
      84,
      0,
    ],
    [
      'AI 交互原型快测：30 分钟验证多套信息架构',
      '在进入精细视觉前，用 AI 快速产出可点击交互原型并开展轻量可用性测试，提前发现导航与流程断点。',
      'ai-workflow',
      '12:50',
      5,
      '/uploads/covers/cover-ai-prototype.jpg',
      'local',
      '/uploads/videos/demo-course.mp4',
      JSON.stringify([]),
      72,
      0,
    ],
    [
      'AI 影像光影与材质控制：产品交互演示片技法',
      '聚焦光学折射、金属微光与柔和棚拍布光，讲解如何用精准的镜头与材质描述提升交互作品集视频质感。',
      'ai-video',
      '15:15',
      5,
      '/uploads/covers/cover-aigc-storyboard.jpg',
      'local',
      '/uploads/videos/demo-course.mp4',
      JSON.stringify([]),
      110,
      0,
    ],
  ];

  for (const row of seedVideos) {
    insertVideo.run(...row);
  }
} else {
  // Ensure existing demo videos have a sensible preview_seconds (5s for the 12s demo reel)
  db.prepare('UPDATE videos SET preview_seconds = 5 WHERE preview_seconds IS NULL OR preview_seconds <= 0').run();
}

export default db;
