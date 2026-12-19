import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { ThemeProvider } from "./ThemeContext";
import ProtectedRoute from "./ProtectedRoute";
import Navbar from "./components/Navbar";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import InterviewChat from "./pages/InterviewChat";

import RecruiterCompany from "./pages/recruiter/RecruiterCompany";
import RecruiterJobs from "./pages/recruiter/RecruiterJobs";
import RecruiterInterviews from "./pages/recruiter/RecruiterInterviews";
import JobApplicants from "./pages/recruiter/JobApplicants";

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* AI Interview Chat */}
            <Route
              path="/interviews/:id"
              element={
                <ProtectedRoute>
                  <InterviewChat />
                </ProtectedRoute>
              }
            />

            {/* Recruiter-only pages */}
            <Route
              path="/recruiter/company"
              element={
                <ProtectedRoute>
                  <RecruiterCompany />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs"
              element={
                <ProtectedRoute>
                  <RecruiterJobs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/interviews"
              element={
                <ProtectedRoute>
                  <RecruiterInterviews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs/:jobId/applicants"
              element={
                <ProtectedRoute>
                  <JobApplicants />
                </ProtectedRoute>
              }
            />

            {/* Fallback: unknown routes → jobs */}
            <Route path="*" element={<Navigate to="/jobs" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;