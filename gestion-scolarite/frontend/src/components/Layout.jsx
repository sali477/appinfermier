import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/etudiants', label: 'Étudiants', icon: Users },
  { to: '/admin/filieres', label: 'Filières', icon: Layers },
  { to: '/admin/semestres', label: 'Semestres', icon: CalendarRange },
  { to: '/admin/modules', label: 'Modules', icon: BookOpen },
  { to: '/admin/inscriptions', label: 'Inscriptions', icon: ClipboardCheck },
  { to: '/admin/notes', label: 'Notes & Historique', icon: FileSpreadsheet },
  { to: '/admin/resultats', label: 'Résultats', icon: Award },
];

const STUDENT_LINKS = [
  { to: '/etudiant', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/etudiant/profil', label: 'Mon profil', icon: User },
  { to: '/etudiant/inscriptions', label: 'Mes inscriptions', icon: ClipboardCheck },
  { to: '/etudiant/modules', label: 'Mes modules', icon: BookOpen },
  { to: '/etudiant/notes', label: 'Mes notes', icon: FileSpreadsheet },
  { to: '/etudiant/resultats', label: 'Mes résultats', icon: Award },
];

export function Layout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = user?.role === 'ADMIN' ? ADMIN_LINKS : STUDENT_LINKS;

  const displayName =
    user?.nom && user?.prenom
      ? `${user.prenom} ${user.nom}`
      : user?.username || 'Utilisateur';

  const initials =
    user?.nom && user?.prenom
      ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase()
      : (user?.username || 'U').slice(0, 2).toUpperCase();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-title">
            <div className="sidebar-logo">
              <GraduationCap size={20} color="#0b2545" />
            </div>
            <div>
              <h2>Scolarité</h2>
              <span>Portail Universitaire</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">
            {user?.role === 'ADMIN' ? 'Administration' : 'Espace Étudiant'}
          </div>

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label" style={{ marginTop: '0.75rem' }}>
            Sécurité
          </div>
          <NavLink
            to="/changer-mot-de-passe"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <KeyRound size={18} />
            <span>Mot de passe</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-chip-info">
              <div className="user-chip-name">{displayName}</div>
              <div className="user-chip-role">
                {user?.role === 'ADMIN' ? 'Administrateur' : user?.email || user?.cne}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost-danger btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="topbar-title">{title}</h1>
          </div>
          <div className="topbar-right">
            <span className="badge badge-info">
              {user?.role === 'ADMIN' ? 'Espace Administrateur' : `CNE : ${user?.cne}`}
            </span>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
