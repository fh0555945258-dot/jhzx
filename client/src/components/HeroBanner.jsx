import { ArrowDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function HeroBanner({ onBrowseClick }) {
  const { user, openAuthModal } = useAuth();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#F9FBFF] via-[#F2F7FE] to-[#E8F2FD] border-b border-slate-200/60">
      <div className="relative max-w-[1280px] mx-auto px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center">
          {/* Left bespoke Flow artistic wordmark + clean modern copy */}
          <div className="lg:col-span-5 relative z-10">
            <h1 className="sr-only">北软交互设计中心</h1>
            <img
              src="/assets/hero-wordmark.png"
              alt="北软交互设计中心"
              className="w-full max-w-[460px] h-auto block select-none"
            />

            <p className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-slate-800">
              AI 驱动的交互设计视频库
            </p>

            <p className="mt-4 text-[15px] sm:text-base text-slate-600 leading-[1.8] max-w-[440px]">
              系统汇聚{' '}
              <span className="font-semibold text-slate-900">AI 辅助界面设计</span>、
              <span className="font-semibold text-slate-900">交互动效规范</span> 与{' '}
              <span className="font-semibold text-slate-900">AI 视频创作</span>{' '}
              实战课程。访客可即时试看，登录后解锁全站高清完整教学视频。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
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
                  className="inline-flex items-center gap-1.5 h-11 px-6 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-blue-600 border border-slate-200/90 hover:border-blue-300 text-sm font-semibold shadow-xs transition-all cursor-pointer"
                >
                  <span>免费注册解锁</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right frameless seamless floating AI + Interaction Design + Video Learning visual */}
          <div className="lg:col-span-7 relative -mx-4 sm:mx-0">
            <img
              src="/assets/hero-ontopic.png"
              alt="北软交互设计中心 · AI 与交互设计视频学习"
              className="w-full h-auto block object-contain select-none pointer-events-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
