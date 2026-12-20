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
  recruiter_rating: number | null;
  recruiter_status: string;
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

const STATUS_OPTIONS = [
  { value: "new", label: "New", color: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300" },
  { value: "shortlisted", label: "Shortlisted", color: "bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300" },
  { value: "interviewed", label: "Interviewed", color: "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300" },
  { value: "offered", label: "Offered", color: "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300" },
  { value: "rejected", label: "Rejected", color: "bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-300" },
];

export default function JobApplicants() {
  const { jobId } = useParams();
  const { token } = useAuth();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);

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

  const updateDecision = async (
    resumeId: number,
    patch: { rating?: number | null; status?: string }
  ) => {
    if (!token) return;
    setSavingId(resumeId);
    try {
      const res = await fetch(`${API_BASE_URL}/resumes/${resumeId}/decision`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: patch.rating ?? null,
          status: patch.status ?? "new",
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Failed to save decision");
      }
      const updated: Resume = await res.json();
      setResumes((prev) =>
        prev.map((r) => (r.id === resumeId ? updated : r))
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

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
              Sorted highest match score first · Rate candidates and move them through your pipeline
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
            {resumes.map((r) => {
              const statusOpt =
                STATUS_OPTIONS.find((s) => s.value === r.recruiter_status) ||
                STATUS_OPTIONS[0];
              const isSaving = savingId === r.id;

              return (
                <div key={r.id} className="card card-hover p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {r.original_filename}
                        </h2>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusOpt.color}`}
                        >
                          {statusOpt.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Candidate #{r.user_id} · Applied{" "}
                        {new Date(r.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-36 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${scoreBarColor(
                            r.match_score
                          )}`}
                          style={{ width: `${r.match_score ?? 0}%` }}
                        />
                      </div>
                      <span
                        className={`text-2xl font-extrabold ${scoreColor(
                          r.match_score
                        )}`}
                      >
                        {r.match_score ?? "–"}
                      </span>
                    </div>
                  </div>

                  {/* Skills pills */}
                  {r.parsed_data &&
                    Array.isArray(r.parsed_data.skills) &&
                    r.parsed_data.skills.length > 0 && (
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

                  {r.parsed_data?.summary && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 italic">
                      "{r.parsed_data.summary}"
                    </p>
                  )}

                  {r.match_explanation && (
                    <p className="text-slate-600 dark:text-slate-300 text-sm bg-slate-50 dark:bg-slate-950/70 p-4 rounded-xl border border-slate-100 dark:border-slate-800 mb-4">
                      💡 {r.match_explanation}
                    </p>
                  )}

                  {/* Recruiter controls: stars + status */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Star rating */}
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">
                        Your rating:
                      </span>
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = (r.recruiter_rating ?? 0) >= star;
                        return (
                          <button
                            key={star}
                            type="button"
                            disabled={isSaving}
                            onClick={() =>
                              updateDecision(r.id, {
                                rating: star,
                                status: r.recruiter_status,
                              })
                            }
                            className={`text-xl leading-none transition-transform hover:scale-125 disabled:opacity-50 ${
                              active
                                ? "text-amber-400"
                                : "text-slate-300 dark:text-slate-600"
                            }`}
                            title={`${star} star${star > 1 ? "s" : ""}`}
                          >
                            ★
                          </button>
                        );
                      })}
                      {r.recruiter_rating ? (
                        <span className="ml-2 text-xs font-bold text-amber-500">
                          {r.recruiter_rating}/5
                        </span>
                      ) : null}
                    </div>

                    {/* Pipeline status + offer */}
                    <div className="flex items-center gap-3">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Status:
                      </label>
                      <select
                        disabled={isSaving}
                        value={r.recruiter_status}
                        onChange={(e) => {
                          const newStatus = e.target.value;
                          updateDecision(r.id, {
                            rating: r.recruiter_rating,
                            status: newStatus,
                          });
                        }}
                        className="text-sm font-semibold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-60"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      {r.recruiter_status === "offered" && (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          ✅ Offer email sent
                        </span>
                      )}
                      {isSaving && (
                        <span className="text-xs text-slate-400">Saving…</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}