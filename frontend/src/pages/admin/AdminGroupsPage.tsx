import { useState, useEffect, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { groups as groupsApi } from '../../api';
import { Group } from '../../types';
import { Plus, Users, Settings, Trash2, X, Copy, Check } from 'lucide-react';

export default function AdminGroupsPage() {
  const [groupsList, setGroupsList] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  
  // Estado del formulario
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCode, setFormCode] = useState('');
  const [saving, setSaving] = useState(false);

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const data = await groupsApi.getAllAdmin();
      setGroupsList(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar grupos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const newGroup = await groupsApi.create({
        name: formName,
        description: formDescription || undefined,
        joinCode: formCode.toUpperCase() || undefined,
      });
      setGroupsList([newGroup, ...groupsList]);
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al crear grupo');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGroup = async (groupId: string, groupName: string) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar "${groupName}"? También se eliminarán todas las asignaciones.`)) {
      return;
    }

    try {
      await groupsApi.delete(groupId);
      setGroupsList(groups => groups.filter(g => g.id !== groupId));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar grupo');
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormCode('');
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
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Administrar Grupos</h1>
          <p className="page-subtitle">Crear y administrar grupos de intercambio</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} />
          Nuevo Grupo
        </button>
      </div>

      {error && <div className="error-message mb-2">{error}</div>}

      {groupsList.length > 0 ? (
        <div className="grid grid-3">
          {groupsList.map((group) => (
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

              <div className="group-code-display">
                <span className="group-code-label">Código:</span>
                <span className="group-code-value">{group.joinCode}</span>
                <button 
                  className="btn btn-ghost btn-sm"
                  onClick={() => copyCode(group.joinCode)}
                  title="Copiar código"
                >
                  {copiedCode === group.joinCode ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>

              <div className="group-meta">
                <div className="group-meta-item">
                  <Users size={16} />
                  <span>{group._count?.members || group.members?.length || 0} miembros</span>
                </div>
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

              <div className="group-card-actions">
                <Link to={`/admin/groups/${group.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                  <Settings size={16} />
                  Administrar
                </Link>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleDeleteGroup(group.id, group.name)}
                  title="Eliminar grupo"
                  style={{ color: 'var(--color-accent-primary)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">🎄</div>
          <h3 className="empty-state-title">Sin Grupos Aún</h3>
          <p>¡Crea tu primer grupo de intercambio para comenzar!</p>
          <button className="btn btn-primary mt-2" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            Crear Grupo
          </button>
        </div>
      )}

      {/* Modal Crear Grupo */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Crear Nuevo Grupo</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGroup}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="name">Nombre del Grupo *</label>
                  <input
                    id="name"
                    type="text"
                    className="form-input"
                    placeholder="ej. Navidad Oficina 2024"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="description">Descripción</label>
                  <textarea
                    id="description"
                    className="form-input"
                    placeholder="Descripción opcional para este grupo"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="code">Código del Evento (opcional)</label>
                  <input
                    id="code"
                    type="text"
                    className="form-input"
                    placeholder="ej. NAVIDAD24"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    maxLength={10}
                    style={{ textTransform: 'uppercase', letterSpacing: '0.1rem' }}
                  />
                  <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                    Si no ingresas uno, se generará automáticamente
                  </small>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Creando...' : 'Crear Grupo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
