import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/75 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_4px_14px_0_rgb(37,99,235,0.39)] group-hover:scale-105 transition-transform duration-200">
            H
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              HireSense
            </span>
            <span className="text-xs font-bold text-blue-700 bg-blue-100/80 border border-blue-200/60 px-2 py-0.5 rounded-full tracking-wider">
              AI
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/jobs"
            className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              isActive("/jobs")
                ? "text-blue-700 bg-blue-50"
                : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
            }`}
          >
            Explore Jobs
          </Link>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive("/dashboard")
                    ? "text-blue-700 bg-blue-50"
                    : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                }`}
              >
                Dashboard
              </Link>

              <div className="flex items-center gap-3 pl-4 ml-2 border-l border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-linear-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                    {user.email[0].toUpperCase()}
                  </div>
                  <div className="hidden md:block leading-tight">
                    <p className="text-xs font-bold text-slate-800 max-w-[120px] truncate">
                      {user.email.split("@")[0]}
                    </p>
                    <p className="text-[11px] font-medium text-slate-400 capitalize">
                      {user.role}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="ml-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5 ml-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 transition-all"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="btn-primary text-sm"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}