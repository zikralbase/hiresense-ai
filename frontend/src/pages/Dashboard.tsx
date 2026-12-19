import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-6 transition-colors">
      <div className="max-w-5xl mx-auto">
        {/* Header Card */}
        <div className="card p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xl font-extrabold shadow-md">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Dashboard
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
                  {user?.email} ·{" "}
                  <span className="capitalize font-semibold text-blue-600 dark:text-blue-400">
                    {user?.role}
                  </span>
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="self-start sm:self-center px-4 py-2 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-950 border border-red-200/60 dark:border-red-900/60 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Candidate View */}
        {user?.role === "candidate" ? (
          <div className="card p-8 md:p-10 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl mb-4">
              🎯
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
              Find your next role
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto mb-6">
              Browse open positions, upload your PDF resume, and let our AI score your match against each job description.
            </p>
            <Link to="/jobs" className="btn-primary inline-block px-7 py-3">
              Browse Jobs & Apply →
            </Link>
          </div>
        ) : (
          /* Recruiter View */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/recruiter/company" className="card card-hover p-7">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xl mb-4">
                🏢
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-1.5">
                My Company
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Create or edit your company profile
              </p>
            </Link>

            <Link to="/recruiter/jobs" className="card card-hover p-7">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl mb-4">
                📋
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-1.5">
                My Jobs
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Post jobs and see ranked applicants
              </p>
            </Link>

            <Link to="/recruiter/interviews" className="card card-hover p-7">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl mb-4">
                🎙️
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-1.5">
                Interviews
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                View AI interview transcripts and reports
              </p>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}