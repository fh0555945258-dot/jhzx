import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LogOut, Home, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function UserMenu() {
  const { user, openAuthModal, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (!user) {
    return (
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="h-9 px-4 rounded-full text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 transition-colors cursor-pointer"
        >
          登录
        </button>
        <button
          type="button"
          onClick={() => openAuthModal('register')}
          className="h-9 px-4 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white text-sm font-medium shadow-sm shadow-blue-600/25 transition-all cursor-pointer"
        >
          免费注册
        </button>
      </div>
    );
  }

  const initial = (user.nickname || user.username || 'U').slice(0, 1).toUpperCase();

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2.5 h-9 pl-1.5 pr-3 rounded-full bg-slate-100/80 hover:bg-blue-50/90 border border-slate-200/80 hover:border-blue-200 transition-all cursor-pointer"
      >
        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white text-xs font-bold flex items-center justify-center shadow-xs">
          {initial}
        </span>
        <span className="text-sm font-semibold text-slate-800 max-w-[96px] truncate">
          {user.nickname}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-blue-600' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/80 shadow-xl shadow-slate-900/10 py-2 z-50">
          <div className="px-4 py-2.5 border-b border-slate-100">
            <div className="text-sm font-semibold text-slate-900 truncate">{user.nickname}</div>
            <div className="text-xs text-slate-400 mt-0.5 truncate">@{user.username}</div>
            <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" />
              <span>已解锁全站高清课程</span>
            </div>
          </div>

          <div className="py-1">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
            >
              <Home className="w-4 h-4 text-slate-400" />
              <span>学习大厅</span>
            </Link>

            {user.role === 'admin' && (
              <a
                href="/admin/"
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>进入管理后台</span>
              </a>
            )}
          </div>

          <div className="pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
