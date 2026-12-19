import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../api";
import { useAuth } from "../../AuthContext";

interface Interview {
  id: number;
  candidate_id: number;
  job_id: number;
  status: string;
  final_report: string | null;
  created_at: string;
}

export default function RecruiterInterviews() {
  const { token } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/interviews`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setInterviews(data))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-6 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <span className="badge-ai mb-2">AI Screening Records</span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Interviews
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Review AI-evaluated screening interviews for your job applicants.
          </p>
        </div>

        {interviews.length === 0 ? (
          <div className="card p-12 text-center text-slate-500 dark:text-slate-400">
            No interviews yet. Once candidates take AI screening interviews, their reports will appear here.
          </div>
        ) : (
          <div className="space-y-5">
            {interviews.map((iv) => (
              <div key={iv.id} className="card p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Interview #{iv.id}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      Candidate #{iv.candidate_id} · Job #{iv.job_id} ·{" "}
                      {new Date(iv.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider w-fit ${
                      iv.status === "completed"
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                        : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
                    }`}
                  >
                    {iv.status}
                  </span>
                </div>

                {iv.final_report && (
                  <details className="mt-4 group">
                    <summary className="cursor-pointer text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline">
                      View AI Evaluation Report
                    </summary>
                    <pre className="mt-3 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/70 p-5 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed font-sans">
                      {iv.final_report}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}