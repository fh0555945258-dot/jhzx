import { Link } from 'react-router-dom';
import UserMenu from './UserMenu.jsx';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 h-16 bg-white/90 backdrop-blur-xl border-b border-slate-200/70">
      <div className="max-w-[1260px] mx-auto h-full px-6 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <img
            src="/assets/logo.png"
            alt="PKUSE Logo"
            className="h-7 w-auto object-contain block"
          />
          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          <span className="text-[15px] font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
            北软交互设计中心
          </span>
        </Link>

        <UserMenu />
      </div>
    </header>
  );
}
