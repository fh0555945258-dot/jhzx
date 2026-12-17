import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthModal() {
  const { modalOpen, modalMode, setModalMode, closeAuthModal, login, register } = useAuth();
  const [username, setUsername] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!modalOpen) return null;

  const isRegister = modalMode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        await register({ username, nickname: nickname || username, password });
      } else {
        await login(username, password);
      }
      setUsername('');
      setNickname('');
      setPassword('');
    } catch (err) {
      setError(err.message || '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-[780px] grid grid-cols-1 md:grid-cols-12 border border-slate-200/80">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="关闭"
          className="absolute right-4 top-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left vibrant Flow visual showcase */}
        <div
          className="hidden md:flex md:col-span-5 relative flex-col justify-between p-8 text-white bg-[#0B1736]"
          style={{
            backgroundImage: "url('/assets/auth-side-visual.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#08122E]/90 via-[#0B1736]/30 to-[#0B1736]/45" />
          <div className="relative z-10 text-xs font-semibold tracking-wider uppercase text-cyan-300">
            BEIRUAN IXD
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold leading-snug">
              登录解锁全站高清课程
            </h3>
            <p className="mt-2 text-xs text-blue-100/85 leading-relaxed">
              免费注册北软交互设计中心账号，无限制观看 AI 设计工作流、交互动效与 AI 视频生成全部完整内容。
            </p>
          </div>
        </div>

        {/* Right form */}
        <div className="md:col-span-7 p-8 sm:p-10">
          <div className="flex items-center gap-6 border-b border-slate-100 pb-4 mb-6">
            <button
              type="button"
              onClick={() => {
                setModalMode('login');
                setError('');
              }}
              className={`text-base font-semibold pb-1 border-b-2 transition-colors cursor-pointer ${
                !isRegister
                  ? 'text-slate-900 border-blue-600'
                  : 'text-slate-400 border-transparent hover:text-slate-600'
              }`}
            >
              登录账号
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('register');
                setError('');
              }}
              className={`text-base font-semibold pb-1 border-b-2 transition-colors cursor-pointer ${
                isRegister
                  ? 'text-slate-900 border-blue-600'
                  : 'text-slate-400 border-transparent hover:text-slate-600'
              }`}
            >
              免费注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200/70 text-red-600 text-xs font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">用户名</label>
              <input
                required
                minLength={2}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名（2~32位）"
                className="w-full h-11 px-4 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
              />
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">昵称（选填）</label>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="例如：张同学"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">密码</label>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入至少 6 位密码"
                className="w-full h-11 px-4 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:brightness-110 text-white text-sm font-semibold shadow-md shadow-blue-600/25 disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? '处理中...' : isRegister ? '立即注册并解锁全站视频' : '立即登录'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
