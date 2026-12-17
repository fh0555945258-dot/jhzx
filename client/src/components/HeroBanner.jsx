import { ArrowDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function HeroBanner({ onBrowseClick }) {
  const { user, openAuthModal } = useAuth();

  return (
    <section className="relative overflow-hidden border-b border-blue-200/60 bg-[linear-gradient(102deg,#F4F8FE_0%,#E6F1FE_35%,#CEE5FD_68%,#B3D8FD_100%)]">
      {/* Seamless atmospheric light layers matching the artwork's sampled edge hues */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(620px 320px at 88% 12%, rgba(149, 202, 253, 0.42), transparent 72%), radial-gradient(560px 280px at 14% 88%, rgba(202, 230, 253, 0.35), transparent 70%)',
        }}
      />

      <div className="relative max-w-[1280px] mx-auto px-6 py-10 sm:py-12 lg:py-0 lg:min-h-[348px] flex flex-col lg:flex-row lg:items-center">
        {/* Crisp 2x-enhanced native-ratio artwork (never upscaled on HiDPI screens) seamlessly feathered into background */}
        <div className="order-2 mt-6 lg:order-none lg:mt-0 lg:absolute lg:right-2 lg:top-1/2 lg:-translate-y-1/2 lg:w-[740px] xl:w-[820px] max-w-full pointer-events-none select-none">
          <img
            src="/assets/hero-banner-sharp.png"
            alt="北软交互设计中心 · AI 与交互设计视频学习"
            width={2048}
            height={682}
            className="w-full h-auto block"
          />
        </div>

        {/* Left bespoke artistic wordmark + clean modern copy sitting over the soft light-blue space */}
        <div className="relative z-10 order-1 lg:order-none w-full lg:max-w-[430px] lg:py-10">
          <h1 className="sr-only">北软交互设计中心</h1>
          <img
            src="/assets/hero-wordmark.png"
            alt="北软交互设计中心"
            className="w-full max-w-[380px] sm:max-w-[400px] h-auto block select-none"
          />

          <p className="mt-3.5 text-lg sm:text-[21px] font-bold tracking-tight text-slate-900">
            AI 驱动的交互设计视频库
          </p>

          <p className="mt-3 text-[14.5px] sm:text-[15px] text-slate-700 leading-[1.75] max-w-[400px]">
            系统汇聚{' '}
            <span className="font-semibold text-slate-900">AI 辅助界面设计</span>、
            <span className="font-semibold text-slate-900">交互动效规范</span> 与{' '}
            <span className="font-semibold text-slate-900">AI 视频创作</span>{' '}
            实战课程。访客可即时试看，登录后解锁全站高清完整教学视频。
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBrowseClick}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:brightness-110 active:scale-[0.99] text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
            >
              <span>探索全部课程</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-blue-600 border border-white/80 hover:border-blue-300 text-sm font-semibold shadow-sm backdrop-blur-sm transition-all cursor-pointer"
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
