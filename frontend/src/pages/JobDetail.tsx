import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";
import { useAuth } from "../AuthContext";

interface Job {
  id: number;
  title: string;
  description: string;
  location: string | null;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
}

export default function JobDetail() {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/jobs/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Job not found");
        return res.json();
      })
      .then((data) => setJob(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("job_id", id!);
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE_URL}/resumes/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Upload failed");
      }

      setUploadSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p className="text-center mt-20 text-gray-500">Loading...</p>;
  if (error && !uploading) return <p className="text-center mt-20 text-red-500">{error}</p>;
  if (!job) return null;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link to="/jobs" className="text-blue-600 hover:underline mb-6 inline-block">
        &larr; Back to Jobs
      </Link>

      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{job.title}</h1>

        <div className="flex gap-4 text-sm text-gray-500 mb-6 border-b border-gray-100 pb-4">
          <span>{job.location || "Remote"}</span>
          <span className="capitalize">{job.employment_type.replace("_", " ")}</span>
          {job.salary_min && job.salary_max && (
            <span className="text-green-600 font-semibold">
              ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}
            </span>
          )}
        </div>

        <div className="prose max-w-none text-gray-700">
          <p className="whitespace-pre-wrap">{job.description}</p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Apply for this job</h3>

          {!user ? (
            <p className="text-gray-600">
              Please <Link to="/login" className="text-blue-600 hover:underline">log in</Link> to apply.
            </p>
          ) : user.role !== "candidate" ? (
            <p className="text-gray-600">Only candidates can apply to jobs.</p>
          ) : uploadSuccess ? (
            <div className="bg-green-100 text-green-700 p-4 rounded-md">
              ✅ Application submitted successfully!
            </div>
          ) : (
            <div>
              <input
                type="file"
                accept=".pdf"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload PDF Resume"}
              </button>
              <p className="text-sm text-gray-500 mt-2">Only PDF files are accepted.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}