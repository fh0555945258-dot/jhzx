import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import HeroBanner from '../components/HeroBanner.jsx';
import VideoCard from '../components/VideoCard.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function HomePage() {
  const { user, openAuthModal } = useAuth();
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const catalogRef = useRef(null);

  useEffect(() => {
    api
      .getCategories()
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const timer = setTimeout(() => {
      api
        .getVideos({ category: activeCategory, q: searchQuery })
        .then((data) => {
          if (!cancelled) {
            setVideos(data);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err.message || '加载失败');
            setLoading(false);
          }
        });
    }, searchQuery ? 180 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeCategory, searchQuery]);

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <HeroBanner onBrowseClick={scrollToCatalog} />

      {/* Main Video Catalog with integrated search + category tabs */}
      <main ref={catalogRef} className="max-w-[1260px] w-full mx-auto px-6 py-14 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-950">
              AI 与交互设计视频库
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              点击任意视频立即进入学习，登录后可观看完整高清内容
            </p>
          </div>

          {/* Search box placed right in the video library toolbar */}
          <div className="relative w-full lg:w-[300px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索 AI 或交互设计视频"
              className="w-full h-10 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-slate-200/70 focus:border-blue-500 rounded-full outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="清空搜索"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`h-9 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
            }`}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`h-9 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat.slug
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                  : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {error ? (
            <div className="py-16 text-center text-sm text-slate-500 bg-slate-50 rounded-2xl border border-slate-200/70">
              {error}
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden animate-pulse"
                >
                  <div className="aspect-video bg-slate-100" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 w-20 bg-slate-100 rounded-full" />
                    <div className="h-5 w-4/5 bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="py-20 text-center bg-slate-50/70 rounded-2xl border border-slate-200/70">
              <p className="text-slate-500 text-sm">没有找到匹配的学习视频</p>
              {(searchQuery || activeCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  查看全部视频
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Apple-style Editorial Studio Spotlight + Dark-Tech Unlock Banner */}
      <section className="max-w-[1260px] w-full mx-auto px-6 pb-20">
        <div
          className="relative rounded-3xl overflow-hidden bg-[#08122E] text-white shadow-2xl shadow-blue-950/20"
          style={{
            backgroundImage: "url('/assets/dark-tech-ribbon.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'right center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#071029]/95 via-[#091638]/75 to-transparent" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12 lg:p-14">
            <div className="lg:col-span-7">
              <div className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
                BEIRUAN INTERACTION DESIGN STUDIO
              </div>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                用前沿 AI 工具，重塑交互设计的表达力
              </h2>
              <p className="mt-4 text-sm sm:text-base text-blue-100/85 leading-relaxed max-w-xl">
                北软交互设计中心持续更新 AI 辅助界面设计、交互动效实验与 AI 视频创作实战课程。免费注册即可解锁全站完整版高清视频。
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {user ? (
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white text-slate-950 hover:bg-blue-50 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>继续探索全部课程</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openAuthModal('register')}
                      className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 text-sm font-bold shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
                    >
                      <span>免费注册账号</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="inline-flex items-center h-11 px-6 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold backdrop-blur-md transition-colors cursor-pointer"
                    >
                      已有账号登录
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                <img
                  src="/assets/studio-spotlight.jpg"
                  alt="北软交互设计工作室视觉"
                  className="w-full aspect-video object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/70 bg-slate-50/70">
        <div className="max-w-[1260px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-medium text-slate-700">北软交互设计中心</span>
          <span>AI 与交互设计在线视频学习平台</span>
        </div>
      </footer>
    </div>
  );
}
