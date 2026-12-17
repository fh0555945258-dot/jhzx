import { Link } from 'react-router-dom';
import { Play, Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORY_BADGE = {
  'ai-workflow': 'bg-blue-50 text-blue-700 border-blue-200/70',
  'interaction-motion': 'bg-cyan-50 text-cyan-700 border-cyan-200/70',
  'ai-video': 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  'design-system': 'bg-violet-50 text-violet-700 border-violet-200/70',
};

export default function VideoCard({ video }) {
  const { user } = useAuth();
  const badgeClass =
    CATEGORY_BADGE[video.category_slug] || 'bg-blue-50 text-blue-700 border-blue-200/70';

  return (
    <Link
      to={`/watch/${video.id}`}
      className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden card-elevated"
    >
      <div className="relative aspect-video bg-slate-100 overflow-hidden">
        <img
          src={video.cover_url || '/assets/studio-spotlight.jpg'}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />

        {/* Subtle vibrant play overlay on hover */}
        <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors duration-300 flex items-center justify-center">
          <span className="w-13 h-13 rounded-full bg-white/95 text-blue-600 shadow-xl flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-250">
            <Play className="w-5 h-5 fill-blue-600 ml-0.5" />
          </span>
        </div>

        {/* Top-left preview / unlocked cue */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
            user
              ? 'bg-emerald-500/85 text-white'
              : 'bg-slate-950/65 text-white'
          }`}
        >
          {user ? (
            <>
              <CheckCircle2 className="w-3 h-3" />
              <span>完整可看</span>
            </>
          ) : (
            <>
              <Lock className="w-3 h-3 text-cyan-300" />
              <span>可试看</span>
            </>
          )}
        </span>

        {/* Duration pill */}
        {video.duration && (
          <span className="absolute right-3 bottom-3 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-xs font-medium tabular-nums backdrop-blur-sm">
            {video.duration}
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeClass}`}>
            {video.category_name}
          </span>
        </div>

        <h3 className="mt-3 text-[16px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
          {video.title}
        </h3>

        {video.summary && (
          <p className="mt-2 text-sm text-slate-500 leading-relaxed line-clamp-2 flex-1">
            {video.summary}
          </p>
        )}
      </div>
    </Link>
  );
}
