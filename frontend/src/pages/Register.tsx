import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";
import { useAuth } from "../AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed");
      }

      login(data.access_token, data.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left Branding Panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-linear-to-br from-indigo-600 via-blue-600 to-violet-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate opacity-15 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float pointer-events-none" />

        <Link to="/" className="relative flex items-center gap-2.5 z-10">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-extrabold text-lg">
            H
          </div>
          <span className="text-xl font-extrabold tracking-tight">HireSense AI</span>
        </Link>

        <div className="relative z-10">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider mb-4">
            Join HireSense AI
          </span>
          <h2 className="text-4xl font-extrabold leading-tight mb-4">
            Start hiring or get hired with AI superpowers.
          </h2>
          <p className="text-blue-100/90 text-base max-w-md">
            Candidates upload PDF resumes and take AI interviews. Recruiters post jobs, review 0–100 match scores, and rank shortlists automatically.
          </p>
        </div>

        <p className="relative z-10 text-xs text-blue-200/70">
          © {new Date().getFullYear()} HireSense AI · Built with FastAPI, React & pgvector
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="absolute inset-0 bg-grid-slate [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)] pointer-events-none" />

        <div className="relative w-full max-w-md card p-8 sm:p-10">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
              Create your account
            </h1>
            <p className="text-slate-500 text-sm">
              Choose your role and start in seconds.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl mb-5 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection Cards */}
            <div>
              <span className="text-sm font-semibold text-slate-700 block mb-2">
                I want to join as...
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("candidate")}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    role === "candidate"
                      ? "border-blue-600 bg-blue-50/60 shadow-[0_4px_14px_0_rgb(37,99,235,0.15)]"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-xl mb-1">🎯</div>
                  <p className="font-bold text-slate-900 text-sm">Candidate</p>
                  <p className="text-xs text-slate-500 mt-0.5">Apply & take AI interviews</p>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("recruiter")}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    role === "recruiter"
                      ? "border-blue-600 bg-blue-50/60 shadow-[0_4px_14px_0_rgb(37,99,235,0.15)]"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-xl mb-1">🏢</div>
                  <p className="font-bold text-slate-900 text-sm">Recruiter</p>
                  <p className="text-xs text-slate-500 mt-0.5">Post jobs & screen talent</p>
                </button>
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 block w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength={8}
                className="mt-1.5 block w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition"
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-base disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-blue-600 hover:text-blue-700">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}