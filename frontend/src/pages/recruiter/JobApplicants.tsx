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

  if (loading) return <p className="text-center mt-20 text-gray-500">Loading...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <Link to="/recruiter/jobs" className="text-blue-600 hover:underline mb-6 inline-block">
        &larr; Back to Jobs
      </Link>
      <h1 className="text-3xl font-bold mb-6">Applicants</h1>
      {resumes.length === 0 ? (
        <p className="text-gray-500">No applicants yet.</p>
      ) : (
        <div className="space-y-4">
          {resumes.map((r) => (
            <div key={r.id} className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-bold">{r.original_filename}</h2>
                  <p className="text-sm text-gray-500">Candidate #{r.user_id}</p>
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {r.match_score ?? "–"}
                </span>
              </div>
              {r.match_explanation && (
                <p className="text-gray-600 mt-3 text-sm">{r.match_explanation}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}