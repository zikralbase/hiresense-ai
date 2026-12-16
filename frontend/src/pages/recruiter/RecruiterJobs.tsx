import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../../api";
import { useAuth } from "../../AuthContext";

interface Job {
  id: number;
  title: string;
  location: string | null;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  is_active: boolean;
  created_at: string;
}

export default function RecruiterJobs() {
  const { token } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Job form state
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("full_time");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadJobs = () => {
    if (!token) return;
    fetch(`${API_BASE_URL}/jobs/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load your jobs");
        return res.json();
      })
      .then((data) => setJobs(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, [token]);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(`${API_BASE_URL}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          location: location || null,
          employment_type: employmentType,
          salary_min: salaryMin ? parseInt(salaryMin) : null,
          salary_max: salaryMax ? parseInt(salaryMax) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to post job");
      
      // Reset form and refresh list
      setTitle("");
      setDescription("");
      setLocation("");
      setEmploymentType("full_time");
      setSalaryMin("");
      setSalaryMax("");
      setShowForm(false);
      loadJobs();
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-center mt-20 text-gray-500">Loading...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;

  const totalJobs = jobs.length;
  const activeJobs = jobs.filter((j) => j.is_active).length;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Jobs</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "+ Post a Job"}
        </button>
      </div>

      {/* Analytics cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <p className="text-gray-500 text-sm">Total Jobs</p>
          <p className="text-3xl font-bold text-blue-600">{totalJobs}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md">
          <p className="text-gray-500 text-sm">Active Jobs</p>
          <p className="text-3xl font-bold text-green-600">{activeJobs}</p>
        </div>
      </div>

      {/* Post a Job Form */}
      {showForm && (
        <form onSubmit={handleCreateJob} className="bg-white p-8 rounded-xl shadow-lg mb-6">
          <h2 className="text-xl font-bold mb-4">Post a New Job</h2>
          {formError && (
            <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
              {formError}
            </div>
          )}

          <label className="block mb-4">
            <span className="text-gray-700">Job Title *</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </label>

          <label className="block mb-4">
            <span className="text-gray-700">Description *</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className="block">
              <span className="text-gray-700">Location</span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Remote"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </label>

            <label className="block">
              <span className="text-gray-700">Employment Type</span>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <label className="block">
              <span className="text-gray-700">Salary Min ($)</span>
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </label>

            <label className="block">
              <span className="text-gray-700">Salary Max ($)</span>
              <input
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Posting..." : "Post Job"}
          </button>
        </form>
      )}

      {/* Existing job list */}
      {jobs.length === 0 ? (
        <p className="text-gray-500">You haven't posted any jobs yet.</p>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white p-6 rounded-xl shadow-md flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-800">{job.title}</h2>
                <p className="text-gray-500 text-sm">
                  {job.location || "Remote"} · {job.employment_type.replace("_", " ")}
                </p>
              </div>
              <Link
                to={`/recruiter/jobs/${job.id}/applicants`}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                View Applicants
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}