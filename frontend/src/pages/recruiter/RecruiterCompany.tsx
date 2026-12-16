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

  // Check if the recruiter already has a company
  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/companies/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 404) return null; // no company yet — fine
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

  if (loading) return <p className="text-center mt-20 text-gray-500">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">My Company</h1>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {company ? (
        // Show the company profile
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{company.name}</h2>
          {company.description && (
            <p className="text-gray-600 mb-4">{company.description}</p>
          )}
          {company.website && (
            <p className="text-blue-600 text-sm">
              <a href={company.website} target="_blank" rel="noreferrer">
                {company.website}
              </a>
            </p>
          )}
          <p className="text-gray-400 text-xs mt-4">
            Created {new Date(company.created_at).toLocaleDateString()}
          </p>
        </div>
      ) : (
        // Create form
        <form onSubmit={handleCreate} className="bg-white p-8 rounded-xl shadow-lg">
          <p className="text-gray-500 mb-6">
            You don't have a company profile yet. Create one to start posting jobs.
          </p>

          <label className="block mb-4">
            <span className="text-gray-700">Company Name *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </label>

          <label className="block mb-4">
            <span className="text-gray-700">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </label>

          <label className="block mb-6">
            <span className="text-gray-700">Website</span>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Company"}
          </button>
        </form>
      )}
    </div>
  );
}