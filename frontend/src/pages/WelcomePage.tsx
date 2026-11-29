import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { groups } from '../api';
import { Plus, Users, ArrowRight, Sparkles } from 'lucide-react';

export default function WelcomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  
  // Create form state
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupBudget, setGroupBudget] = useState('');
  const [creating, setCreating] = useState(false);
  
  // Join form state
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  
  const [error, setError] = useState('');

  const handleCreateGroup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      const newGroup = await groups.create({
        name: groupName,
        description: groupDescription || undefined,
        budget: groupBudget ? parseFloat(groupBudget) : undefined,
      });
      navigate(`/admin/groups/${newGroup.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el grupo');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinGroup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setJoining(true);

    try {
      await groups.joinWithCode(joinCode.toUpperCase());
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Código inválido o grupo no encontrado');
    } finally {
      setJoining(false);
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  return (
    <div className="welcome-page">
      <div className="welcome-container">
        <div className="welcome-header">
          <div className="welcome-emoji">🎉</div>
          <h1>¡Bienvenido, {user?.name?.split(' ')[0]}!</h1>
          <p>Tu cuenta ha sido creada. ¿Qué te gustaría hacer?</p>
        </div>

        <div className="welcome-tabs">
          <button
            className={`welcome-tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus size={20} />
            Crear Evento
          </button>
          <button
            className={`welcome-tab ${activeTab === 'join' ? 'active' : ''}`}
            onClick={() => setActiveTab('join')}
          >
            <Users size={20} />
            Unirme con Código
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {activeTab === 'create' ? (
          <form className="welcome-form" onSubmit={handleCreateGroup}>
            <div className="form-group">
              <label className="form-label" htmlFor="groupName">
                Nombre del Evento *
              </label>
              <input
                id="groupName"
                type="text"
                className="form-input"
                placeholder="ej. Navidad Familia 2024"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="groupDescription">
                Descripción (opcional)
              </label>
              <textarea
                id="groupDescription"
                className="form-input"
                placeholder="Describe tu evento..."
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="groupBudget">
                Presupuesto (opcional)
              </label>
              <input
                id="groupBudget"
                type="number"
                className="form-input"
                placeholder="ej. 500"
                value={groupBudget}
                onChange={(e) => setGroupBudget(e.target.value)}
                onWheel={(e) => e.currentTarget.blur()}
                min="0"
                step="1"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={creating}>
              <Sparkles size={18} />
              {creating ? 'Creando...' : 'Crear Evento'}
            </button>
          </form>
        ) : (
          <form className="welcome-form" onSubmit={handleJoinGroup}>
            <div className="form-group">
              <label className="form-label" htmlFor="joinCode">
                Código del Evento
              </label>
              <input
                id="joinCode"
                type="text"
                className="form-input join-code-input"
                placeholder="ABC123"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                required
              />
              <small style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                Pide el código al organizador del evento
              </small>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={joining || joinCode.length < 6}>
              <ArrowRight size={18} />
              {joining ? 'Uniéndome...' : 'Unirme al Evento'}
            </button>
          </form>
        )}

        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={() => {
            logout();
            navigate('/register');
          }}
        >
          Crear otro perfil
        </button>

        <button className="btn btn-ghost welcome-skip" onClick={handleSkip}>
          Saltar por ahora
        </button>
      </div>
    </div>
  );
}
