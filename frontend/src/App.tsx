
import Landing from "./pages/Landing";
import JobApplicants from "./pages/recruiter/JobApplicants";
import RecruiterCompany from "./pages/recruiter/RecruiterCompany";
import RecruiterJobs from "./pages/recruiter/RecruiterJobs";
import RecruiterInterviews from "./pages/recruiter/RecruiterInterviews";
import JobDetail from "./pages/JobDetail";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import Navbar from "./components/Navbar"; // Now used below
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs"; // Now used below

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar /> {/* 👈 Here is Navbar being used */}
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<Jobs />} /> {/* 👈 Here is Jobs being used */}
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/" element={<Landing />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/recruiter/company" element={<ProtectedRoute><RecruiterCompany /></ProtectedRoute>} />
<Route path="/recruiter/jobs" element={<ProtectedRoute><RecruiterJobs /></ProtectedRoute>} />
<Route path="/recruiter/interviews" element={<ProtectedRoute><RecruiterInterviews /></ProtectedRoute>} />
<Route path="/recruiter/jobs/:jobId/applicants" element={<ProtectedRoute><JobApplicants /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;