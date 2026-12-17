import { ArrowDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function HeroBanner({ onBrowseClick }) {
  const { user, openAuthModal } = useAuth();

  return (
    <section className="relative overflow-hidden bg-[#EAF3FF] border-b border-blue-100/80">
      {/* Full-bleed banner background artwork */}
      <img
        src="/assets/hero-banner-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-right sm:object-[72%_center] lg:object-center select-none pointer-events-none"
      />
      {/* Subtle left readability wash on narrow screens, crystal-clear on desktop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#F5F9FF]/90 via-[#F5F9FF]/65 to-transparent lg:from-[#F5F9FF]/30 lg:via-transparent lg:to-transparent pointer-events-none"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 py-12 sm:py-16 lg:py-20 min-h-[360px] sm:min-h-[400px] lg:min-h-[440px] flex items-center">
        {/* Left bespoke artistic wordmark + clean modern copy over the left negative space */}
        <div className="w-full max-w-[460px]">
          <h1 className="sr-only">北软交互设计中心</h1>
          <img
            src="/assets/hero-wordmark.png"
            alt="北软交互设计中心"
            className="w-full max-w-[420px] h-auto block select-none"
          />

          <p className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            AI 驱动的交互设计视频库
          </p>

          <p className="mt-3.5 text-[15px] sm:text-base text-slate-700 leading-[1.8] max-w-[420px]">
            系统汇聚{' '}
            <span className="font-semibold text-slate-900">AI 辅助界面设计</span>、
            <span className="font-semibold text-slate-900">交互动效规范</span> 与{' '}
            <span className="font-semibold text-slate-900">AI 视频创作</span>{' '}
            实战课程。访客可即时试看，登录后解锁全站高清完整教学视频。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onBrowseClick}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:brightness-110 active:scale-[0.99] text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
            >
              <span>探索全部课程</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-1.5 h-11 px-6 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-blue-600 border border-white/80 hover:border-blue-300 text-sm font-semibold shadow-sm backdrop-blur-sm transition-all cursor-pointer"
              >
                <span>免费注册解锁</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
