import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white p-8 rounded-xl shadow-lg mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-gray-500 mt-1">
                {user?.email} · <span className="capitalize">{user?.role}</span>
              </p>
            </div>
            <button
              onClick={logout}
              className="bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {user?.role === "candidate" ? (
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">Find your next role</h2>
            <Link
              to="/jobs"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Browse Jobs & Apply &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/recruiter/company"
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">My Company</h3>
              <p className="text-gray-500 text-sm">Create or edit your company profile</p>
            </Link>
            <Link
              to="/recruiter/jobs"
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">My Jobs</h3>
              <p className="text-gray-500 text-sm">Post jobs and see applicants</p>
            </Link>
            <Link
              to="/recruiter/interviews"
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">Interviews</h3>
              <p className="text-gray-500 text-sm">View AI interview reports</p>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}