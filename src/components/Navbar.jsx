/**
 * Navbar.jsx — Barre de navigation dynamique
 * SOLID SRP: Affiche la navbar et réagit à l'état d'auth (useAuth)
 * OWASP A01: Les boutons changent selon isAuthenticated (jamais de lien admin visible si non connecté)
 */
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Navbar.css';

function GeoBusLogo({ size = 36 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6C5CE7" />
                    <stop offset="100%" stopColor="#2D3BE6" />
                </linearGradient>
            </defs>
            <rect x="4" y="18" width="36" height="20" rx="4" fill="url(#logoGrad)" />
            <rect x="8" y="22" width="7" height="6" rx="2" fill="rgba(255,255,255,0.9)" />
            <rect x="18" y="22" width="7" height="6" rx="2" fill="rgba(255,255,255,0.9)" />
            <rect x="28" y="22" width="7" height="6" rx="2" fill="rgba(255,255,255,0.9)" />
            <circle cx="12" cy="39" r="4" fill="#1a1a2e" />
            <circle cx="12" cy="39" r="2" fill="#6C5CE7" />
            <circle cx="32" cy="39" r="4" fill="#1a1a2e" />
            <circle cx="32" cy="39" r="2" fill="#6C5CE7" />
            <circle cx="38" cy="10" r="7" fill="url(#logoGrad)" stroke="white" strokeWidth="2" />
            <circle cx="38" cy="10" r="3" fill="white" />
            <path d="M38 17 L35 22 L38 20 L41 22 Z" fill="url(#logoGrad)" />
        </svg>
    );
}

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuth();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    const navLinks = [
        { label: 'Accueil', href: '/' },
        { label: 'Fonctionnalités', href: '/#features' },
        { label: 'À propos', href: '/#about' },
        { label: 'Tarifs', href: '/#pricing' },
    ];

    return (
        <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
            <div className="container navbar__inner">
                {/* Brand */}
                <Link to="/" className="navbar__brand">
                    <GeoBusLogo size={36} />
                    <div className="navbar__brand-text">
                        <span className="navbar__name">Geo<span>Bus</span></span>
                        <span className="navbar__tagline">Fleet Tracker</span>
                    </div>
                </Link>

                {/* Desktop links */}
                <ul className="navbar__links">
                    {navLinks.map(l => (
                        <li key={l.label}>
                            <a href={l.href} className={`navbar__link ${pathname === l.href ? 'active' : ''}`}>
                                {l.label}
                            </a>
                        </li>
                    ))}
                </ul>

                {/* CTA buttons — dynamiques selon l'état d'authentification */}
                <div className="navbar__cta">
                    {isAuthenticated ? (
                        /* Utilisateur connecté */
                        <>
                            <Link to="/dashboard" className="btn btn-outline btn-sm navbar__user-badge">
                                👤 {user?.prenom || 'Mon espace'}
                            </Link>
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={handleLogout}
                                id="navbar-logout-btn"
                            >
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        /* Utilisateur non connecté */
                        <>
                            <Link to="/login" className="btn btn-outline btn-sm" id="navbar-login-btn">Connexion</Link>
                            <Link to="/signup" className="btn btn-primary btn-sm" id="navbar-signup-btn">Commencer</Link>
                        </>
                    )}
                </div>

                {/* Hamburger */}
                <button
                    className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                >
                    <span /><span /><span />
                </button>
            </div>

            {/* Mobile menu */}
            <div className={`navbar__mobile ${menuOpen ? 'navbar__mobile--open' : ''}`}>
                {navLinks.map(l => (
                    <a key={l.label} href={l.href} className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>
                        {l.label}
                    </a>
                ))}
                {isAuthenticated ? (
                    <>
                        <Link to="/dashboard" className="btn btn-outline" onClick={() => setMenuOpen(false)}>
                            Mon Dashboard
                        </Link>
                        <button className="btn btn-primary" onClick={() => { handleLogout(); setMenuOpen(false); }}>
                            Déconnexion
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-outline" onClick={() => setMenuOpen(false)}>Connexion</Link>
                        <Link to="/signup" className="btn btn-primary" onClick={() => setMenuOpen(false)}>Commencer</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
