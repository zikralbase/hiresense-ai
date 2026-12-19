import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../api";
import { useAuth } from "../../AuthContext";

interface Company {
  id: number;
  name: string;
  description: string | null;
  website: string | null;
  logo_url: string | null;
  owner_id: number;
  created_at: string;
}

export default function RecruiterCompany() {
  const { token } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/companies/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 404) return null;
        if (!res.ok) throw new Error("Failed to load company");
        return res.json();
      })
      .then((data) => setCompany(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/companies/me`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description: description || null,
          website: website || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to create company");
      setCompany(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-6 transition-colors">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <span className="badge-ai mb-3">Recruiter Profile</span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            My Company
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Set up your company profile to post jobs and receive AI-ranked applicants.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 p-3.5 rounded-xl mb-6 text-sm font-medium">
            {error}
          </div>
        )}

        {company ? (
          <div className="card p-8 md:p-10">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-2xl font-extrabold shadow-md shrink-0">
                {company.name[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                  {company.name}
                </h2>
                {company.description && (
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {company.description}
                  </p>
                )}
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    🌐 {company.website}
                  </a>
                )}
                <p className="text-slate-400 dark:text-slate-500 text-xs mt-4">
                  Created on {new Date(company.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="card p-8 md:p-10">
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              You don't have a company profile yet. Create one to start posting jobs.
            </p>

            <label className="block mb-5">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Company Name *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme Corp"
                className="mt-1.5 block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition"
                required
              />
            </label>

            <label className="block mb-5">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Description
              </span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="What does your company do?"
                className="mt-1.5 block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition"
              />
            </label>

            <label className="block mb-6">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Website
              </span>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
                className="mt-1.5 block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition"
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-60"
            >
              {saving ? "Creating..." : "Create Company →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}