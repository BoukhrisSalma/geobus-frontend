import React, { useState, useRef, useEffect } from 'react';
import {
    User,
    Lock,
    Camera,
    Shield,
    Bell,
    Mail,
    Phone,
    Save,
    LogOut,
    Eye,
    EyeOff,
    CheckCircle2,
    Loader2,
    AlertTriangle,
    RefreshCw
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const API = '/api/v1'; // Uses Vite proxy
// NOTE: Backend now returns full URLs for photos, no need for UPLOADS_URL prefix here

const Profile = () => {

    const { user, token } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const fileInputRef = useRef(null);
    const [saveStatus, setSaveStatus] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [profileData, setProfileData] = useState(null);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [photoPreview, setPhotoPreview] = useState(null); // URL locale ou URL serveur

    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        oldPassword: '',
        newPassword: '',
    });

    const [preferences, setPreferences] = useState([
        { id: 1, label: 'Notifications Push', active: true },
        { id: 2, label: 'Alertes par Email', active: true }, // Requirement 5: Default ON
        { id: 3, label: 'Sons Système', active: true },
    ]);

    /* ── Charge les vraies données depuis /profile ── */
    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) { setLoadingProfile(false); return; }
            try {
                setLoadingProfile(true);
                const r = await fetch(`${API}/profile`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const d = await r.json();
                if (d.success && d.data) {
                    setProfileData(d.data);
                    setFormData({
                        nom: d.data.nom || '',
                        prenom: d.data.prenom || '',
                        email: d.data.email || '',
                        telephone: d.data.telephone || '',
                        oldPassword: '',
                        newPassword: '',
                    });
                }
            } catch (e) {
                console.error('Erreur chargement profil:', e);
            } finally {
                setLoadingProfile(false);
            }
        };
        fetchProfile();
    }, [token]);

    /* ── Upload immédiat de la photo ── */
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Requirement 4 & 10: Photo upload logic
        setUploadingPhoto(true);
        try {
            const upFormData = new FormData();
            upFormData.append('photo', file);
            
            const r = await fetch(`${API}/profile/photo`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
                body: upFormData,
            });
            const d = await r.json();
            if (d.success) {
                // Backend returns full URL: http://localhost:6062/uploads/...
                setProfileData(prev => prev ? { ...prev, photo_url: d.photo_url } : prev);
                setPhotoPreview(d.photo_url);
                setSaveStatus('photo_ok');
                setTimeout(() => setSaveStatus(null), 2500);
            } else {
                throw new Error(d.message);
            }
        } catch (err) {
            console.error('Erreur upload photo:', err);
            setSaveStatus('photo_error');
            setTimeout(() => setSaveStatus(null), 3500);
        } finally {
            setUploadingPhoto(false);
        }
    };
    /* ── Requirement 4: Phone Validation ── */
    const validateTunisianPhone = (phone) => {
        const regex = /^((\+216|00216)?[2459][0-9]{7})$/;
        return regex.test(phone.replace(/\s/g, ''));
    };

    const togglePreference = (id) => {
        setPreferences(preferences.map(p =>
            p.id === id ? { ...p, active: !p.active } : p
        ));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        
        // Validation téléphone
        if (formData.telephone && !validateTunisianPhone(formData.telephone)) {
            alert("Veuillez entrer un numéro de téléphone tunisien valide.");
            return;
        }

        setSaveStatus('loading');
        try {
            // Requirement 6 & 9: Call PUT /api/v1/profile
            const r = await fetch(`${API}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    nom: formData.nom,
                    prenom: formData.prenom,
                    telephone: formData.telephone
                }),
            });
            const d = await r.json();
            if (!d.success) throw new Error(d.message);

            // Mise à jour du mot de passe si renseigné
            if (formData.newPassword && formData.newPassword.length >= 8) {
                const r2 = await fetch(`${API}/auth/change-password`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                        old_password: formData.oldPassword,
                        new_password: formData.newPassword,
                    }),
                });
                const d2 = await r2.json().catch(() => ({}));
                if (r2.status >= 400 && d2.message) throw new Error(d2.message);
            }

            setSaveStatus('success');
            setTimeout(() => setSaveStatus(null), 3000);
        } catch (err) {
            console.error(err);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus(null), 3500);
        }
    };

    const handleReset = () => {
        if (!profileData) return;
        setFormData({
            nom: profileData.nom || '',
            prenom: profileData.prenom || '',
            email: profileData.email || '',
            telephone: profileData.telephone || '',
            oldPassword: '',
            newPassword: '',
        });
        // Requirement 7: Show toast
        setSaveStatus('reset_ok');
        setTimeout(() => setSaveStatus(null), 2500);
    };

    const handleDeactivate = async () => {
        // Requirement 9: Confirmation modal
        if (window.confirm("Êtes-vous sûr ? Cette action désactivera votre accès.")) {
            try {
                const r = await fetch(`${API}/users/${profileData?.id_utilisateur}/deactivate`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ is_active: false }),
                });
                const d = await r.json();
                if (d.success) {
                    // Requirement 9: Redirect to login
                    window.location.href = '/login';
                } else {
                    alert(d.message);
                }
            } catch (err) {
                console.error(err);
                alert("Erreur lors de la désactivation.");
            }
        }
    };

    const displayName = loadingProfile
        ? '...'
        : `${formData.prenom} ${formData.nom}`.trim() || user?.email || 'Utilisateur';

    const initials = loadingProfile
        ? '?'
        : `${formData.prenom?.charAt(0) || ''}${formData.nom?.charAt(0) || ''}`.toUpperCase() || '?';

    // Requirement 3: Role labels
    const getRoleLabel = (role) => {
        switch (role) {
            case 'super_admin': return '🏆 Super Administrateur';
            case 'admin': return 'Administrateur';
            case 'conducteur': return 'Conducteur';
            default: return 'Utilisateur GeoBus';
        }
    };

    // Requirement 10: Date formatting
    const formatDate = (dateStr) => {
        if (!dateStr) return '–';
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    return (
        <div className="fade-in-up" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '32px' }}>

            {/* Sidebar Profil */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        style={{ display: 'none' }}
                    />
                    <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 20px' }}>
                        {/* Montre la photo si disponible (upload local ou sauvegardée) */}
                        {(photoPreview || profileData?.photo_url) ? (
                            <>
                                <img
                                    src={photoPreview || profileData.photo_url}
                                    alt="Photo de profil"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                    style={{ width: '100%', height: '100%', borderRadius: '30%', objectFit: 'cover', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}
                                />
                                {uploadingPhoto && (
                                    <div style={{
                                        position: 'absolute', inset: 0, borderRadius: '30%',
                                        background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <RefreshCw size={28} color="white" style={{ animation: 'spin 1s linear infinite' }} />
                                    </div>
                                )}
                            </>
                        ) : (
                            <div style={{
                                width: '100%', height: '100%', borderRadius: '30%',
                                background: 'linear-gradient(135deg, var(--primary), #d4a743)', color: 'white',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '2.5rem', fontWeight: 800,
                                boxShadow: '0 10px 30px var(--primary-soft)'
                            }}>
                                {loadingProfile
                                    ? <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite' }} />
                                    : initials}
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            disabled={uploadingPhoto}
                            title={uploadingPhoto ? 'Upload en cours...' : 'Changer la photo'}
                            style={{
                                position: 'absolute', bottom: '-5px', right: '-5px',
                                width: '40px', height: '40px', borderRadius: '12px',
                                backgroundColor: uploadingPhoto ? 'var(--primary)' : 'var(--bg-card)',
                                border: '1px solid var(--border-medium)',
                                color: uploadingPhoto ? 'white' : 'var(--primary)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: uploadingPhoto ? 'wait' : 'pointer',
                                boxShadow: 'var(--shadow-md)', transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => { if (!uploadingPhoto) e.currentTarget.style.transform = 'scale(1.1)'; }}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            {uploadingPhoto
                                ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                : <Camera size={18} />}
                        </button>
                    </div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px', color: 'var(--text-main)', textTransform: 'capitalize' }}>{displayName}</h3>
                    {/* Requirement 8: is_active badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '12px' }}>
                        <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 700, 
                            color: profileData?.is_active ? 'var(--success)' : 'var(--danger)',
                            backgroundColor: profileData?.is_active ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            padding: '2px 10px',
                            borderRadius: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: profileData?.is_active ? 'var(--success)' : 'var(--danger)' }}></span>
                            {profileData?.is_active ? 'Actif' : 'Inactif'}
                        </span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
                        {getRoleLabel(profileData?.role || user?.role)}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-light)' }}>
                            <Mail size={16} color="var(--primary)" />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{formData.email}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-light)' }}>
                            <Shield size={16} color="var(--success)" />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID #{profileData?.id_utilisateur || '–'}</span>
                        </div>
                        {/* Requirement 10: Account created field */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-light)' }}>
                            <RefreshCw size={16} color="var(--primary-soft)" />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Créé le {formatDate(profileData?.created_at)}</span>
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '24px' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
                        <Bell size={18} color="var(--primary)" /> Préférences
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {preferences.map(pref => (
                            <div key={pref.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{pref.label}</span>
                                <button
                                    type="button"
                                    onClick={() => togglePreference(pref.id)}
                                    style={{
                                        width: '40px', height: '22px', borderRadius: '12px',
                                        backgroundColor: pref.active ? 'var(--primary)' : 'var(--border-medium)',
                                        position: 'relative', border: 'none', cursor: 'pointer', transition: 'background 0.3s'
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute', top: '3px',
                                        left: pref.active ? '21px' : '3px',
                                        width: '16px', height: '16px', borderRadius: '50%',
                                        backgroundColor: 'white', transition: 'left 0.3s'
                                    }}></div>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Formulaire de Modification */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                <form className="glass-card" style={{ padding: '32px' }} onSubmit={handleSave}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-title)', color: 'var(--text-main)', margin: 0 }}>Informations Personnelles</h2>
                        {saveStatus === 'success' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 700, padding: '6px 14px', borderRadius: '10px', background: 'rgba(53,94,59,0.1)' }}>
                                <CheckCircle2 size={16} /> ✅ Profil mis à jour avec succès
                            </div>
                        )}
                        {saveStatus === 'reset_ok' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, padding: '6px 14px', borderRadius: '10px', background: 'rgba(212,167,67,0.1)' }}>
                                <RefreshCw size={16} /> ↩️ Modifications annulées
                            </div>
                        )}
                        {saveStatus === 'photo_ok' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 700, padding: '6px 14px', borderRadius: '10px', background: 'rgba(53,94,59,0.1)' }}>
                                <CheckCircle2 size={16} /> ✅ Photo enregistrée !
                            </div>
                        )}
                        {saveStatus === 'photo_error' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 700, padding: '6px 14px', borderRadius: '10px', background: 'rgba(155,34,38,0.1)' }}>
                                <AlertTriangle size={16} /> ❌ Impossible de mettre à jour la photo
                            </div>
                        )}
                        {saveStatus === 'error' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 700, padding: '6px 14px', borderRadius: '10px', background: 'rgba(155,34,38,0.1)' }}>
                                <AlertTriangle size={16} /> ❌ Impossible de mettre à jour le profil
                            </div>
                        )}

                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Prénom</label>
                            <input
                                type="text" className="input"
                                value={formData.prenom}
                                onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                                style={{ background: 'var(--bg-main)', textTransform: 'capitalize' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Nom</label>
                            <input
                                type="text" className="input"
                                value={formData.nom}
                                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                style={{ background: 'var(--bg-main)', textTransform: 'capitalize' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Email</label>
                            <input
                                type="email" className="input"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                style={{ background: 'var(--bg-main)' }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Téléphone</label>
                            <input
                                type="text" className="input"
                                value={formData.telephone}
                                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                                placeholder="+216 XX XXX XXX"
                                style={{ background: 'var(--bg-main)' }}
                            />
                        </div>
                    </div>

                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '32px', borderTop: '1px solid var(--border-light)', paddingTop: '32px', fontFamily: 'var(--font-title)', color: 'var(--text-main)' }}>Sécurité du Compte</h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '40px' }}>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Ancien mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="input"
                                    value={formData.oldPassword}
                                    onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                                    placeholder="••••••••"
                                    style={{ background: 'var(--bg-main)' }}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Nouveau mot de passe</label>
                            <input
                                type="password"
                                className="input"
                                value={formData.newPassword}
                                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                placeholder="Laisser vide pour ne pas changer"
                                style={{ background: 'var(--bg-main)' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
                        <button
                            type="button"
                            onClick={handleReset}
                            className="btn"
                            style={{ padding: '12px 24px', background: 'var(--border-light)', color: 'var(--text-main)', fontWeight: 700 }}
                        >
                            Réinitialiser
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saveStatus === 'loading'}
                            style={{ padding: '12px 32px', minWidth: '220px' }}
                        >
                            {saveStatus === 'loading' ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <><Save size={18} /> Enregistrer les modifications</>
                            )}
                        </button>
                    </div>
                </form>

                <div className="glass-card" style={{ padding: '24px', border: '1px dashed var(--danger)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
                    <h4 style={{ color: 'var(--danger)', fontWeight: 800, marginBottom: '8px' }}>Zone de Danger</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Une fois votre compte désactivé, vous perdrez l'accès à la console GeoBus. Contactez l'administrateur système pour toute réactivation.</p>
                    <button
                        type="button"
                        onClick={handleDeactivate}
                        className="btn"
                        style={{ color: 'var(--danger)', border: '1px solid var(--danger)', background: 'transparent', fontWeight: 700 }}
                    >
                        Désactiver mon compte
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
