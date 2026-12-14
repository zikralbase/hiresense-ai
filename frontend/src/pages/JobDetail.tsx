import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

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
  const { id } = useParams(); // Grabs the :id from the URL
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/jobs/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Job not found");
        return res.json();
      })
      .then((data) => setJob(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]); // Re-run if the ID changes

  if (loading) return <p className="text-center mt-20 text-gray-500">Loading...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;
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
      </div>
    </div>
  );
}