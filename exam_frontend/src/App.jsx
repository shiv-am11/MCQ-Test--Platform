
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import StudentLogin from "./pages/StudentLogin";
import FacultyLogin from "./pages/FacultyLogin";
import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import ExamPage from "./components/Exam";
import ResultPage from "./components/ResultPage";
import AddExam from "./pages/AddExam";
import McqUpload from "./components/mcqUpload";

const ProtectedStudentRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("isStudentLoggedIn");
  return isLoggedIn ? children : <Navigate to="/student-login" replace />;
};

const ProtectedFacultyRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("isFacultyLoggedIn");
  return isLoggedIn ? children : <Navigate to="/faculty-login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/faculty-login" element={<FacultyLogin />} />
        <Route path="/upload-mcq" element={<McqUpload />} />

        <Route
          path="/student-dashboard"
          element={
            <ProtectedStudentRoute>
              <StudentDashboard />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/test/:testId"
          element={
            <ProtectedStudentRoute>
              <ExamPage />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/result"
          element={
            <ProtectedStudentRoute>
              <ResultPage />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/faculty-dashboard"
          element={
            <ProtectedFacultyRoute>
              <FacultyDashboard />
            </ProtectedFacultyRoute>
          }
        />
        <Route
          path="/add-exam"
          element={
            <ProtectedFacultyRoute>
              <AddExam />
            </ProtectedFacultyRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
