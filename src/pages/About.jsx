import React from 'react';
import {
    Info,
    ShieldCheck,
    Globe,
    Cpu,
    Bus,
    Users,
    Award,
    Zap,
    Github,
    Twitter,
    Linkedin
} from 'lucide-react';

const About = () => {
    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

            {/* Mission Hero */}
            <div className="glass-card" style={{
                padding: '64px',
                background: 'linear-gradient(135deg, var(--bg-glass), rgba(20, 184, 166, 0.08))',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'absolute', top: '-100px', left: '-100px', opacity: 0.1 }}>
                    <Bus size={300} color="var(--primary)" />
                </div>

                <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '24px', fontFamily: 'var(--font-title)' }}>
                    Redéfinir la <span style={{ color: 'var(--primary)' }}>Mobilité Urbaine</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto 40px', fontSize: '1.2rem', lineHeight: 1.6 }}>
                    GeoBus est bien plus qu'une plateforme de tracking. C'est un écosystème intelligent conçu pour optimiser les transports publics,
                    réduire les temps d'attente et garantir une sécurité maximale à chaque passager.
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '40px' }}>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: 0 }}>4.2k</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Bus Connectés</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: 0 }}>99.9%</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Disponibilité</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: 0 }}>1.5M</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trajets / Mois</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '32px' }}>

                {/* Core Values */}
                <div className="glass-card" style={{ padding: '40px' }}>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <ShieldCheck size={24} color="var(--primary)" /> Nos Valeurs Fondamentales
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {[
                            { title: 'Transparence Totale', icon: Globe, desc: 'Des données temps réel accessibles pour les agences et les citoyens.' },
                            { title: 'IA Prédictive', icon: Zap, desc: 'Anticiper les retards avant qu\'ils ne surviennent grâce au machine learning.' },
                            { title: 'Sécurité IoT Native', icon: Cpu, desc: 'Cryptage de bout en bout pour chaque traceur GPS déployé.' },
                        ].map(val => (
                            <div key={val.title} style={{ display: 'flex', gap: '20px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <val.icon size={22} />
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '4px' }}>{val.title}</h4>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{val.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Team & Partners */}
                <div className="glass-card" style={{ padding: '40px' }}>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Users size={24} color="var(--primary)" /> L'Équipe GeoBus
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '32px', lineHeight: 1.6 }}>
                        Une collaboration unique entre experts en data science, ingénieurs IoT et spécialistes du transport urbain.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '40px' }}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{ textAlign: 'center' }}>
                                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--border-light)', margin: '0 auto 12px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Users size={28} color="var(--text-muted)" />
                                </div>
                                <p style={{ fontSize: '0.8rem', fontWeight: 800, margin: 0 }}>Expert {i}</p>
                                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>Ingénieur</p>
                            </div>
                        ))}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Award size={32} color="var(--primary)" style={{ opacity: 0.5 }} />
                            <Award size={32} color="var(--accent)" style={{ opacity: 0.5 }} />
                            <Award size={32} color="var(--secondary)" style={{ opacity: 0.5 }} />
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn" style={{ padding: '8px', background: 'var(--border-light)' }}><Github size={18} /></button>
                            <button className="btn" style={{ padding: '8px', background: 'var(--border-light)' }}><Twitter size={18} /></button>
                            <button className="btn" style={{ padding: '8px', background: 'var(--border-light)' }}><Linkedin size={18} /></button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Version & Credits */}
            <div style={{ textAlign: 'center', padding: '24px 0', borderTop: '1px solid var(--border-light)' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    GeoBus Platform v2.0.4 <span style={{ margin: '0 8px' }}>•</span>
                    Propulsé par Anti Gravity Engine <span style={{ margin: '0 8px' }}>•</span>
                    © 2026 Tous droits réservés.
                </p>
            </div>
        </div>
    );
};

export default About;
