import { Link } from 'react-router-dom';
import { Gift, Users, Shuffle, Heart } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-emoji">🎁</span>
          <h1>Mi Amigo Secreto</h1>
          <p className="hero-subtitle">
            La forma más fácil de organizar tu intercambio de regalos
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">Comenzar</Link>
            <Link to="/login" className="btn btn-secondary">Iniciar Sesión</Link>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="how-it-works">
        <h2>¿Cómo Funciona?</h2>
        <div className="steps">
          <div className="step">
            <Users size={32} />
            <h3>Crea un Grupo</h3>
            <p>Configura tu intercambio con un nombre y presupuesto</p>
          </div>
          <div className="step">
            <Gift size={32} />
            <h3>Agrega Miembros</h3>
            <p>Invita a amigos, familia o compañeros de trabajo</p>
          </div>
          <div className="step">
            <Shuffle size={32} />
            <h3>Sortea los Nombres</h3>
            <p>Asignamos al azar quién regala a quién - ¡es secreto!</p>
          </div>
          <div className="step">
            <Heart size={32} />
            <h3>Intercambia Regalos</h3>
            <p>Ve las listas de deseos y haz feliz a alguien</p>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">🎯</div>
          <h3>Asignaciones Secretas</h3>
          <p>Nadie más que tú sabrá a quién le regalas</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📝</div>
          <h3>Listas de Deseos</h3>
          <p>Cada participante puede agregar lo que quiere recibir</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">👥</div>
          <h3>Múltiples Grupos</h3>
          <p>Organiza intercambios para familia, trabajo y amigos</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">✨</div>
          <h3>Fácil de Usar</h3>
          <p>Interfaz simple y amigable para todos</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>Hecho con ❤️ para hacer la Navidad más especial</p>
      </footer>
    </div>
  );
}
