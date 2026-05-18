import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { validateLogin } from '../security/validator';
import { sanitizeObject } from '../security/sanitizer';
import { checkRateLimit, recordFailure, recordSuccess } from '../security/rateLimit';

/* ── Logo SVG GeoBus Elite ─────────────────────────────────────────── */
function GeoBusLogo({ size = 52 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="lg-grad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#F7D08A" />
                </linearGradient>
                <linearGradient id="lg-grad2" x1="0" y1="0" x2="60" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#A68446" />
                </linearGradient>
            </defs>
            <path d="M38 8 C24 8 14 18 14 32 C14 50 38 72 38 72 C38 72 62 50 62 32 C62 18 52 8 38 8 Z" fill="url(#lg-grad2)" />
            <rect x="52" y="44" width="62" height="36" rx="6" fill="url(#lg-grad)" />
            <circle cx="68" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="68" cy="82" r="4" fill="#C5A059" />
            <circle cx="100" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="100" cy="82" r="4" fill="#C5A059" />
        </svg>
    );
}


const ACTION_KEY = 'login';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({ email: '', mot_de_passe: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const [lockInfo, setLockInfo] = useState({ blocked: false, remainingMs: 0 });

    useEffect(() => {
        if (!lockInfo.blocked) return;
        const interval = setInterval(() => {
            const rl = checkRateLimit(ACTION_KEY);
            setLockInfo(rl);
            if (!rl.blocked) clearInterval(interval);
        }, 1000);
        return () => clearInterval(interval);
    }, [lockInfo.blocked]);

    const updateField = (key, value) => {
        setForm(f => ({ ...f, [key]: value }));
        if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const rl = checkRateLimit(ACTION_KEY);
        if (rl.blocked) { setLockInfo(rl); return; }

        const clean = sanitizeObject(form);
        const { valid, errors: validErrors } = validateLogin(clean);
        if (!valid) { setErrors(validErrors); return; }

        setErrors({});
        setLoading(true);

        try {
            await login(clean.email, clean.mot_de_passe);
            recordSuccess(ACTION_KEY);
            navigate('/dashboard');
        } catch (err) {
            recordFailure(ACTION_KEY);
            setLockInfo(checkRateLimit(ACTION_KEY));
            
            // Debug: On affiche l'erreur réelle si ce n'est pas un 401
            const msg = err.response?.data?.message || (err.message === 'Network Error' ? 'Impossible de contacter le serveur (Backend)' : err.message);
            setErrors({ api: msg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page" style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            padding: '20px',
            background: 'var(--bg-main)',
            backgroundImage: `url('/geobus_lifestyle_fleet.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed'
        }}>
            {/* Lighter, more elegant sand overlay */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(135deg, rgba(253, 252, 249, 0.92) 0%, rgba(245, 243, 239, 0.85) 100%)',
                zIndex: 1
            }}></div>

            <div className="glass-card shadow-premium" style={{
                width: '100%',
                maxWidth: '440px',
                padding: '48px 40px',
                position: 'relative',
                zIndex: 2,
                borderRadius: '32px',
                border: '1px solid white',
                boxShadow: '0 30px 60px rgba(0,0,0,0.1)',
                animation: 'fadeUp 0.8s ease',
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                textAlign: 'center'
            }}>
                <div style={{ marginBottom: '40px' }}>
                    <div style={{
                        width: '82px', height: '82px', background: 'var(--bg-main)',
                        borderRadius: '24px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', margin: '0 auto 16px',
                        boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)'
                    }}>
                        <GeoBusLogo size={56} />
                    </div>
                    <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '2.4rem', fontWeight: 900, marginBottom: '4px', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>GeoBus</h1>
                    <p style={{ color: 'var(--primary)', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>Elite Monitoring Platform</p>
                </div>

                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-main)', fontFamily: 'var(--font-title)' }}>Bienvenue</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Connectez-vous pour accéder à votre espace de gestion.</p>
                </div>

                {errors.api && (
                    <div style={{ padding: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '12px', fontSize: '0.85rem', marginBottom: '24px', textAlign: 'left' }}>
                        {errors.api}
                    </div>
                )}

                {lockInfo.blocked && (
                    <div style={{ padding: '12px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', borderRadius: '12px', fontSize: '0.85rem', marginBottom: '24px', textAlign: 'left' }}>
                        🔒 Trop de tentatives. Réessayez dans {Math.ceil(lockInfo.remainingMs / 1000)}s.
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Adresse Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                            <input
                                type="email"
                                placeholder="exemple@geobus.tn"
                                value={form.email}
                                onChange={e => updateField('email', e.target.value)}
                                style={{
                                    width: '100%', padding: '14px 16px 14px 48px', borderRadius: '14px',
                                    border: errors.email ? '1px solid var(--danger)' : '1px solid var(--border-medium)',
                                    backgroundColor: 'white', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s',
                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                                }}
                            />
                        </div>
                        {errors.email && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '6px' }}>{errors.email}</p>}
                    </div>

                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mot de passe</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                            <input
                                type={showPw ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={form.mot_de_passe}
                                onChange={e => updateField('mot_de_passe', e.target.value)}
                                style={{
                                    width: '100%', padding: '14px 16px 14px 48px', borderRadius: '14px',
                                    border: errors.mot_de_passe ? '1px solid var(--danger)' : '1px solid var(--border-medium)',
                                    backgroundColor: 'white', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s',
                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPw(!showPw)}
                                style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                            >
                                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {errors.mot_de_passe && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '6px' }}>{errors.mot_de_passe}</p>}
                        
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                            <Link to="/forgot-password" style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none' }}>
                                Mot de passe oublié ?
                            </Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || lockInfo.blocked}
                        style={{ width: '100%', padding: '16px', fontSize: '1rem', fontWeight: 800, borderRadius: '14px', boxShadow: '0 10px 20px rgba(197, 160, 89, 0.2)' }}
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : 'Se Connecter'}
                    </button>
                </form>

                <p style={{ marginTop: '32px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Pas encore de compte ? <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>Créer un accès Agence</Link>
                </p>
            </div>
        </div>
    );
}
