import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, Loader2, Bus } from 'lucide-react';
import authService from '../services/auth.service';
import { validateRegister } from '../security/validator';
import { sanitizeObject } from '../security/sanitizer';
import { checkRateLimit, recordFailure, recordSuccess } from '../security/rateLimit';

const ACTION_KEY = 'signup';

/* ── Logo SVG GeoBus Elite ─────────────────────────────────────────── */
function GeoBusLogo({ size = 40 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="sg-grad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#F7D08A" />
                </linearGradient>
                <linearGradient id="sg-grad2" x1="0" y1="0" x2="60" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#A68446" />
                </linearGradient>
            </defs>
            <path d="M38 8 C24 8 14 18 14 32 C14 50 38 72 38 72 C38 72 62 50 62 32 C62 18 52 8 38 8 Z" fill="url(#sg-grad2)" />
            <rect x="52" y="44" width="62" height="36" rx="6" fill="url(#sg-grad)" />
            <circle cx="68" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="68" cy="82" r="4" fill="#C5A059" />
            <circle cx="100" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="100" cy="82" r="4" fill="#C5A059" />
        </svg>
    );
}

export default function Signup() {
    const navigate = useNavigate();

    const [form, setForm] = useState({ nom: '', prenom: '', email: '', mot_de_passe: '', confirm: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const [success, setSuccess] = useState(false);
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
        const { valid, errors: validErrors } = validateRegister(clean);
        if (!valid) { setErrors(validErrors); return; }

        setErrors({});
        setLoading(true);

        try {
            await authService.register({
                nom: clean.nom,
                prenom: clean.prenom,
                email: clean.email,
                mot_de_passe: clean.mot_de_passe,
            });
            recordSuccess(ACTION_KEY);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            recordFailure(ACTION_KEY);
            setLockInfo(checkRateLimit(ACTION_KEY));
            setErrors({ api: err.response?.data?.message || err.message || 'Error during registration.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-main)',
            backgroundImage: 'url("/geobus_lifestyle_fleet.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            padding: '24px',
            position: 'relative'
        }}>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(253, 252, 249, 0.82)', backdropFilter: 'blur(4px)' }}></div>
            <div className="glass-card" style={{
                width: '100%',
                maxWidth: '540px',
                padding: '48px',
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                textAlign: 'center',
                position: 'relative',
                zIndex: 1,
                boxShadow: '0 40px 100px -20px rgba(0,0,0,0.12)',
                border: '1px solid white'
            }}>
                {success ? (
                    <div style={{ padding: '40px 0' }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            backgroundColor: 'var(--success-soft || rgba(16, 185, 129, 0.1))',
                            color: 'var(--success)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px'
                        }}>
                            <Bus size={40} />
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px' }}>Account Created!</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Redirecting you to the login page...</p>
                    </div>
                ) : (
                    <>
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '10px',
                            marginBottom: '32px'
                        }}>
                            <GeoBusLogo size={52} />
                            <div style={{ textAlign: 'center' }}>
                                <h1 style={{
                                    fontFamily: "var(--font-title)",
                                    fontSize: '1.8rem',
                                    fontWeight: 800,
                                    margin: 0,
                                    letterSpacing: '-0.02em',
                                    color: 'var(--primary)'
                                }}>GeoBus</h1>
                                <p style={{
                                    fontSize: '0.6rem',
                                    color: '#C5A059',
                                    letterSpacing: '0.18em',
                                    textTransform: 'uppercase',
                                    marginTop: '2px',
                                    fontWeight: 700
                                }}>Join the Elite Fleet</p>
                            </div>
                        </div>

                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-main)' }}>Create an Account</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Join the elite fleet management network</p>

                        {errors.api && (
                            <div style={{ padding: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '12px', fontSize: '0.9rem', marginBottom: '24px' }}>
                                {errors.api}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>First Name</label>
                                    <input
                                        type="text"
                                        placeholder="John"
                                        value={form.prenom}
                                        onChange={e => updateField('prenom', e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-medium)', backgroundColor: '#F8FAFC', outline: 'none' }}
                                    />
                                    {errors.prenom && <p style={{ color: 'var(--danger)', fontSize: '0.7rem' }}>{errors.prenom}</p>}
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Last Name</label>
                                    <input
                                        type="text"
                                        placeholder="Doe"
                                        value={form.nom}
                                        onChange={e => updateField('nom', e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-medium)', backgroundColor: '#F8FAFC', outline: 'none' }}
                                    />
                                    {errors.nom && <p style={{ color: 'var(--danger)', fontSize: '0.7rem' }}>{errors.nom}</p>}
                                </div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Email Address</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="email"
                                        placeholder="john@example.com"
                                        value={form.email}
                                        onChange={e => updateField('email', e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '10px', border: '1px solid var(--border-medium)', backgroundColor: '#F8FAFC', outline: 'none' }}
                                    />
                                </div>
                                {errors.email && <p style={{ color: 'var(--danger)', fontSize: '0.7rem' }}>{errors.email}</p>}
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Password</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type={showPw ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={form.mot_de_passe}
                                        onChange={e => updateField('mot_de_passe', e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '10px', border: '1px solid var(--border-medium)', backgroundColor: '#F8FAFC', outline: 'none' }}
                                    />
                                    <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                        {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.mot_de_passe && <p style={{ color: 'var(--danger)', fontSize: '0.7rem' }}>{errors.mot_de_passe}</p>}
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Confirm Password</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type={showPw ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={form.confirm}
                                        onChange={e => updateField('confirm', e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px 12px 48px', borderRadius: '10px', border: '1px solid var(--border-medium)', backgroundColor: '#F8FAFC', outline: 'none' }}
                                    />
                                </div>
                                {errors.confirm && <p style={{ color: 'var(--danger)', fontSize: '0.7rem' }}>{errors.confirm}</p>}
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading || lockInfo.blocked}
                                style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '16px' }}
                            >
                                {loading ? <Loader2 className="animate-spin" /> : 'Create Account'}
                            </button>
                        </form>

                        <p style={{ marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
