import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { groups as groupsApi, users as usersApi, assignments as assignmentsApi } from '../../api';
import { Group, User, Assignment } from '../../types';
import { ArrowLeft, UserPlus, Trash2, Shuffle, X, Users, Gift, AlertCircle } from 'lucide-react';

export default function AdminGroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [group, setGroup] = useState<Group | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [_groupAssignments, setGroupAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [groupData, usersData, assignmentsData] = await Promise.all([
        groupsApi.getOne(id!),
        usersApi.getAll(),
        assignmentsApi.getForGroup(id!),
      ]);
      setGroup(groupData);
      setAllUsers(usersData);
      setGroupAssignments(assignmentsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUserId) return;
    setAddingMember(true);

    try {
      await groupsApi.addMember(id!, selectedUserId);
      await loadData();
      setShowAddMemberModal(false);
      setSelectedUserId('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al agregar miembro');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId: string, userName: string) => {
    if (!confirm(`¿Eliminar a ${userName} de este grupo?`)) return;

    try {
      await groupsApi.removeMember(id!, userId);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar miembro');
    }
  };

  const handleGenerateAssignments = async () => {
    if (!confirm('Esto asignará al azar a cada miembro para regalar a otro. ¿Continuar?')) {
      return;
    }

    setGenerating(true);
    try {
      await assignmentsApi.generate(id!);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al generar asignaciones');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteAssignments = async () => {
    if (!confirm('Esto eliminará todas las asignaciones actuales. Los miembros deberán ser reasignados. ¿Continuar?')) {
      return;
    }

    try {
      await assignmentsApi.deleteForGroup(id!);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar asignaciones');
    }
  };

  // Obtener usuarios que no están en este grupo
  const availableUsers = allUsers.filter(
    (user) => !group?.members?.some((m) => m.userId === user.id)
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
      </div>
    );
  }

  if (error || !group) {
    return (
      <div>
        <div className="error-message">{error || 'Grupo no encontrado'}</div>
        <Link to="/admin/groups" className="btn btn-secondary mt-2">
          <ArrowLeft size={18} />
          Volver a Grupos
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <Link to="/admin/groups" className="btn btn-ghost" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
          <ArrowLeft size={18} />
          Volver a Grupos
        </Link>
        <h1 className="page-title">{group.name}</h1>
        <p className="page-subtitle">{group.description || 'Sin descripción'}</p>
        {group.budget && (
          <p className="page-subtitle">Presupuesto: ${group.budget}</p>
        )}
      </div>

      <div className="grid grid-2">
        {/* Sección de Miembros */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="card-icon emerald">
                <Users size={24} />
              </div>
              <div>
                <h3 className="card-title">Miembros ({group.members?.length || 0})</h3>
              </div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setShowAddMemberModal(true)}
              disabled={availableUsers.length === 0}
            >
              <UserPlus size={16} />
              Agregar
            </button>
          </div>

          {group.members && group.members.length > 0 ? (
            <div className="member-list">
              {group.members.map((member) => (
                <div key={member.id} className="member-item">
                  <div className="member-info">
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-accent-primary), var(--color-gold))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        color: 'white',
                      }}
                    >
                      {member.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div>
                      <div className="member-name">{member.user.name}</div>
                      <div className="member-email">@{member.user.username}</div>
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleRemoveMember(member.userId, member.user.name)}
                    title="Eliminar miembro"
                    style={{ color: 'var(--color-accent-primary)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p>Sin miembros aún. ¡Agrega algunos miembros para comenzar!</p>
            </div>
          )}
        </div>

        {/* Sección de Asignaciones */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="card-icon gold">
                <Gift size={24} />
              </div>
              <div>
                <h3 className="card-title">Asignaciones</h3>
              </div>
            </div>
          </div>

          {!group.assignmentsGenerated ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎲</div>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                {(group.members?.length || 0) < 2
                  ? 'Agrega al menos 2 miembros para generar asignaciones'
                  : '¡Listo para hacer el sorteo secreto!'}
              </p>
              <button
                className="btn btn-success"
                onClick={handleGenerateAssignments}
                disabled={generating || (group.members?.length || 0) < 2}
              >
                <Shuffle size={18} />
                {generating ? 'Generando...' : 'Generar Asignaciones'}
              </button>
            </div>
          ) : (
            <>
              <div style={{ background: 'var(--color-emerald-glow)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--color-emerald)' }}>✓ ¡Asignaciones generadas!</span>
              </div>

              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤫</div>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
                  Se han realizado <strong>{group.members?.length || 0} asignaciones secretas</strong>
                </p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  Cada miembro puede ver a quién le regala en su perfil
                </p>
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={handleDeleteAssignments}
                >
                  <Trash2 size={16} />
                  Reiniciar Asignaciones
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Agregar Miembro */}
      {showAddMemberModal && (
        <div className="modal-overlay" onClick={() => setShowAddMemberModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Agregar Miembro</h2>
              <button className="modal-close" onClick={() => setShowAddMemberModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {availableUsers.length > 0 ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="userId">Seleccionar Usuario</label>
                  <select
                    id="userId"
                    className="form-select"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value="">Selecciona un usuario...</option>
                    {availableUsers.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} (@{user.username})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '1rem' }}>
                  <AlertCircle size={24} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                  <p>Todos los usuarios registrados ya son miembros de este grupo.</p>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddMemberModal(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddMember}
                disabled={addingMember || !selectedUserId}
              >
                {addingMember ? 'Agregando...' : 'Agregar Miembro'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
