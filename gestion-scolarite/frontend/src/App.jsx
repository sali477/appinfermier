import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { EtudiantsPage } from './pages/admin/EtudiantsPage';
import { FilieresPage } from './pages/admin/FilieresPage';
import { SemestresPage } from './pages/admin/SemestresPage';
import { ModulesPage } from './pages/admin/ModulesPage';
import { InscriptionsPage } from './pages/admin/InscriptionsPage';
import { NotesPage } from './pages/admin/NotesPage';
import { ResultatsPage } from './pages/admin/ResultatsPage';

import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentProfilPage } from './pages/student/StudentProfilPage';
import { StudentInscriptionsPage } from './pages/student/StudentInscriptionsPage';
import { StudentModulesPage } from './pages/student/StudentModulesPage';
import { StudentNotesPage } from './pages/student/StudentNotesPage';
import { StudentResultatsPage } from './pages/student/StudentResultatsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/changer-mot-de-passe"
            element={
              <ProtectedRoute allowMustChange>
                <ChangePasswordPage />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/etudiants"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <EtudiantsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/filieres"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <FilieresPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/semestres"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <SemestresPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/modules"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <ModulesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inscriptions"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <InscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notes"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <NotesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/resultats"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <ResultatsPage />
              </ProtectedRoute>
            }
          />

          {/* Student routes */}
          <Route
            path="/etudiant"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/profil"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentProfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/inscriptions"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentInscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/modules"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentModulesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/notes"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentNotesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/etudiant/resultats"
            element={
              <ProtectedRoute allowedRole="ETUDIANT">
                <StudentResultatsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
