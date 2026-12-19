import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";
import { useAuth } from "../AuthContext";

interface Job {
  id: number;
  company_id: number;
  title: string;
  description: string;
  location: string | null;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
}

interface Company {
  id: number;
  name: string;
  description: string | null;
  website: string | null;
  owner_email: string | null;
}

export default function JobDetail() {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [startingInterview, setStartingInterview] = useState(false);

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

  // Fetch company info once we know the job's company_id
  useEffect(() => {
    if (!job?.company_id) return;
    fetch(`${API_BASE_URL}/companies/${job.company_id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setCompany(data))
      .catch(() => {});
  }, [job?.company_id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setUploading(true);
    setUploadError("");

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
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleStartInterview = async () => {
    if (!token || !id) return;
    setStartingInterview(true);
    setUploadError("");
    try {
      const res = await fetch(`${API_BASE_URL}/interviews/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ job_id: Number(id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not start interview");
      window.location.href = `/interviews/${data.session.id}`;
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setStartingInterview(false);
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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 transition-colors">
        <div className="card p-8 text-center max-w-md">
          <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Job not found</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{error}</p>
          <Link to="/jobs" className="btn-primary text-sm">
            ← Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-6 transition-colors">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 mb-6 transition"
        >
          ← Back to all jobs
        </Link>

        {/* Main Job Card */}
        <div className="card p-8 md:p-10 mb-6">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800/60">
              {job.employment_type.replace("_", " ")}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              📍 {job.location || "Remote"}
            </span>
            {job.salary_min && job.salary_max && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/60">
                💰 ${job.salary_min.toLocaleString()} – ${job.salary_max.toLocaleString()}
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6">
            {job.title}
          </h1>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
              Job Description
            </h2>
            <div className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-[15px]">
              {job.description}
            </div>
          </div>

          {/* Company Info */}
          {company && (
            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
                About the Company
              </h2>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shrink-0 shadow-md">
                  {company.name[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-extrabold text-slate-900 dark:text-white text-lg">
                    {company.name}
                  </p>
                  {company.description && (
                    <p className="text-slate-600 dark:text-slate-300 text-sm mt-1 leading-relaxed">
                      {company.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 mt-3 text-xs font-semibold">
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        🌐 {company.website}
                      </a>
                    )}
                    {company.owner_email && (
                      <a
                        href={`mailto:${company.owner_email}`}
                        className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        📧 {company.owner_email}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AI Apply Card */}
        <div className="card p-8 md:p-10 border-blue-200/70 dark:border-blue-900/50 bg-linear-to-br from-white via-blue-50/30 to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
              AI
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Apply with AI Screening
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Upload your PDF resume — our AI extracts your skills and scores your match instantly.
              </p>
            </div>
          </div>

          <div className="mt-6">
            {!user ? (
              <div className="bg-white/80 dark:bg-slate-950/70 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-slate-600 dark:text-slate-300 text-sm font-medium">
                  Please log in as a candidate to apply for this role.
                </p>
                <Link to="/login" className="btn-primary text-sm shrink-0">
                  Log In to Apply
                </Link>
              </div>
            ) : user.role !== "candidate" ? (
              <div className="bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 p-4 rounded-xl border border-amber-200 dark:border-amber-800/60 text-sm font-medium">
                Only candidate accounts can apply to jobs. You are currently logged in as a recruiter.
              </div>
            ) : (
              <div>
                {uploadError && (
                  <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 p-3 rounded-xl mb-4 text-sm font-medium">
                    {uploadError}
                  </div>
                )}

                {uploadSuccess ? (
                  <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 p-6 rounded-2xl mb-6">
                    <p className="font-bold text-lg mb-1">✅ Application submitted!</p>
                    <p className="text-sm text-emerald-700 dark:text-emerald-400">
                      Your PDF resume is being parsed and scored against this job in the background. The recruiter will see your match score and AI explanation shortly.
                    </p>
                  </div>
                ) : (
                  <>
                    <input
                      type="file"
                      accept=".pdf"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    <div
                      onClick={() => !uploading && fileInputRef.current?.click()}
                      className="cursor-pointer border-2 border-dashed border-blue-300/80 dark:border-blue-700/70 hover:border-blue-500 dark:hover:border-blue-400 bg-white/70 dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-950 p-8 rounded-2xl text-center transition-all group"
                    >
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                      <p className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                        {uploading ? "Uploading & queueing AI..." : "Click to upload your PDF resume"}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        Only text-based .pdf files are accepted
                      </p>
                    </div>
                  </>
                )}

                {/* Start AI Interview option */}
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Or skip the resume and jump into an AI screening interview:
                  </p>
                  <button
                    onClick={handleStartInterview}
                    disabled={startingInterview}
                    className="btn-secondary text-sm disabled:opacity-60"
                  >
                    {startingInterview ? "Starting interview..." : "🎙️ Start AI Interview →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}