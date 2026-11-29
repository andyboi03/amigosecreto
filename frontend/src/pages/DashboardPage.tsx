import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assignments, groups } from '../api';
import { Assignment, Group } from '../types';
import { Gift, Users, DollarSign, UserPlus } from 'lucide-react';
import WishlistView, { hasWishlist } from '../components/WishlistView';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [myAssignments, setMyAssignments] = useState<Assignment[]>([]);
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [assignmentsData, groupsData] = await Promise.all([
        assignments.getMine(),
        groups.getAll(),
      ]);
      setMyAssignments(assignmentsData);
      setMyGroups(groupsData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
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
      <div className="page-header flex-between" style={{ alignItems: 'flex-start', gap: '1rem' }}>
        <div>
          <h1 className="page-title">¡Hola, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="page-subtitle">
            {myAssignments.length > 0
              ? '¡Aquí está a quién le regalarás este año!'
              : 'Tu asignación secreta aparecerá aquí una vez que se haga el sorteo.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            logout();
            navigate('/register');
          }}
        >
          <UserPlus size={18} />
          Crear perfil
        </button>
      </div>

      {/* Asignaciones */}
      {myAssignments.length > 0 ? (
        <div className="grid grid-2 mb-3">
          {myAssignments.map((assignment) => (
            <div key={assignment.id} className="assignment-card">
              <div className="assignment-emoji">🎁</div>
              <div className="assignment-label">Le regalarás a</div>
              <div className="assignment-name">{assignment.receiver.name}</div>
              <div className="assignment-group">
                en <strong>{assignment.group.name}</strong>
                {assignment.group.budget && ` • Presupuesto: $${assignment.group.budget}`}
              </div>
              
              {hasWishlist(assignment.receiver.giftRequest, assignment.receiver.giftLink, assignment.receiver.giftImage) ? (
                <div className="assignment-wishlist">
                  <div className="assignment-wishlist-title">Su Lista de Deseos</div>
                  <WishlistView
                    text={assignment.receiver.giftRequest}
                    link={assignment.receiver.giftLink}
                    image={assignment.receiver.giftImage}
                  />
                </div>
              ) : (
                <div className="assignment-wishlist">
                  <div className="assignment-wishlist-content" style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                    Aún no tiene lista - ¡sorpréndelo! ✨
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="card mb-3">
          <div className="no-assignment">
            <div className="no-assignment-icon">🎲</div>
            <h3>Sin Asignaciones Aún</h3>
            <p>El sorteo aún no se ha realizado. ¡Vuelve pronto!</p>
          </div>
        </div>
      )}

      {/* Mis Grupos */}
      <div className="page-header">
        <h2 className="page-title" style={{ fontSize: '1.5rem' }}>Mis Grupos</h2>
      </div>

      {myGroups.length > 0 ? (
        <div className="grid grid-3">
          {myGroups.map((group) => (
            <div key={group.id} className="card group-card">
              <div className="group-card-header">
                <div className="group-info">
                  <h3>{group.name}</h3>
                  {group.description && (
                    <p className="group-description">{group.description}</p>
                  )}
                </div>
                {group.assignmentsGenerated ? (
                  <span className="badge badge-active">Sorteo Listo</span>
                ) : (
                  <span className="badge badge-inactive">Pendiente</span>
                )}
              </div>

              <div className="group-meta">
                <div className="group-meta-item">
                  <Users size={16} />
                  <span>{group._count?.members || group.members?.length || 0} miembros</span>
                </div>
                {group.budget && (
                  <div className="group-meta-item">
                    <DollarSign size={16} />
                    <span>${group.budget} presupuesto</span>
                  </div>
                )}
              </div>

              {group.members && group.members.length > 0 && (
                <div className="member-list">
                  {group.members.map((member) => (
                    <div key={member.id} className="member-item">
                      <div className="member-info">
                        <div>
                          <div className="member-name">{member.user.name}</div>
                          <div className="member-email">@{member.user.username}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3 className="empty-state-title">Sin Grupos Aún</h3>
          <p>No has sido agregado a ningún grupo de intercambio todavía.</p>
        </div>
      )}

      {/* Tip para actualizar lista de deseos */}
      <div className="card mt-3" style={{ background: 'var(--color-gold-glow)', borderColor: 'var(--color-gold)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Gift size={24} color="var(--color-gold)" />
          <div>
            <strong style={{ color: 'var(--color-gold)' }}>¡Tip!</strong>
            <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
              Actualiza tu <Link to="/profile">lista de deseos en tu perfil</Link> para ayudar a tu amigo secreto a encontrar el regalo perfecto.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
