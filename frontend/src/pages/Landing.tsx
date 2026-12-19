import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-linear-to-b from-blue-50 via-white to-white">
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <span className="inline-block bg-blue-100 text-blue-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
          AI-Powered Hiring
        </span>
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
          Hire smarter with{" "}
          <span className="bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            AI screening
          </span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10">
          HireSense AI parses resumes, scores candidates, runs AI interviews, and
          gives recruiters ranked shortlists — all in one place.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/jobs" className="btn-primary text-lg px-8 py-3">
            Browse Jobs
          </Link>
          <Link to="/register" className="btn-secondary text-lg px-8 py-3">
            Get Started Free
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-20 grid md:grid-cols-3 gap-6">
        {[
          { title: "AI Resume Parsing", desc: "Extract skills, experience, and education automatically." },
          { title: "Smart Match Scoring", desc: "Get a 0–100 score with written reasoning for every applicant." },
          { title: "AI Interviews", desc: "Candidates take a chat-based screening interview, evaluated by AI." },
        ].map((f) => (
          <div key={f.title} className="card p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
            <p className="text-slate-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}