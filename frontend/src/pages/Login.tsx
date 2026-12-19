import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, DollarSign, Clock, Search } from "lucide-react";
import { API_BASE_URL } from "../api";

interface Job {
  id: number;
  company_id: number;
  title: string;
  description: string;
  location: string | null;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  is_active: boolean;
  created_at: string;
}

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/jobs`)
      .then((res) => res.json())
      .then((data) => setJobs(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(query.toLowerCase()) ||
      j.description.toLowerCase().includes(query.toLowerCase())
  );

  if (loading)
    return (
      <div className="bg-mesh min-h-screen flex items-center justify-center">
        <div className="text-slate-400 animate-pulse">Loading jobs...</div>
      </div>
    );

  return (
    <div className="bg-mesh min-h-screen">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3">
            Find your next{" "}
            <span className="bg-linear-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              role
            </span>
          </h1>
          <p className="text-slate-400 mb-8">
            {jobs.length} open positions · updated in real-time
          </p>

          {/* Search bar */}
          <div className="relative max-w-2xl">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              placeholder="Search by title, skill, or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-900/70 border border-slate-700/60 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-24">
        {filtered.length === 0 ? (
          <p className="text-slate-500 text-center py-20">
            No jobs match your search.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((job, i) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Link
                  to={`/jobs/${job.id}`}
                  className="glass glass-hover p-6 block h-full"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full capitalize">
                      {job.employment_type.replace("_", " ")}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500 text-xs">
                      <MapPin size={12} />
                      {job.location || "Remote"}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2">
                    {job.title}
                  </h2>
                  <p className="text-slate-400 text-sm line-clamp-3 mb-5">
                    {job.description}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    {job.salary_min && job.salary_max ? (
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold text-sm">
                        <DollarSign size={14} />
                        {job.salary_min.toLocaleString()} –{" "}
                        {job.salary_max.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-slate-500 text-sm">Salary not listed</span>
                    )}
                    <span className="flex items-center gap-1 text-slate-500 text-xs">
                      <Clock size={12} />
                      {new Date(job.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}