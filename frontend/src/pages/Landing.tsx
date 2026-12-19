import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="relative min-h-screen bg-white dark:bg-slate-950 overflow-hidden transition-colors duration-300">
      {/* Animated Background Grid & Glowing Blobs */}
      <div className="absolute inset-0 bg-grid-slate [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_80%)] pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-400/20 dark:bg-blue-600/15 rounded-full blur-3xl animate-float pointer-events-none" />
      <div className="absolute top-20 -right-32 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-600/15 rounded-full blur-3xl animate-float-delayed pointer-events-none" />

      {/* HERO SECTION */}
      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 dark:bg-blue-950/80 border border-blue-200/80 dark:border-blue-800/70 text-blue-700 dark:text-blue-300 text-sm font-semibold mb-8 shadow-sm animate-fade-in-up">
          <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
          Next-Gen AI Hiring Platform
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1] mb-6 animate-fade-in-up">
          Hire smarter with{" "}
          <span className="text-gradient-ai">
            AI screening
          </span>
          <br />
          at the speed of thought
        </h1>

        <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up">
          HireSense AI parses PDF resumes, scores candidates against your job description,
          runs conversational AI screening interviews, and builds ranked shortlists automatically.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 animate-fade-in-up">
          <Link to="/jobs" className="btn-primary text-lg px-8 py-3.5 w-full sm:w-auto">
            Explore Open Jobs →
          </Link>
          <Link to="/register" className="btn-secondary text-lg px-8 py-3.5 w-full sm:w-auto">
            Create Free Account
          </Link>
        </div>

        {/* Interactive Mock AI Match Preview */}
        <div className="max-w-4xl mx-auto animate-fade-in-up">
          <div className="card p-2 md:p-3 bg-white/90 dark:bg-slate-900/90 shadow-[0_25px_60px_-15px_rgba(37,99,235,0.18)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] border-slate-200/80 dark:border-slate-800">
            {/* Mock browser bar */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-slate-400 font-medium">
                hiresense.ai/recruiter/shortlist
              </span>
            </div>

            {/* Mock candidate score rows */}
            <div className="p-6 bg-slate-50/70 dark:bg-slate-950/60 rounded-b-2xl text-left space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Senior Python Engineer</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">AI Ranked Shortlist · 14 applicants parsed</p>
                </div>
                <span className="badge-ai">AI Verified</span>
              </div>

              <div className="space-y-3">
                {[
                  { name: "Sarah Jenkins", role: "7 yrs · FastAPI, PostgreSQL, AWS", score: 94, color: "bg-emerald-500" },
                  { name: "Omar Farooq", role: "5 yrs · Python, Docker, Celery", score: 87, color: "bg-blue-600" },
                  { name: "Elena Rostova", role: "4 yrs · Backend APIs, Redis", score: 79, color: "bg-indigo-500" },
                ].map((c) => (
                  <div
                    key={c.name}
                    className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between shadow-sm hover:border-blue-300 dark:hover:border-blue-500/60 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center">
                        {c.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{c.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{c.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-28 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden hidden sm:block">
                        <div
                          className={`h-full ${c.color} rounded-full`}
                          style={{ width: `${c.score}%` }}
                        />
                      </div>
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white w-10 text-right">
                        {c.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div className="relative border-y border-slate-200/70 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { stat: "10x", label: "Faster Screening" },
            { stat: "0–100", label: "AI Match Score" },
            { stat: "100%", label: "Automated Parsing" },
            { stat: "24/7", label: "AI Interviewer" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-gradient-ai">{s.stat}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* BENTO FEATURE GRID */}
      <div className="relative max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <span className="badge-ai mb-3">Full Hiring Pipeline</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 dark:text-white">
            Everything you need to hire top talent
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto">
            Powered by large language models, vector embeddings, and async background workers.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: "AI Resume Parsing",
              desc: "Upload any PDF resume. Our parser extracts skills, years of experience, education, and a concise summary instantly.",
              tag: "Phase 6 · Groq + pypdf",
              accent: "from-blue-500 to-indigo-500",
            },
            {
              title: "Smart Match Scoring",
              desc: "Every resume is compared against the job description and scored 0–100 with a clear written justification.",
              tag: "Phase 7 · LLM Reasoning",
              accent: "from-indigo-500 to-purple-500",
            },
            {
              title: "Semantic Vector Search",
              desc: "Find candidates by meaning using pgvector embeddings — even when they use different keywords.",
              tag: "Phase 8 · pgvector + MiniLM",
              accent: "from-purple-500 to-pink-500",
            },
            {
              title: "AI Interview Simulator",
              desc: "Candidates chat with an AI recruiter that asks job-specific questions and generates a structured evaluation report.",
              tag: "Phase 9 · Conversational AI",
              accent: "from-emerald-500 to-teal-500",
            },
            {
              title: "Recruiter Pipeline",
              desc: "Manage companies, post jobs, inspect ranked applicants, and review full interview transcripts in one dashboard.",
              tag: "Phase 10 · Full RBAC",
              accent: "from-blue-600 to-cyan-500",
            },
            {
              title: "Async Background Workers",
              desc: "Celery + Redis process resumes in the background while notifying candidates via email.",
              tag: "Phase 11 · Celery + Redis",
              accent: "from-amber-500 to-orange-500",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="card card-hover p-7 flex flex-col justify-between"
            >
              <div>
                <div className={`w-10 h-1.5 rounded-full bg-linear-to-r ${f.accent} mb-5`} />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
              <p className="mt-6 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {f.tag}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CALL TO ACTION */}
      <div className="relative max-w-6xl mx-auto px-6 pb-24">
        <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-violet-600 p-10 md:p-14 text-center text-white shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Ready to experience AI-powered hiring?
          </h2>
          <p className="text-blue-100 max-w-xl mx-auto mb-8">
            Create an account as a candidate to apply and take AI interviews, or as a recruiter to post jobs and rank applicants.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/register"
              className="bg-white text-blue-700 px-8 py-3.5 rounded-xl font-bold hover:bg-blue-50 transition shadow-lg"
            >
              Get Started Free
            </Link>
            <Link
              to="/jobs"
              className="bg-blue-700/50 border border-white/30 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-blue-700/70 transition"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}