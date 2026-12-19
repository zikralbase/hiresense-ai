import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="card p-8 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xl font-bold">
                {user?.email ? user.email[0].toUpperCase() : "?"}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Welcome back</h1>
                <p className="text-slate-500 text-sm">
                  {user?.email} · <span className="capitalize font-medium">{user?.role}</span>
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="text-slate-500 hover:text-red-600 font-medium text-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {user?.role === "candidate" ? (
          <div className="card p-8 text-center">
            <h2 className="text-2xl font-bold mb-3">Find your next opportunity</h2>
            <p className="text-slate-500 mb-6">
              Browse jobs and apply with your PDF resume. Our AI scores your match.
            </p>
            <Link to="/jobs" className="btn-primary inline-block">
              Browse Jobs & Apply →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { to: "/recruiter/company", title: "My Company", desc: "Create or edit your company profile", icon: "🏢" },
              { to: "/recruiter/jobs", title: "My Jobs", desc: "Post jobs and manage applicants", icon: "📋" },
              { to: "/recruiter/interviews", title: "Interviews", desc: "Review AI interview reports", icon: "🎙️" },
            ].map((c) => (
              <Link key={c.to} to={c.to} className="card card-hover p-6">
                <div className="text-3xl mb-3">{c.icon}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">{c.title}</h3>
                <p className="text-slate-500 text-sm">{c.desc}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}