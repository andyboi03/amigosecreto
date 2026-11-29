import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, User, Users, FolderKanban, LogOut, UserPlus } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const goCreateProfile = () => {
    logout();
    navigate('/register');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand">
          <span className="sidebar-brand-icon">🎁</span>
          <span className="sidebar-brand-text">Mi Amigo Secreto</span>
        </Link>

        <nav className="sidebar-nav">
          <button type="button" className="nav-link" onClick={goCreateProfile}>
            <UserPlus className="nav-link-icon" />
            <span>Crear perfil</span>
          </button>

          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Home className="nav-link-icon" />
            <span>Inicio</span>
          </NavLink>

          <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <User className="nav-link-icon" />
            <span>Mi Perfil</span>
          </NavLink>

          {user?.isAdmin && (
            <div className="sidebar-section">
              <div className="sidebar-section-title">Administrador</div>
              
              <NavLink to="/admin/groups" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <FolderKanban className="nav-link-icon" />
                <span>Grupos</span>
              </NavLink>

              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Users className="nav-link-icon" />
                <span>Usuarios</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">
              {user && getInitials(user.name)}
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.isAdmin ? 'Administrador' : 'Miembro'}</div>
            </div>
            <button className="btn btn-ghost" onClick={handleLogout} title="Cerrar sesión">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
