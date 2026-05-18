import React from 'react';
import './Home.css';
import { Link } from 'react-router-dom';
import {
    Bus,
    Map as MapIcon,
    ShieldCheck,
    BarChart3,
    ArrowRight,
    Navigation,
    Activity,
    Zap,
    CheckCircle2
} from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, desc }) => (
    <div className="glass-card" style={{ padding: '32px', textAlign: 'left', transition: 'transform 0.3s ease' }}>
        <div style={{
            width: '56px',
            height: '56px',
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '24px'
        }}>
            <Icon size={28} />
        </div>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', fontWeight: 700 }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>{desc}</p>
    </div>
);

/* ─── Logo GeoBus SVG inline ─────────────────────────────────────────────── */
function GeoBusLogo({ size = 36 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="hm-grad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#F7D08A" />
                </linearGradient>
                <linearGradient id="hm-grad2" x1="0" y1="0" x2="60" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#A68446" />
                </linearGradient>
            </defs>
            {/* Pin GPS */}
            <path d="M38 8 C24 8 14 18 14 32 C14 50 38 72 38 72 C38 72 62 50 62 32 C62 18 52 8 38 8 Z" fill="url(#hm-grad2)" />
            <circle cx="38" cy="32" r="13" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <circle cx="38" cy="29" r="2.5" fill="white" />
            <circle cx="31" cy="36" r="2" fill="white" opacity="0.9" />
            <circle cx="45" cy="36" r="2" fill="white" opacity="0.9" />
            <line x1="38" y1="29" x2="31" y2="36" stroke="white" strokeWidth="1.2" opacity="0.8" />
            <line x1="38" y1="29" x2="45" y2="36" stroke="white" strokeWidth="1.2" opacity="0.8" />
            <line x1="31" y1="36" x2="45" y2="36" stroke="white" strokeWidth="1" opacity="0.6" />
            {/* Bus Silhouette */}
            <rect x="52" y="44" width="62" height="36" rx="6" fill="url(#hm-grad)" />
            <rect x="56" y="34" width="52" height="16" rx="5" fill="url(#hm-grad)" opacity="0.85" />
            <circle cx="68" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="68" cy="82" r="4" fill="#C5A059" />
            <circle cx="100" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="100" cy="82" r="4" fill="#C5A059" />
        </svg>
    );
}

