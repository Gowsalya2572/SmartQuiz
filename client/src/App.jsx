import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage      from './pages/LandingPage';
import LoginPage        from './pages/LoginPage';
import RegisterPage     from './pages/RegisterPage';
import DashboardPage    from './pages/DashboardPage';
import CreateQuizPage   from './pages/CreateQuizPage';
import QuizAttemptPage  from './pages/QuizAttemptPage';
import QuizResultPage   from './pages/QuizResultPage';
import QuizHistoryPage  from './pages/QuizHistoryPage';
import ProfilePage      from './pages/ProfilePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth pages */}
        <Route element={<AuthLayout />}>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected app pages */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard"          element={<DashboardPage />} />
          <Route path="/create-quiz"        element={<CreateQuizPage />} />
          <Route path="/quiz/:id/attempt"   element={<QuizAttemptPage />} />
          <Route path="/quiz/:id/result"    element={<QuizResultPage />} />
          <Route path="/attempt/:id/result" element={<QuizResultPage />} />
          <Route path="/history"            element={<QuizHistoryPage />} />
          <Route path="/profile"            element={<ProfilePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
