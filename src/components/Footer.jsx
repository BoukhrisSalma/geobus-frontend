import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer__grid">
                    <div className="footer__brand">
                        <div className="footer__logo-row">
                            <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
                                <defs>
                                    <linearGradient id="fg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stopColor="#6C5CE7" />
                                        <stop offset="100%" stopColor="#2D3BE6" />
                                    </linearGradient>
                                </defs>
                                <rect x="4" y="18" width="36" height="20" rx="4" fill="url(#fg)" />
                                <rect x="8" y="22" width="7" height="6" rx="2" fill="rgba(255,255,255,0.9)" />
                                <rect x="18" y="22" width="7" height="6" rx="2" fill="rgba(255,255,255,0.9)" />
                                <rect x="28" y="22" width="7" height="6" rx="2" fill="rgba(255,255,255,0.9)" />
                                <circle cx="12" cy="39" r="4" fill="#0F0C29" />
                                <circle cx="12" cy="39" r="2" fill="#6C5CE7" />
                                <circle cx="32" cy="39" r="4" fill="#0F0C29" />
                                <circle cx="32" cy="39" r="2" fill="#6C5CE7" />
                                <circle cx="38" cy="10" r="7" fill="url(#fg)" stroke="white" strokeWidth="2" />
                                <circle cx="38" cy="10" r="3" fill="white" />
                                <path d="M38 17 L35 22 L38 20 L41 22 Z" fill="url(#fg)" />
                            </svg>
                            <span className="footer__name">Geo<span>Bus</span></span>
                        </div>
                        <p className="footer__desc">
                            Plateforme de gestion de flotte et de suivi en temps réel pour les opérateurs de transport urbain.
                        </p>
                    </div>

                    <div className="footer__col">
                        <h4>Produit</h4>
                        <ul>
                            <li><a href="/#features">Fonctionnalités</a></li>
                            <li><a href="/#pricing">Tarifs</a></li>
                            <li><a href="/">Documentation</a></li>
                            <li><a href="/">API</a></li>
                        </ul>
                    </div>

                    <div className="footer__col">
                        <h4>Société</h4>
                        <ul>
                            <li><a href="/#about">À propos</a></li>
                            <li><a href="/">Blog</a></li>
                            <li><a href="/">Contact</a></li>
                        </ul>
                    </div>

                    <div className="footer__col">
                        <h4>Compte</h4>
                        <ul>
                            <li><Link to="/login">Connexion</Link></li>
                            <li><Link to="/signup">Inscription</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="footer__bottom">
                    <p>© {new Date().getFullYear()} GeoBus. Tous droits réservés.</p>
                    <div className="footer__bottom-links">
                        <a href="/">Confidentialité</a>
                        <a href="/">Conditions</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