export default function Home() {
    return (
        <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh' }}>
            {/* Header / Nav */}
            <nav style={{
                height: '80px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 5%',
                position: 'sticky',
                top: 0,
                backgroundColor: 'rgba(248, 250, 252, 0.92)',
                backdropFilter: 'blur(12px)',
                zIndex: 1000,
                borderBottom: '1px solid var(--border-light)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <GeoBusLogo size={40} />
                    <span style={{
                        fontFamily: "var(--font-title)",
                        fontSize: '1.6rem',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        color: 'var(--primary)',
                    }}>GeoBus</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                    <div style={{ display: 'flex', gap: '32px', color: 'var(--text-muted)', fontWeight: 500 }}>
                        <a href="#features" style={{ textDecoration: 'none', color: 'inherit' }}>Fonctionnalités</a>
                        <a href="#solutions" style={{ textDecoration: 'none', color: 'inherit' }}>Solutions</a>
                        <a href="#pricing" style={{ textDecoration: 'none', color: 'inherit' }}>Tarifs</a>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Link to="/login" className="btn btn-ghost">Se connecter</Link>
                        <Link to="/payment?plan=starter" className="btn btn-primary">Commencer</Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section style={{
                padding: '120px 5% 80px',
                position: 'relative',
                background: 'var(--bg-main)',
                overflow: 'hidden'
            }}>
                {/* Background Decor */}
                <div style={{
                    position: 'absolute',
                    top: '-10%',
                    right: '-5%',
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(197,160,89,0.08) 0%, transparent 70%)',
                    zIndex: 0
                }}></div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 1fr',
                    gap: '60px',
                    alignItems: 'center',
                    maxWidth: '1400px',
                    margin: '0 auto',
                    position: 'relative',
                    zIndex: 1,
                    textAlign: 'left'
                }}>
                    <div style={{ animation: 'fadeRight 0.8s ease-out' }}>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 20px',
                            backgroundColor: 'white',
                            color: 'var(--primary)',
                            borderRadius: '50px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            letterSpacing: '1px',
                            marginBottom: '32px',
                            boxShadow: 'var(--shadow-sm)',
                            border: '1px solid var(--border-medium)',
                            textTransform: 'uppercase'
                        }}>
                            <Zap size={14} />
                            <span>GeoBus Elite v2.0 — Institutional Excellence</span>
                        </div>

                        <h1 className="hero__heading-serif" style={{ textAlign: 'left', margin: '0 0 28px 0', fontSize: 'clamp(3rem, 5vw, 4.5rem)' }}>
                            L'Intelligence Mobilité <br />
                            <span className="hero__heading-accent" style={{ background: 'linear-gradient(135deg, #C5A059, #A68446)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Redéfinie.</span>
                        </h1>

                        <p className="hero__subheading-serif" style={{ textAlign: 'left', margin: '0 0 48px 0', color: '#4B5563', maxWidth: '580px', fontStyle: 'normal' }}>
                            Découvez la plateforme de référence pour le suivi en temps réel,
                            la planification prédictive et la gestion de flottes de transport public
                            haut de gamme.
                        </p>

                        <div style={{ display: 'flex', gap: '20px' }}>
                            <Link to="/payment?plan=professional" className="btn btn-primary" style={{ padding: '18px 44px', fontSize: '0.95rem', borderRadius: '14px' }}>
                                Commencer l'Expérience <ArrowRight size={20} style={{ marginLeft: '12px' }} />
                            </Link>
                            <button className="btn" style={{ padding: '18px 44px', fontSize: '0.95rem', border: '1px solid var(--primary)', borderRadius: '14px', background: 'white', color: 'var(--primary)', fontWeight: 600 }}>
                                Consulter la Brochure
                            </button>
                        </div>
                    </div>

                    <div style={{ position: 'relative', animation: 'fadeLeft 0.8s ease-out' }}>
                        <div style={{
                            borderRadius: '32px',
                            overflow: 'hidden',
                            boxShadow: '0 40px 100px -20px rgba(197,160,89,0.2)',
                            border: '12px solid white',
                            backgroundColor: 'white'
                        }}>
                            <img
                                src="/geobus_hero_elegant_bus.png"
                                alt="Elite Bus Hub"
                                style={{ width: '100%', height: 'auto', display: 'block' }}
                            />
                        </div>
                        {/* Floating Badge */}
                        <div className="glass-card" style={{
                            position: 'absolute',
                            bottom: '40px',
                            left: '-30px',
                            padding: '24px',
                            background: 'white',
                            borderRadius: '24px',
                            boxShadow: 'var(--shadow-md)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px'
                        }}>
                            <div style={{ width: '48px', height: '48px', backgroundColor: 'var(--success)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                <Activity size={24} />
                            </div>
                            <div>
                                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Disponibilité</p>
                                <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>99.9% Live</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* NEW: Immersive Video Experience Section */}
            <section style={{ padding: '80px 5% 120px', background: 'linear-gradient(180deg, var(--bg-main) 0%, #F1F5F9 100%)' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
                    <div style={{ marginBottom: '60px' }}>
                        <h2 className="hero__heading-serif" style={{ fontSize: '2.8rem', marginBottom: '20px' }}>Ouvrez les Yeux sur le <span className="hero__heading-accent">Futur.</span></h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '700px', margin: '0 auto' }}>Découvrez en 60 secondes comment GeoBus transforme chaque trajet en une expérience de précision millimétrée.</p>
                    </div>

                    <div style={{
                        position: 'relative',
                        borderRadius: '40px',
                        overflow: 'hidden',
                        boxShadow: '0 50px 120px -30px rgba(197,160,89,0.4)',
                        border: '1px solid var(--primary)',
                        backgroundColor: '#000',
                        maxWidth: '1000px',
                        margin: '0 auto'
                    }}>
                        <video 
                            autoPlay 
                            muted 
                            loop 
                            playsInline 
                            style={{ width: '100%', height: 'auto', display: 'block' }}
                        >
                            <source src="/welcome_geobus.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                        
                        {/* Golden Overlay Frame */}
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: '16px solid rgba(255,255,255,0.05)', pointerEvents: 'none', borderRadius: '40px' }}></div>
                        
                        {/* Live Indicator */}
                        <div style={{ position: 'absolute', top: '30px', right: '30px', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.5)', padding: '8px 16px', borderRadius: '50px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                            <div style={{ width: '8px', height: '8px', background: '#EF4444', borderRadius: '50%', animation: 'pulse 1s infinite' }}></div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'white', letterSpacing: '1px' }}>DEMO LIVE</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Dashboard Preview Section */}
            <div style={{
                marginTop: '80px',
                maxWidth: '1200px',
                margin: '80px auto 0',
                position: 'relative',
                padding: '0 5%'
            }}>
                <div style={{
                    textAlign: 'center',
                    marginBottom: '60px',
                    animation: 'fadeUp 0.8s ease'
                }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px', color: '#1A1A1A' }}>Contrôle Total &amp; Visionnaire</h2>
                    <p style={{ color: '#6B7280', fontSize: '1.1rem', maxWidth: '650px', margin: '0 auto' }}>Pilotez l'intégralité de votre réseau avec une interface conçue pour la précision absolue.</p>
                </div>

                <div style={{
                    borderRadius: '40px',
                    overflow: 'hidden',
                    boxShadow: '0 50px 120px -30px rgba(0,0,0,0.12)',
                    border: '16px solid white',
                    background: 'white'
                }}>
                    <img
                        src="/geobus_dashboard_preview.png"
                        alt="GeoBus Dashboard Preview"
                        style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                </div>
            </div>

            {/* Features Section */}
            <section id="features" style={{ padding: '120px 5%', background: '#F8FAFC' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center', marginBottom: '100px' }}>
                        <div>
                            <h2 style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '24px', letterSpacing: '-0.02em', color: '#1A1A1A' }}>
                                Une Gestion de Flotte <br /> Unifiée &amp; Puissante
                            </h2>
                            <p style={{ color: '#4B5563', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '40px' }}>
                                Tout ce dont vous avez besoin pour piloter des réseaux de transport complexes depuis un cockpit centralisé et intuitif.
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {[
                                    { title: 'Suivi Temps Réel', desc: 'Précision GPS militaire avec mises à jour à la seconde.' },
                                    { title: 'Analytique Smart', desc: 'KPIs automatisés et suggestions d\'optimisation par IA.' },
                                    { title: 'Sécurité Bancaire', desc: 'Chiffrement de bout en bout et contrôle d\'accès strict.' }
                                ].map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                                        <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 800 }}>{idx + 1}</div>
                                        <div>
                                            <h4 style={{ fontWeight: 700, marginBottom: '4px' }}>{item.title}</h4>
                                            <p style={{ color: '#6B7280', fontSize: '0.9rem' }}>{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            <div className="glass-card" style={{ padding: '32px', background: 'white', marginTop: '40px' }}>
                                <MapIcon size={32} color="var(--primary)" style={{ marginBottom: '20px' }} />
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Cartographie</h3>
                                <p style={{ fontSize: '0.85rem', color: '#6B7280' }}>Visualisation HD de chaque bus sur le terrain.</p>
                            </div>
                            <div className="glass-card" style={{ padding: '32px', background: 'white' }}>
                                <BarChart3 size={32} color="var(--primary)" style={{ marginBottom: '20px' }} />
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Rapports</h3>
                                <p style={{ fontSize: '0.85rem', color: '#6B7280' }}>Générez des rapports exports PDF/Excel en un clic.</p>
                            </div>
                            <div className="glass-card" style={{ padding: '32px', background: 'white', gridColumn: 'span 2' }}>
                                <ShieldCheck size={32} color="var(--primary)" style={{ marginBottom: '20px' }} />
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Protection IoT</h3>
                                <p style={{ fontSize: '0.85rem', color: '#6B7280' }}>Protocoles sécurisés pour chaque capteur GPS Elite.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Solutions Section */}
            <section id="solutions" style={{ padding: '120px 5%', background: '#F8FAFC' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <h2 className="hero__heading-serif" style={{ fontSize: '2.8rem', marginBottom: '24px' }}>Des Solutions pour Chaque <span className="hero__heading-accent">Échelle.</span></h2>
                        <p style={{ color: '#6B7280', fontSize: '1.15rem', maxWidth: '700px', margin: '0 auto' }}>Qu'il s'agisse de réseaux urbains massifs ou de flottes d'entreprise privées, GeoBus s'adapte à vos exigences de prestige et de performance.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px' }}>
                        {[
                            { title: 'Transport Public Urbain', desc: 'Optimisation des flux passagers et réduction des temps d\'attente pour les métropoles modernes.', icon: <Bus size={32} /> },
                            { title: 'Navettes d\'Entreprise', desc: 'Solution premium pour le transport de vos collaborateurs vers les sièges sociaux et campus.', icon: <Navigation size={32} /> },
                            { title: 'Logistique & Livraison', desc: 'Gestion de flotte haute précision pour les livraisons critiques nécessitant un suivi millimétré.', icon: <Zap size={32} /> }
                        ].map((sol, idx) => (
                            <div key={idx} className="glass-card" style={{ padding: '48px 32px', background: 'white', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                                <div style={{ width: '64px', height: '64px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {sol.icon}
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{sol.title}</h3>
                                <p style={{ color: '#6B7280', fontSize: '0.95rem', lineHeight: 1.6 }}>{sol.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" style={{ padding: '120px 5%', background: 'white' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <h2 className="hero__heading-serif" style={{ fontSize: '2.8rem', marginBottom: '24px' }}>Investissement <span className="hero__heading-accent">Stratégique.</span></h2>
                        <p style={{ color: '#6B7280', fontSize: '1.15rem', maxWidth: '700px', margin: '0 auto' }}>Choisissez le plan qui correspond à l'ambition de votre réseau de transport.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px', alignItems: 'stretch' }}>
                        {/* Elite Starter */}
                        <div className="glass-card" style={{ padding: '48px 40px', background: 'white', display: 'flex', flexDirection: 'column', gap: '32px', border: '1px solid var(--border-medium)' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Elite Starter</h3>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>599</span>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginLeft: '4px' }}>DT</span>
                                    <span style={{ color: '#6B7280', marginLeft: '4px' }}>/mois</span>
                                </div>
                                <p style={{ marginTop: '16px', color: '#6B7280', fontSize: '0.9rem' }}>Idéal pour les flottes locales et les petites municipalités.</p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
                                {['Jusqu\'à 10 Bus', 'Suivi Temps Réel standard', 'Rapports PDF basiques', 'Support Email 24/5'].map(feat => (
                                    <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.9rem', color: '#4B5563' }}>
                                        <CheckCircle2 size={16} color="var(--success)" /> {feat}
                                    </div>
                                ))}
                            </div>
                            <Link to="/payment?plan=starter" className="btn" style={{ border: '1px solid var(--primary)', color: 'var(--primary)', fontWeight: 600, padding: '14px' }}>Choisir ce plan</Link>
                        </div>

                        {/* Elite Professional */}
                        <div className="glass-card" style={{ padding: '56px 40px', background: 'white', display: 'flex', flexDirection: 'column', gap: '32px', border: '2px solid var(--primary)', position: 'relative', transform: 'scale(1.05)', boxShadow: '0 30px 60px -12px rgba(197,160,89,0.25)' }}>
                            <div style={{ position: 'absolute', top: '0', left: '50%', transform: 'translate(-50%, -50%)', backgroundColor: 'var(--primary)', color: 'white', padding: '6px 20px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Plus Populaire</div>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Elite Professional</h3>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>1 499</span>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginLeft: '4px' }}>DT</span>
                                    <span style={{ color: '#6B7280', marginLeft: '4px' }}>/mois</span>
                                </div>
                                <p style={{ marginTop: '16px', color: '#6B7280', fontSize: '0.9rem' }}>La puissance totale pour les réseaux urbains en pleine croissance.</p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
                                {['Jusqu\'à 50 Bus', 'Précision GPS 1 seconde', 'IA Prédictive Planning', 'Exports Excel/CSV illimités', 'Support Prioritaire 24/7'].map(feat => (
                                    <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.95rem', color: '#1A1A1A', fontWeight: 500 }}>
                                        <CheckCircle2 size={18} color="var(--success)" /> {feat}
                                    </div>
                                ))}
                            </div>
                            <Link to="/payment?plan=professional" className="btn btn-primary" style={{ padding: '16px', fontWeight: 700 }}>Commencer Maintenant</Link>
                        </div>

                        {/* Enterprise Custom */}
                        <div className="glass-card" style={{ padding: '48px 40px', background: 'white', display: 'flex', flexDirection: 'column', gap: '32px', border: '1px solid var(--border-medium)' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Enterprise Custom</h3>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                    <span style={{ fontSize: '2rem', fontWeight: 800 }}>Sur Mesure</span>
                                </div>
                                <p style={{ marginTop: '16px', color: '#6B7280', fontSize: '0.9rem' }}>Solutions hautes performances pour les opérateurs nationaux.</p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
                                {['Bus Illimités', 'Instance Serveur Dédiée', 'Branding Marque Blanche', 'API Access illimités', 'Conseiller Stratégique Dédié'].map(feat => (
                                    <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.9rem', color: '#4B5563' }}>
                                        <CheckCircle2 size={16} color="var(--success)" /> {feat}
                                    </div>
                                ))}
                            </div>
                            <Link to="/payment?plan=enterprise" className="btn" style={{ border: '1px solid var(--primary)', color: 'var(--primary)', fontWeight: 600, padding: '14px' }}>Contacter le Sales</Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                padding: '80px 5%',
                backgroundColor: 'var(--text-main)',
                color: 'white',
                textAlign: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', marginBottom: '32px' }}>
                    <GeoBusLogo size={44} />
                    <span style={{
                        fontFamily: "var(--font-title)",
                        fontSize: '1.8rem',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        color: 'white'
                    }}>GeoBus</span>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '40px' }}>&copy; 2026 GeoBus Elite Systems. All rights reserved.</p>
                <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                    <a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy Policy</a>
                    <a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Terms of Service</a>
                    <a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Documentation</a>
                </div>
            </footer>
        </div>
    );
}
