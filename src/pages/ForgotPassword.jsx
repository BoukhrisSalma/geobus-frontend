import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2, Bus, CheckCircle2, Lock, KeyRound } from 'lucide-react';
import authService from '../services/auth.service';

export default function ForgotPassword() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1 = email, 2 = reset, 3 = success
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSendEmail = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            await authService.forgotPassword(email);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'envoi de l\'email');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        
        if (newPassword !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }
        if (newPassword.length < 8) {
            setError('Le mot de passe doit comporter au moins 8 caractères.');
            return;
        }

        setLoading(true);
        setError('');
        
        try {
            await authService.resetPassword(code, newPassword);
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la réinitialisation');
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
            backgroundColor: 'var(--bg-main)',
            padding: '24px'
        }}>
            <div className="glass-effect" style={{
                width: '100%',
                maxWidth: '480px',
                padding: '48px',
                backgroundColor: 'var(--bg-card)',
                textAlign: 'center',
                borderRadius: '24px'
            }}>
                <div style={{ marginBottom: '32px' }}>
                    <div style={{
                        width: '48px', height: '48px', backgroundColor: 'var(--primary)',
                        borderRadius: '12px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', color: 'white', margin: '0 auto 16px'
                    }}>
                        <Bus size={32} />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>GeoBus</h1>
                </div>

                {error && (
                    <div style={{ padding: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '12px', fontSize: '0.85rem', marginBottom: '24px', textAlign: 'left' }}>
                        {error}
                    </div>
                )}

                {step === 3 && (
                    <div style={{ padding: '20px 0' }}>
                        <div style={{ color: 'var(--success)', marginBottom: '16px' }}>
                            <CheckCircle2 size={64} style={{ margin: '0 auto' }} />
                        </div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '12px' }}>Mot de passe modifié !</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
                            Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter.
                        </p>
                        <Link to="/login" className="btn btn-primary" style={{ width: '100%', textDecoration: 'none', justifyContent: 'center' }}>
                            Aller à la connexion
                        </Link>
                    </div>
                )}

                {step === 2 && (
                    <>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '12px' }}>Nouveau Mot de passe</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
                            Un code à 6 chiffres a été envoyé à <b>{email}</b>.
                        </p>

                        <form onSubmit={handleResetPassword} style={{ textAlign: 'left' }}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Code de vérification</label>
                                <div style={{ position: 'relative' }}>
                                    <KeyRound size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        placeholder="123456"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        style={{
                                            width: '100%', padding: '14px 16px 14px 48px',
                                            borderRadius: '12px', border: '1px solid var(--border-medium)',
                                            backgroundColor: 'var(--bg-main)', color: 'var(--text-main)',
                                            fontSize: '1.2rem', letterSpacing: '8px', textAlign: 'center', outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Nouveau mot de passe</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        style={{
                                            width: '100%', padding: '14px 16px 14px 48px',
                                            borderRadius: '12px', border: '1px solid var(--border-medium)',
                                            backgroundColor: 'var(--bg-main)', color: 'var(--text-main)',
                                            fontSize: '1rem', outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '32px' }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Confirmer le mot de passe</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        style={{
                                            width: '100%', padding: '14px 16px 14px 48px',
                                            borderRadius: '12px', border: '1px solid var(--border-medium)',
                                            backgroundColor: 'var(--bg-main)', color: 'var(--text-main)',
                                            fontSize: '1rem', outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                                style={{ width: '100%', padding: '16px', fontSize: '1.1rem', justifyContent: 'center' }}
                            >
                                {loading ? <Loader2 className="animate-spin" /> : 'Confirmer le changement'}
                            </button>
                        </form>
                    </>
                )}

                {step === 1 && (
                    <>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '12px' }}>Mot de passe oublié ?</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
                            Entrez votre adresse email pour recevoir un code de récupération.
                        </p>

                        <form onSubmit={handleSendEmail} style={{ textAlign: 'left' }}>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>Adresse Email</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="email"
                                        required
                                        placeholder="votre@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        style={{
                                            width: '100%', padding: '14px 16px 14px 48px',
                                            borderRadius: '12px', border: '1px solid var(--border-medium)',
                                            backgroundColor: 'var(--bg-main)', color: 'var(--text-main)',
                                            fontSize: '1rem', outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                                style={{ width: '100%', padding: '16px', fontSize: '1.1rem', justifyContent: 'center' }}
                            >
                                {loading ? <Loader2 className="animate-spin" /> : 'Envoyer le code'}
                            </button>
                        </form>

                        <div style={{ marginTop: '32px' }}>
                            <Link to="/login" style={{
                                display: 'inline-flex', alignItems: 'center', gap: '8px',
                                color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600
                            }}>
                                <ArrowLeft size={16} /> Retour à la connexion
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
