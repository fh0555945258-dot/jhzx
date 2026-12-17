import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Play, Lock, RotateCcw } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import UserMenu from '../components/UserMenu.jsx';

export default function WatchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const videoRef = useRef(null);

  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewLocked, setPreviewLocked] = useState(false);

  const isLoggedIn = Boolean(user);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let cancelled = false;
    setLoading(true);
    setError('');
    setPreviewLocked(false);

    api
      .getVideoDetail(id)
      .then((data) => {
        if (!cancelled) {
          setVideo(data.video);
          setRelated(data.related || []);
          setLoading(false);
          api.recordView(id).catch(() => {});
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || '视频不存在');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Unlock immediately when user logs in
  useEffect(() => {
    if (isLoggedIn && previewLocked) {
      setPreviewLocked(false);
      const el = videoRef.current;
      if (el) {
        el.play().catch(() => {});
      }
    }
  }, [isLoggedIn, previewLocked]);

  const previewLimit = video?.preview_seconds || 5;

  const handleLoadedMetadata = () => {
    const el = videoRef.current;
    if (!el || !video) return;
    if (isLoggedIn) {
      const saved = localStorage.getItem(`beiruan-progress-${video.id}`);
      if (saved) {
        const sec = Number(saved);
        if (Number.isFinite(sec) && sec > 2 && sec < el.duration - 2) {
          el.currentTime = sec;
        }
      }
    }
  };

  const enforcePreviewGate = () => {
    const el = videoRef.current;
    if (!el || !video) return;
    if (!isLoggedIn && el.currentTime >= previewLimit) {
      el.pause();
      el.currentTime = previewLimit;
      setPreviewLocked(true);
      return;
    }
    if (isLoggedIn) {
      localStorage.setItem(`beiruan-progress-${video.id}`, String(Math.floor(el.currentTime)));
    }
  };

  const handleReplayPreview = () => {
    setPreviewLocked(false);
    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
      el.play().catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
      {/* Minimal unified header — no breadcrumbs, identical UserMenu to homepage */}
      <header className="sticky top-0 z-40 h-16 bg-white/90 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto h-full px-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回首页</span>
          </button>

          <div className="flex items-center gap-4">
            <Link to="/" className="hidden sm:inline-flex items-center gap-2.5">
              <img src="/assets/logo.png" alt="PKUSE Logo" className="h-6 w-auto object-contain" />
              <span className="text-sm font-bold text-slate-900">北软交互设计中心</span>
            </Link>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-8">
              <div className="aspect-video rounded-2xl bg-slate-200" />
              <div className="mt-6 h-7 w-2/3 bg-slate-200 rounded" />
              <div className="mt-3 h-4 w-full bg-slate-200 rounded" />
            </div>
            <div className="lg:col-span-4 space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-20 rounded-xl bg-slate-200" />
              ))}
            </div>
          </div>
        ) : error || !video ? (
          <div className="py-24 text-center bg-white rounded-2xl border border-slate-200/80">
            <p className="text-slate-500 text-sm">{error || '未找到该视频'}</p>
            <Link
              to="/"
              className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              回到首页
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Primary player + info */}
            <div className="lg:col-span-8">
              <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-xl shadow-slate-900/15">
                {/* Preview indicator badge for guests */}
                {!isLoggedIn && !previewLocked && video.video_type !== 'embed' && (
                  <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/75 border border-white/15 text-white text-xs font-medium backdrop-blur-md">
                    <Lock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>当前为访客试看（前 {previewLimit} 秒）</span>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="text-cyan-300 hover:text-cyan-200 font-semibold underline underline-offset-2 cursor-pointer"
                    >
                      立即登录
                    </button>
                  </div>
                )}

                {video.video_type === 'embed' ? (
                  isLoggedIn ? (
                    <iframe
                      key={video.id}
                      src={video.video_url}
                      title={video.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <div className="w-full h-full relative flex items-center justify-center">
                      <img
                        src={video.cover_url}
                        alt={video.title}
                        className="absolute inset-0 w-full h-full object-cover opacity-35 blur-sm"
                      />
                      <div className="relative z-10 text-center px-6 max-w-md">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-600/90 text-white flex items-center justify-center shadow-lg">
                          <Lock className="w-5 h-5" />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-white">登录后观看完整视频</h3>
                        <p className="mt-2 text-xs text-slate-300">
                          该课程为外部高清视频源，登录北软交互设计中心账号即可立即播放。
                        </p>
                        <div className="mt-5 flex justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => openAuthModal('login')}
                            className="h-10 px-6 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
                          >
                            立即登录
                          </button>
                          <button
                            type="button"
                            onClick={() => openAuthModal('register')}
                            className="h-10 px-6 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-semibold cursor-pointer"
                          >
                            免费注册
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  <video
                    key={video.id}
                    ref={videoRef}
                    src={video.video_url}
                    poster={video.cover_url}
                    controls={!previewLocked}
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={handleLoadedMetadata}
                    onTimeUpdate={enforcePreviewGate}
                    onSeeking={enforcePreviewGate}
                    className="w-full h-full object-contain bg-slate-950"
                  />
                )}

                {/* Frosted glass preview-ended gate overlay */}
                {previewLocked && !isLoggedIn && (
                  <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
                    <div className="text-center max-w-md">
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <Lock className="w-6 h-6" />
                      </div>
                      <h3 className="mt-4 text-xl font-bold text-white">
                        免费试看已结束
                      </h3>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        登录或免费注册北软交互设计中心账号，立即解锁完整高清视频与配套资料。
                      </p>
                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openAuthModal('login')}
                          className="h-10 px-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white text-sm font-semibold shadow-lg shadow-blue-600/30 cursor-pointer"
                        >
                          立即登录
                        </button>
                        <button
                          type="button"
                          onClick={() => openAuthModal('register')}
                          className="h-10 px-6 rounded-full bg-white text-slate-950 hover:bg-blue-50 text-sm font-semibold cursor-pointer"
                        >
                          免费注册
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleReplayPreview}
                        className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>重新试看前 {previewLimit} 秒</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70">
                    {video.category_name}
                  </span>
                  <span className="text-slate-400 tabular-nums">时长 {video.duration}</span>
                  {!isLoggedIn && (
                    <span className="text-amber-600">· 未登录可试看前 {previewLimit} 秒</span>
                  )}
                </div>

                <h1 className="mt-3 text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-950 leading-snug">
                  {video.title}
                </h1>

                {video.summary && (
                  <p className="mt-4 text-[15px] text-slate-600 leading-relaxed">
                    {video.summary}
                  </p>
                )}

                {Array.isArray(video.resources) && video.resources.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-3">
                    {video.resources.map((item, idx) => (
                      <a
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-sm font-medium text-slate-700 hover:text-blue-700 border border-slate-200/70 hover:border-blue-200 transition-colors"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Up next list */}
            <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <h2 className="text-sm font-bold text-slate-900 mb-4">继续观看</h2>

              <div className="space-y-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/watch/${item.id}`}
                    className="group flex gap-3.5 p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="relative w-32 aspect-video rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <img
                        src={item.cover_url || '/assets/studio-spotlight.jpg'}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute right-1.5 bottom-1.5 px-1.5 py-0.5 rounded bg-slate-950/75 text-[10px] font-medium text-white tabular-nums">
                        {item.duration}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors">
                        <Play className="w-4 h-4 text-white fill-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 py-0.5">
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-400">{item.category_name}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
