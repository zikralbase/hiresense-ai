import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <button
            onClick={logout}
            className="bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
        
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 mb-6">
          <h2 className="text-xl font-semibold text-blue-800 mb-2">Welcome!</h2>
          <p className="text-blue-700">Email: {user?.email}</p>
          <p className="text-blue-700 capitalize">Role: {user?.role}</p>
        </div>

        {/* NEW: Add a quick button to go to the Job Board */}
        <div className="mt-6">
          <Link
            to="/jobs"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            Browse Jobs & Apply &rarr;
          </Link>
        </div>

      </div>
    </div>
  );
}