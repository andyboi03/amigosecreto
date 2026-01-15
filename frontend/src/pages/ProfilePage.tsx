import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { users, assignments } from '../api';
import { User, Assignment } from '../types';
import { Save, Gift, AtSign, Shield } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [giftRequest, setGiftRequest] = useState(user?.giftRequest || '');
  const [myAssignments, setMyAssignments] = useState<Assignment[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const data = await assignments.getMine();
      setMyAssignments(data);
    } catch (err) {
      console.error('Error al cargar asignaciones:', err);
    } finally {
      setLoadingAssignments(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updatedUser = await users.updateGiftRequest(giftRequest);
      updateUser(updatedUser as User);
      setSuccess('¡Tu lista de deseos ha sido guardada!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Mi Perfil</h1>
        <p className="page-subtitle">Administra tu cuenta y lista de deseos</p>
      </div>

      {/* Tarjeta de Asignación Secreta */}
      {!loadingAssignments && myAssignments.length > 0 && (
        <div className="profile-assignment-section">
          {myAssignments.map((assignment) => (
            <div key={assignment.id} className="profile-assignment-card">
              <div className="profile-assignment-card-header">
                <span>🎁</span>
                <span>Tu Asignación Secreta</span>
              </div>
              <div className="profile-assignment-card-body">
                <div className="profile-assignment-label">Le regalarás a</div>
                <div className="profile-assignment-name">{assignment.receiver.name}</div>
                <div className="profile-assignment-group">
                  en <strong>{assignment.group.name}</strong>
                  {assignment.group.budget && ` • Presupuesto: $${assignment.group.budget}`}
                </div>
                {assignment.receiver.giftRequest ? (
                  <div className="profile-assignment-wishlist">
                    <div className="profile-assignment-wishlist-title">Su Lista de Deseos</div>
                    <div className="profile-assignment-wishlist-text">
                      "{assignment.receiver.giftRequest}"
                    </div>
                  </div>
                ) : (
                  <div className="profile-assignment-wishlist">
                    <div className="profile-assignment-wishlist-text" style={{ fontStyle: 'italic', color: 'var(--color-text-muted)' }}>
                      Aún no tiene lista — ¡sorpréndelo! ✨
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-2">
        {/* Tarjeta de Información */}
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-accent-primary), var(--color-gold))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: '600',
                color: 'white',
                margin: '0 auto 1rem',
              }}
            >
              {user && getInitials(user.name)}
            </div>
            <h2 style={{ marginBottom: '0.25rem' }}>{user?.name}</h2>
            {user?.isAdmin && <span className="badge badge-admin">Admin</span>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-text-secondary)' }}>
              <AtSign size={18} />
              <span>{user?.username}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-text-secondary)' }}>
              <Shield size={18} />
              <span>{user?.isAdmin ? 'Administrador' : 'Miembro'}</span>
            </div>
          </div>
        </div>

        {/* Tarjeta de Lista de Deseos */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="card-icon gold">
                <Gift size={24} />
              </div>
              <div>
                <h3 className="card-title">Lista de Deseos</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', margin: 0 }}>
                  Ayuda a tu Amigo Secreto a encontrar el regalo perfecto
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {error && <div className="error-message mb-2">{error}</div>}
            {success && <div className="success-message mb-2">{success}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="giftRequest">
                ¿Qué te gustaría recibir?
              </label>
              <textarea
                id="giftRequest"
                className="form-input"
                placeholder="Comparte tus intereses, hobbies, colores favoritos, tallas, o ideas específicas de regalos..."
                value={giftRequest}
                onChange={(e) => setGiftRequest(e.target.value)}
                rows={5}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={18} />
              {saving ? 'Guardando...' : 'Guardar Lista'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
