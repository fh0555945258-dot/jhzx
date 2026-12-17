import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Film,
  FolderKanban,
  Users,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  ExternalLink,
  ShieldCheck,
  Eye,
  Clock,
} from 'lucide-react';
import { adminApi, getAdminToken, setAdminToken } from './api.js';

const EMPTY_VIDEO = {
  title: '',
  summary: '',
  category_slug: 'ai-workflow',
  duration: '12:00',
  preview_seconds: 60,
  cover_url: '/uploads/covers/cover-ai-workflow.jpg',
  video_type: 'local',
  video_url: '',
  status: 'published',
  is_featured: false,
};

function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.login(username, password);
      if (data.user?.role !== 'admin') {
        setError('该账号不是管理员，无法进入后台管理系统');
        setLoading(false);
        return;
      }
      setAdminToken(data.token);
      onSuccess(data.user);
    } catch (err) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left vibrant brand panel */}
      <div
        className="hidden lg:flex lg:col-span-6 relative overflow-hidden flex-col justify-between p-12 text-white bg-[#0B1736]"
        style={{
          backgroundImage: `url('${import.meta.env.BASE_URL}assets/auth-side-visual.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#071028]/90 via-[#071028]/35 to-[#071028]/55" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-cyan-300" />
          </div>
          <span className="text-base font-semibold tracking-tight">北软交互设计中心 · 管理后台</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-3xl font-bold tracking-tight leading-tight">
            独立运营与视频资产管理平台
          </h1>
          <p className="mt-3 text-sm text-blue-100/85 leading-relaxed">
            集中管理 AI 与交互设计学习视频、试看时长策略、专题分类与注册学员账号，实时同步至前台学习端。
          </p>
        </div>
      </div>

      {/* Right login form */}
      <div className="lg:col-span-6 flex items-center justify-center p-8 sm:p-12 bg-slate-50/40">
        <div className="w-full max-w-[400px]">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Console</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">管理员登录</h2>
            <p className="mt-1.5 text-sm text-slate-500">请使用管理员账号进入后台系统</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200/70 text-red-600 text-xs font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">管理员账号</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full h-11 px-4 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">密码</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full h-11 px-4 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 disabled:opacity-60 transition-all cursor-pointer mt-2"
            >
              {loading ? '正在验证...' : '登录后台'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-400">
            <span>独立管理端 · 与用户端完全隔离</span>
            <a href="/" className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1">
              <span>访问用户端</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('dashboard');

  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);

  // Video modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_VIDEO);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [formError, setFormError] = useState('');

  // New category
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');

  useEffect(() => {
    if (!getAdminToken()) {
      setChecking(false);
      return;
    }
    adminApi
      .me()
      .then((res) => {
        if (res.user?.role === 'admin') {
          setAdminUser(res.user);
        } else {
          setAdminToken('');
        }
      })
      .catch(() => setAdminToken(''))
      .finally(() => setChecking(false));
  }, []);

  const refreshAll = async () => {
    const [st, vids, cats, us] = await Promise.all([
      adminApi.getStats(),
      adminApi.getVideos(),
      adminApi.getCategories(),
      adminApi.getUsers(),
    ]);
    setStats(st);
    setVideos(vids);
    setCategories(cats);
    setUsers(us);
  };

  useEffect(() => {
    if (adminUser) {
      refreshAll().catch(() => {});
    }
  }, [adminUser]);

  const handleLogout = () => {
    setAdminToken('');
    setAdminUser(null);
  };

  const openCreateVideo = () => {
    setEditingId(null);
    setForm({ ...EMPTY_VIDEO, category_slug: categories[0]?.slug || 'ai-workflow' });
    setFormError('');
    setModalOpen(true);
  };

  const openEditVideo = (v) => {
    setEditingId(v.id);
    setForm({
      title: v.title,
      summary: v.summary || '',
      category_slug: v.category_slug,
      duration: v.duration || '10:00',
      preview_seconds: v.preview_seconds || 60,
      cover_url: v.cover_url || '',
      video_type: v.video_type || 'local',
      video_url: v.video_url || '',
      status: v.status || 'published',
      is_featured: Boolean(v.is_featured),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleUpload = async (kind, file) => {
    if (!file) return;
    setUploading(kind);
    setFormError('');
    try {
      const res = await adminApi.uploadFile(kind, file);
      if (kind === 'cover') {
        setForm((p) => ({ ...p, cover_url: res.url }));
      } else {
        setForm((p) => ({ ...p, video_url: res.url, video_type: 'local' }));
      }
    } catch (err) {
      setFormError(err.message || '上传失败');
    } finally {
      setUploading('');
    }
  };

  const handleSaveVideo = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingId) {
        await adminApi.updateVideo(editingId, form);
      } else {
        await adminApi.createVideo(form);
      }
      setModalOpen(false);
      await refreshAll();
    } catch (err) {
      setFormError(err.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('确定删除该视频？此操作不可撤销。')) return;
    await adminApi.deleteVideo(id);
    await refreshAll();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await adminApi.createCategory({ name: newCatName.trim(), slug: newCatSlug.trim() });
    setNewCatName('');
    setNewCatSlug('');
    await refreshAll();
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('确定删除该分类？')) return;
    await adminApi.deleteCategory(id);
    await refreshAll();
  };

  const handleToggleUserStatus = async (u) => {
    const next = u.status === 'active' ? 'disabled' : 'active';
    await adminApi.updateUserStatus(u.id, next);
    await refreshAll();
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-400">
        正在加载管理后台...
      </div>
    );
  }

  if (!adminUser) {
    return <AdminLogin onSuccess={setAdminUser} />;
  }

  const navItems = [
    { id: 'dashboard', label: '数据概览', icon: LayoutDashboard },
    { id: 'videos', label: '视频管理', icon: Film },
    { id: 'categories', label: '专题分类', icon: FolderKanban },
    { id: 'users', label: '注册用户', icon: Users },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4F6FB]">
      {/* Dark sleek sidebar */}
      <aside className="w-60 bg-[#0B132B] text-slate-300 flex flex-col shrink-0">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10">
          <div className="px-2 py-1 rounded-lg bg-white flex items-center justify-center shrink-0">
            <img src={`${import.meta.env.BASE_URL}assets/logo.png`} alt="PKUSE" className="h-4 w-auto object-contain" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">北软交互设计中心</div>
            <div className="text-[11px] text-slate-400">后台管理系统</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/8 transition-colors"
          >
            <span>打开用户前台</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <div className="flex items-center justify-between px-3 py-2">
            <div className="text-xs">
              <div className="text-white font-medium">{adminUser.nickname}</div>
              <div className="text-slate-400">@{adminUser.username}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="退出登录"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between">
          <h1 className="text-base font-semibold text-slate-900">
            {navItems.find((n) => n.id === tab)?.label}
          </h1>
          {tab === 'videos' && (
            <button
              type="button"
              onClick={openCreateVideo}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>新增视频</span>
            </button>
          )}
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {tab === 'dashboard' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: '已发布视频', value: stats.publishedVideos, sub: `总计 ${stats.totalVideos} 条`, accent: 'from-blue-600 to-indigo-600' },
                  { label: '注册学员数', value: stats.totalUsers, sub: '登录后可看完整视频', accent: 'from-cyan-500 to-blue-600' },
                  { label: '累计播放量', value: stats.totalViews, sub: '实时统计', accent: 'from-violet-600 to-indigo-600' },
                  { label: '专题分类', value: stats.totalCategories, sub: '前台导航同步', accent: 'from-sky-500 to-cyan-500' },
                ].map((card) => (
                  <div key={card.label} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">{card.label}</div>
                    <div className={`mt-2 text-3xl font-bold bg-gradient-to-r ${card.accent} bg-clip-text text-transparent tabular-nums`}>
                      {card.value}
                    </div>
                    <div className="mt-2 text-xs text-slate-400">{card.sub}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-900">最新上线视频</h2>
                  <button
                    type="button"
                    onClick={() => setTab('videos')}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    管理全部 →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {videos.slice(0, 5).map((v) => (
                    <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">{v.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {v.category_name} · 试看 {v.preview_seconds}s · 播放 {v.views} 次
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                          v.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {v.status === 'published' ? '已发布' : '草稿'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'videos' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-400 bg-slate-50/70">
                    <th className="py-3.5 px-5">视频信息</th>
                    <th className="py-3.5 px-4">分类</th>
                    <th className="py-3.5 px-4">试看限制</th>
                    <th className="py-3.5 px-4">播放量</th>
                    <th className="py-3.5 px-4">状态</th>
                    <th className="py-3.5 px-5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {videos.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={v.cover_url}
                            alt={v.title}
                            className="w-20 aspect-video rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-900 line-clamp-1">{v.title}</div>
                            <div className="text-xs text-slate-400 mt-0.5">{v.duration} · {v.video_type === 'embed' ? '外链嵌入' : '本地/直链'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{v.category_name}</td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-medium">
                          <Clock className="w-3 h-3" />
                          {v.preview_seconds} 秒
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-slate-400" />
                          {v.views}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            v.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {v.status === 'published' ? '已发布' : '草稿'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditVideo(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>编辑</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(v.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>删除</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'categories' && (
            <div className="max-w-2xl space-y-6">
              <form onSubmit={handleAddCategory} className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap gap-3 items-end">
                <div className="flex-1 min-w-[160px]">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">分类名称</label>
                  <input
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="例如：空间计算与三维交互"
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div className="w-44">
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">英文标识（可选）</label>
                  <input
                    value={newCatSlug}
                    onChange={(e) => setNewCatSlug(e.target.value)}
                    placeholder="spatial-ui"
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
                >
                  添加分类
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
                {categories.map((c) => (
                  <div key={c.id} className="px-5 py-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        slug: {c.slug} · {c.video_count} 个视频
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.id)}
                      className="text-xs text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      删除
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto shadow-xs">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-400 bg-slate-50/70 whitespace-nowrap">
                    <th className="py-3.5 px-5">用户名</th>
                    <th className="py-3.5 px-4">昵称</th>
                    <th className="py-3.5 px-4">角色</th>
                    <th className="py-3.5 px-4">状态</th>
                    <th className="py-3.5 px-4">注册时间</th>
                    <th className="py-3.5 px-5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/60 whitespace-nowrap">
                      <td className="py-3.5 px-5 font-medium text-slate-900">{u.username}</td>
                      <td className="py-3.5 px-4 text-slate-600">{u.nickname}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                            u.role === 'admin'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {u.role === 'admin' ? '管理员' : '学员'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {u.status === 'active' ? '正常' : '已停用'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400 tabular-nums">{u.created_at}</td>
                      <td className="py-3.5 px-5 text-right">
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                          >
                            {u.status === 'active' ? '停用' : '启用'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit Video Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                {editingId ? '编辑视频' : '新增学习视频'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="p-6 space-y-4 overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs">{formError}</div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">视频标题</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="请输入视频标题"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">专题分类</label>
                  <select
                    value={form.category_slug}
                    onChange={(e) => setForm({ ...form, category_slug: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">总时长</label>
                  <input
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="15:00"
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">未登录试看（秒）</label>
                  <input
                    type="number"
                    min={3}
                    value={form.preview_seconds}
                    onChange={(e) => setForm({ ...form, preview_seconds: Number(e.target.value) })}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">发布状态</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="published">立即发布</option>
                    <option value="draft">保存草稿</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">播放源类型</label>
                  <select
                    value={form.video_type}
                    onChange={(e) => setForm({ ...form, video_type: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="local">本地 MP4 / 直链</option>
                    <option value="embed">外部 iframe 嵌入</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-600">视频文件 / 播放地址</label>
                  <label className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading === 'video' ? '上传中...' : '上传 MP4'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleUpload('video', e.target.files?.[0])}
                    />
                  </label>
                </div>
                <input
                  required
                  value={form.video_url}
                  onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                  placeholder="/uploads/videos/demo-course.mp4"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-600">封面图地址</label>
                  <label className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading === 'cover' ? '上传中...' : '上传封面'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload('cover', e.target.files?.[0])}
                    />
                  </label>
                </div>
                <input
                  value={form.cover_url}
                  onChange={(e) => setForm({ ...form, cover_url: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">简介</label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  {saving ? '保存中...' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
