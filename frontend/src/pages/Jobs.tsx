import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/jobs`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load jobs");
        return res.json();
      })
      .then((data) => setJobs(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(query.toLowerCase()) ||
      j.description.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <p className="text-center mt-20 text-slate-500">Loading jobs...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 py-10">
        <div className="max-w-6xl mx-auto px-6">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Find your next role</h1>
          <p className="text-slate-500 mb-6">
            {jobs.length} open positions waiting for you
          </p>
          <input
            type="text"
            placeholder="Search jobs by title or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full max-w-xl px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {filtered.length === 0 ? (
          <p className="text-slate-500 text-center py-12">No jobs match your search.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="card card-hover p-6 block group"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full capitalize">
                    {job.employment_type.replace("_", " ")}
                  </span>
                  <span className="text-slate-400 text-sm">
                    {job.location || "Remote"}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition">
                  {job.title}
                </h2>
                <p className="text-slate-500 text-sm line-clamp-3 mb-4">
                  {job.description}
                </p>
                {job.salary_min && job.salary_max && (
                  <div className="pt-4 border-t border-slate-100">
                    <span className="text-sm font-bold text-emerald-600">
                      ${job.salary_min.toLocaleString()} – ${job.salary_max.toLocaleString()}
                    </span>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}