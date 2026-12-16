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

  if (loading) return <p className="text-center mt-20 text-gray-500">Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Interviews</h1>
      {interviews.length === 0 ? (
        <p className="text-gray-500">No interviews yet.</p>
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <div key={iv.id} className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex justify-between">
                <div>
                  <h2 className="text-lg font-bold">Interview #{iv.id}</h2>
                  <p className="text-sm text-gray-500">
                    Candidate #{iv.candidate_id} · Job #{iv.job_id}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    iv.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {iv.status}
                </span>
              </div>
              {iv.final_report && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-blue-600">
                    View report
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                    {iv.final_report}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}