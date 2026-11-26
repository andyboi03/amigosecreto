import { useState, useEffect } from 'react';
import { users as usersApi } from '../../api';
import { User } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Shield, ShieldOff, Trash2 } from 'lucide-react';
import WishlistView, { hasWishlist } from '../../components/WishlistView';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await usersApi.getAll();
      setUsersList(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAdmin = async (userId: string, currentStatus: boolean) => {
    try {
      await usersApi.toggleAdmin(userId, !currentStatus);
      setUsersList(users =>
        users.map(u =>
          u.id === userId ? { ...u, isAdmin: !currentStatus } : u
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al actualizar usuario');
    }
  };

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar a ${userName}? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await usersApi.delete(userId);
      setUsersList(users => users.filter(u => u.id !== userId));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar usuario');
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Administrar Usuarios</h1>
        <p className="page-subtitle">Ver y administrar todos los usuarios registrados</p>
      </div>

      {error && <div className="error-message mb-2">{error}</div>}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Lista de Deseos</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usersList.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                </td>
                <td style={{ color: 'var(--color-text-secondary)' }}>@{user.username}</td>
                <td>
                  {user.isAdmin ? (
                    <span className="badge badge-admin">Admin</span>
                  ) : (
                    <span className="badge badge-inactive">Miembro</span>
                  )}
                </td>
                <td style={{ maxWidth: '280px' }}>
                  {hasWishlist(user.giftRequest, user.giftLink, user.giftImage) ? (
                    <WishlistView
                      text={user.giftRequest}
                      link={user.giftLink}
                      image={user.giftImage}
                      compact
                    />
                  ) : (
                    <span style={{ color: 'var(--color-text-muted)' }}>No definida</span>
                  )}
                </td>
                <td>
                  <div className="actions">
                    {user.id !== currentUser?.id && (
                      <>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleToggleAdmin(user.id, user.isAdmin)}
                          title={user.isAdmin ? 'Quitar admin' : 'Hacer admin'}
                        >
                          {user.isAdmin ? <ShieldOff size={16} /> : <Shield size={16} />}
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(user.id, user.name)}
                          title="Eliminar usuario"
                          style={{ color: 'var(--color-accent-primary)' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                    {user.id === currentUser?.id && (
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Tú</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {usersList.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3 className="empty-state-title">Sin Usuarios Aún</h3>
          <p>Los usuarios aparecerán aquí una vez que se registren.</p>
        </div>
      )}
    </div>
  );
}
