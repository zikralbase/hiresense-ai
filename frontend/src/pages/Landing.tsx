import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, FileSearch, Brain, BarChart3, Shield, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="bg-mesh min-h-screen">
      {/* Hero */}
      <div className="max-w-6xl mx-auto px-6 pt-24 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-sm font-medium px-4 py-1.5 rounded-full mb-8">
            <Sparkles size={14} />
            AI-Powered Hiring Platform
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
            Hire smarter with
            <br />
            <span className="bg-linear-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              artificial intelligence
            </span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
            Parse resumes, score candidates 0–100, run AI interviews, and find
            top talent in seconds — not weeks.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/jobs" className="btn-glow text-lg px-8 py-3">
              Browse Jobs →
            </Link>
            <Link
              to="/register"
              className="px-8 py-3 rounded-xl font-semibold text-slate-300 border border-slate-700 hover:border-blue-500/50 hover:text-white transition text-lg"
            >
              Get Started Free
            </Link>
          </div>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-16 grid grid-cols-3 gap-4 max-w-2xl mx-auto"
        >
          {[
            { n: "10x", l: "Faster screening" },
            { n: "0–100", l: "AI match score" },
            { n: "24/7", l: "AI interviews" },
          ].map((s) => (
            <div key={s.l} className="glass p-4">
              <div className="text-2xl font-bold text-blue-400">{s.n}</div>
              <div className="text-slate-500 text-sm">{s.l}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="section-title text-center mb-3">Everything you need</h2>
        <p className="text-slate-500 text-center mb-12">
          A complete AI hiring pipeline, from resume upload to final hire.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: FileSearch, title: "AI Resume Parsing", desc: "Extracts skills, experience, and education automatically from PDFs." },
            { icon: Brain, title: "Smart Match Scoring", desc: "Every applicant gets a 0–100 score with written AI reasoning." },
            { icon: Zap, title: "AI Interviews", desc: "Chat-based screening interviews evaluated and reported by AI." },
            { icon: BarChart3, title: "Recruiter Analytics", desc: "Ranked shortlists, pipeline tracking, and hiring insights." },
            { icon: Shield, title: "Role-Based Access", desc: "Separate recruiter and candidate workspaces with JWT auth." },
            { icon: Sparkles, title: "Semantic Search", desc: "Find candidates by meaning using pgvector embeddings." },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              viewport={{ once: true }}
              className="glass glass-hover p-6"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
                <f.icon size={22} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}