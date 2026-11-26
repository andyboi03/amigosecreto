import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { users, assignments } from '../api';
import { Assignment } from '../types';
import { Save, Gift, AtSign, Shield, ArrowLeft, LogOut, ImagePlus } from 'lucide-react';
import WishlistView, { hasWishlist } from '../components/WishlistView';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [giftRequest, setGiftRequest] = useState(user?.giftRequest || '');
  const [giftLink, setGiftLink] = useState(user?.giftLink || '');
  const [giftImage, setGiftImage] = useState(user?.giftImage || '');
  const [myAssignments, setMyAssignments] = useState<Assignment[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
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
      const updatedUser = await users.updateGiftRequest(giftRequest, giftLink);
      updateUser(updatedUser);
      setGiftLink(updatedUser.giftLink || '');
      setSuccess('¡Tu lista de deseos ha sido guardada!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (file: File | undefined) => {
    if (!file || !user) return;
    setError('');
    setSuccess('');
    setUploadingImage(true);
    try {
      const updatedUser = await users.uploadGiftImage(file);
      updateUser(updatedUser);
      setGiftImage(updatedUser.giftImage || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir la foto');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!user) return;
    setError('');
    setSuccess('');
    setUploadingImage(true);
    try {
      const updatedUser = await users.deleteGiftImage();
      updateUser(updatedUser);
      setGiftImage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al quitar la foto');
    } finally {
      setUploadingImage(false);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <Link to="/dashboard" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} />
            Volver al inicio
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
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
                {hasWishlist(assignment.receiver.giftRequest, assignment.receiver.giftLink, assignment.receiver.giftImage) ? (
                  <div className="profile-assignment-wishlist">
                    <div className="profile-assignment-wishlist-title">Su Lista de Deseos</div>
                    <WishlistView
                      text={assignment.receiver.giftRequest}
                      link={assignment.receiver.giftLink}
                      image={assignment.receiver.giftImage}
                    />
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

            <div className="form-group">
              <label className="form-label" htmlFor="giftLink">Enlace del regalo</label>
              <input
                id="giftLink"
                type="url"
                className="form-input"
                placeholder="https://..."
                value={giftLink}
                onChange={(e) => setGiftLink(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="giftImage">Foto</label>
              <input
                id="giftImage"
                type="file"
                className="form-input"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploadingImage}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleImageChange(file);
                }}
              />
              {giftImage && (
                <div className="wishlist-preview">
                  <img src={giftImage} alt="Tu foto del regalo" />
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleRemoveImage} disabled={uploadingImage}>
                    Quitar foto
                  </button>
                </div>
              )}
              {uploadingImage && (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  <ImagePlus size={16} /> Subiendo foto...
                </p>
              )}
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
