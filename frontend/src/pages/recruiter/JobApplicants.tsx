import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../../api";
import { useAuth } from "../../AuthContext";

interface Resume {
  id: number;
  user_id: number;
  job_id: number;
  original_filename: string;
  parsed_data: any;
  match_score: number | null;
  match_explanation: string | null;
  created_at: string;
}

function scoreColor(score: number | null) {
  if (score === null) return "text-slate-400";
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 60) return "text-blue-600 dark:text-blue-400";
  if (score >= 40) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function scoreBarColor(score: number | null) {
  if (score === null) return "bg-slate-300 dark:bg-slate-700";
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-blue-600";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
}

export default function JobApplicants() {
  const { jobId } = useParams();
  const { token } = useAuth();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/jobs/${jobId}/applicants`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load applicants");
        return res.json();
      })
      .then((data) => setResumes(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, jobId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="card p-8 text-center max-w-md">
          <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Error</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-6 transition-colors">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/recruiter/jobs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 mb-6 transition"
        >
          ← Back to Jobs
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="badge-ai mb-2">AI Ranked Shortlist</span>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Applicants
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Sorted highest match score first
            </p>
          </div>
          <span className="badge-ai text-sm px-4 py-1.5">
            {resumes.length} Candidates
          </span>
        </div>

        {resumes.length === 0 ? (
          <div className="card p-12 text-center text-slate-500 dark:text-slate-400">
            No applicants yet for this job.
          </div>
        ) : (
          <div className="space-y-5">
            {resumes.map((r) => (
              <div key={r.id} className="card card-hover p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {r.original_filename}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Candidate #{r.user_id} · Applied {new Date(r.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-36 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${scoreBarColor(r.match_score)}`}
                        style={{ width: `${r.match_score ?? 0}%` }}
                      />
                    </div>
                    <span className={`text-2xl font-extrabold ${scoreColor(r.match_score)}`}>
                      {r.match_score ?? "–"}
                    </span>
                  </div>
                </div>

                {/* Extracted Skills pills */}
                {r.parsed_data && Array.isArray(r.parsed_data.skills) && r.parsed_data.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {r.parsed_data.skills.slice(0, 8).map((s: string) => (
                      <span
                        key={s}
                        className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800/60"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {/* Summary */}
                {r.parsed_data?.summary && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 italic">
                    "{r.parsed_data.summary}"
                  </p>
                )}

                {/* AI Explanation */}
                {r.match_explanation && (
                  <p className="text-slate-600 dark:text-slate-300 text-sm bg-slate-50 dark:bg-slate-950/70 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    💡 {r.match_explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}