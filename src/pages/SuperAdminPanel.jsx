import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    Plus, Search, Edit2, Trash2, Save, X, RefreshCw, ShieldCheck, Cpu,
    MapPin, UserPlus, Lock, Eye, EyeOff, AlertTriangle, CheckCircle,
    Users, Activity, Crown, Satellite, Wifi, WifiOff, Settings, Key
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const API = 'http://localhost:5173/api/v1';

/* ─── tiny helpers ─── */
const badge = (val, map) => {
    const cfg = map[val] || map['default'];
    return (
        <span style={{
            padding: '4px 12px', borderRadius: '50px', fontSize: '0.72rem',
            fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
            backgroundColor: cfg.bg, color: cfg.color
        }}>{val}</span>
    );
};

const ActionBtn = ({ title, icon, onClick, color }) => (
    <button className="btn" title={title} onClick={onClick} style={{
        padding: '8px', background: 'var(--bg-card)',
        border: `1px solid var(--border-medium)`,
        color: color || 'var(--text-main)',
        borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{icon}</button>
);

const ROLE_BADGE = {
    super_admin: { bg: 'rgba(197,160,89,0.15)', color: '#c5a059' },
    admin: { bg: 'rgba(99,102,241,0.15)', color: '#6366f1' },
    passager: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e' },
    default: { bg: 'rgba(148,163,184,0.1)', color: '#94a3b8' },
};
const STATUS_BADGE = {
    actif: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e' },
    inactif: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444' },
    default: { bg: 'rgba(148,163,184,0.1)', color: '#94a3b8' },
};
const GPS_BADGE = {
    actif: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e' },
    maintenance: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    inactif: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444' },
    default: { bg: 'rgba(148,163,184,0.1)', color: '#94a3b8' },
};

/* ════════════════════════════════════════════════════════════════
   MODAL – Réinitialiser mot de passe
═══════════════════════════════════════════════════════════════════ */
const PasswordModal = ({ target, onClose, onSuccess, token }) => {
    const [pwd, setPwd] = useState('');
    const [confirm, setConfirm] = useState('');
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');

    const handleSubmit = async () => {
        if (pwd.length < 8) { setErr('Minimum 8 caractères.'); return; }
        if (pwd !== confirm) { setErr('Les mots de passe ne correspondent pas.'); return; }
        setErr('');
        setLoading(true);
        try {
            const r = await fetch(`${API}/users/${target.id_utilisateur}/password`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ mot_de_passe: pwd }),
            });
            const data = await r.json();
            if (!data.success) throw new Error(data.message);
            onSuccess(`✅ Mot de passe de ${target.prenom} ${target.nom} réinitialisé.`);
            onClose();
        } catch (e) { setErr(e.message); }
        finally { setLoading(false); }
    };

    return (
        <Overlay>
            <ModalCard title={`Réinitialiser MDP – ${target.prenom} ${target.nom}`} onClose={onClose} icon={<Key size={22} />}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <PasswordInput label="Nouveau mot de passe" value={pwd} onChange={setPwd} show={show} setShow={setShow} />
                    <PasswordInput label="Confirmer le mot de passe" value={confirm} onChange={setConfirm} show={show} setShow={setShow} />
                    {err && <ErrMsg msg={err} />}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button className="btn" onClick={onClose} style={{ flex: 1, padding: '12px' }}>Annuler</button>
                        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
                            style={{ flex: 2, padding: '12px', fontWeight: 800, display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                            {loading ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Lock size={16} />}
                            {loading ? 'Modification...' : 'Confirmer'}
                        </button>
                    </div>
                </div>
            </ModalCard>
        </Overlay>
    );
};

/* ════════════════════════════════════════════════════════════════
   MODAL – Ajouter / Modifier Admin
   SUPER ADMIN ONLY
═══════════════════════════════════════════════════════════════════ */
const AdminModal = ({ admin, onClose, onSave, token }) => {
    const [form, setForm] = useState({
        nom: admin?.nom || '',
        prenom: admin?.prenom || '',
        email: admin?.email || '',
        mot_de_passe: '',
        role: admin?.role || 'admin',
    });
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');
    const isEdit = !!admin;

    const set = (k) => (v) => setForm(f => ({ ...f, [k]: typeof v === 'string' ? v : v.target.value }));

    const handleSubmit = async () => {
        if (!form.nom || !form.prenom || !form.email) { setErr('Tous les champs sont requis.'); return; }
        if (!isEdit && form.mot_de_passe.length < 8) { setErr('Mot de passe : minimum 8 caractères.'); return; }
        setErr('');
        setLoading(true);
        try {
            let url = `${API}/users`;
            let method = 'POST';
            let body = form;
            if (isEdit) {
                url = `${API}/users/${admin.id_utilisateur}`;
                method = 'PUT';
                body = { nom: form.nom, prenom: form.prenom, email: form.email, role: form.role };
            }
            const r = await fetch(url, {
                method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(body),
            });
            const data = await r.json();
            if (!data.success) throw new Error(data.message);
            onSave(`✅ Admin ${isEdit ? 'modifié' : 'créé'} avec succès.`);
        } catch (e) { setErr(e.message); setLoading(false); }
    };

    return (
        <Overlay>
            <ModalCard title={isEdit ? `Modifier – ${admin.prenom} ${admin.nom}` : 'Nouvel Administrateur'} onClose={onClose} icon={<UserPlus size={22} />}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <Field label="Prénom" value={form.prenom} onChange={set('prenom')} placeholder="Salma" />
                        <Field label="Nom" value={form.nom} onChange={set('nom')} placeholder="Boukhris" />
                    </div>
                    <Field label="Email professionnel" value={form.email} onChange={set('email')} placeholder="admin@geobus.tn" type="email" />
                    <div>
                        <label style={labelStyle}>Rôle</label>
                        <select className="input" value={form.role} onChange={set('role')}>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                            <option value="passager">Passager</option>
                        </select>
                    </div>
                    {!isEdit && (
                        <PasswordInput label="Mot de passe initial" value={form.mot_de_passe} onChange={set('mot_de_passe')} show={show} setShow={setShow} />
                    )}
                    {err && <ErrMsg msg={err} />}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button className="btn" onClick={onClose} style={{ flex: 1, padding: '12px' }}>Annuler</button>
                        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
                            style={{ flex: 2, padding: '12px', fontWeight: 800, display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                            {loading ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={16} />}
                            {loading ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : "Créer l'accès"}
                        </button>
                    </div>
                </div>
            </ModalCard>
        </Overlay>
    );
};

/* ════════════════════════════════════════════════════════════════
   MODAL – Ajouter / Modifier GPS
═══════════════════════════════════════════════════════════════════ */
const GpsModal = ({ gps, onClose, onSave, token }) => {
    const [form, setForm] = useState({
        numero_serie: gps?.numero_serie || '',
        date_installation: gps?.date_installation ? gps.date_installation.split('T')[0] : new Date().toISOString().split('T')[0],
        statut: gps?.statut || 'actif',
    });
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');
    const isEdit = !!gps;
    const set = (k) => (v) => setForm(f => ({ ...f, [k]: typeof v === 'string' ? v : v.target.value }));

    const handleSubmit = async () => {
        if (!form.numero_serie) { setErr('Le numéro de série est requis.'); return; }
        setErr('');
        setLoading(true);
        try {
            const url = isEdit ? `${API}/gps/${gps.id_gps}` : `${API}/gps`;
            const method = isEdit ? 'PUT' : 'POST';
            const r = await fetch(url, {
                method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(form),
            });
            const data = await r.json();
            if (!data.success) throw new Error(data.message);
            onSave(`✅ Boitier GPS ${isEdit ? 'modifié' : 'ajouté'} avec succès.`);
        } catch (e) { setErr(e.message); setLoading(false); }
    };

    return (
        <Overlay>
            <ModalCard title={isEdit ? `Modifier GPS – ${gps.numero_serie}` : 'Nouveau Boitier GPS'} onClose={onClose} icon={<Satellite size={22} />}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Field label="Numéro de série" value={form.numero_serie} onChange={set('numero_serie')} placeholder="GEO-XXXX-YY" />
                    <Field label="Date d'installation" value={form.date_installation} onChange={set('date_installation')} type="date" />
                    <div>
                        <label style={labelStyle}>Statut</label>
                        <select className="input" value={form.statut} onChange={set('statut')}>
                            <option value="actif">Actif</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="inactif">Inactif</option>
                        </select>
                    </div>
                    {err && <ErrMsg msg={err} />}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button className="btn" onClick={onClose} style={{ flex: 1, padding: '12px' }}>Annuler</button>
                        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
                            style={{ flex: 2, padding: '12px', fontWeight: 800, display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                            {loading ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={16} />}
                            {loading ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : 'Ajouter'}
                        </button>
                    </div>
                </div>
            </ModalCard>
        </Overlay>
    );
};

/* ─── Shared sub-components ─── */
const Overlay = ({ children }) => (
    <div style={{
        position: 'fixed', inset: 0, background: 'rgba(5,8,22,0.7)',
        backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', zIndex: 2000, padding: '20px',
    }}>{children}</div>
);

const ModalCard = ({ title, onClose, icon, children }) => (
    <div style={{
        width: '100%', maxWidth: '500px', background: 'var(--bg-card)',
        borderRadius: '24px', padding: '32px', border: '1px solid var(--border-medium)',
        boxShadow: '0 25px 60px rgba(0,0,0,0.4)', animation: 'fadeUp 0.25s ease',
    }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {icon}
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-title)', margin: 0 }}>{title}</h3>
            </div>
            <button onClick={onClose} className="btn" style={{ padding: '8px', background: 'transparent', color: 'var(--text-muted)' }}><X size={22} /></button>
        </div>
        {children}
    </div>
);

const labelStyle = { display: 'block', fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' };

const Field = ({ label, value, onChange, placeholder, type = 'text' }) => (
    <div>
        <label style={labelStyle}>{label}</label>
        <input className="input" type={type} value={value} onChange={onChange} placeholder={placeholder} />
    </div>
);

const PasswordInput = ({ label, value, onChange, show, setShow }) => (
    <div>
        <label style={labelStyle}>{label}</label>
        <div style={{ position: 'relative' }}>
            <input className="input" type={show ? 'text' : 'password'} value={value}
                onChange={e => onChange(e.target.value)} placeholder="••••••••••"
                style={{ paddingRight: '48px' }} />
            <button type="button" onClick={() => setShow(s => !s)}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    </div>
);

const ErrMsg = ({ msg }) => (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--danger)', backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: '10px', padding: '10px 14px', fontSize: '0.85rem', fontWeight: 600 }}>
        <AlertTriangle size={16} /> {msg}
    </div>
);

const Toast = ({ msg, onClose }) => {
    useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
    return (
        <div style={{
            position: 'fixed', bottom: '32px', right: '32px', zIndex: 9999,
            background: 'var(--bg-card)', border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: '14px', padding: '16px 24px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            display: 'flex', alignItems: 'center', gap: '12px', animation: 'fadeUp 0.3s ease',
            fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)',
        }}>
            <CheckCircle size={20} color="var(--success)" />
            {msg}
        </div>
    );
};

/* ════════════════════════════════════════════════════════════════
   🏆  PAGE PRINCIPALE — SuperAdminPanel
═══════════════════════════════════════════════════════════════════ */
const SuperAdminPanel = () => {
    const { searchQuery = '' } = useOutletContext() || {};
    const { user, token } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    // Modals
    const [adminModal, setAdminModal] = useState(null); // null | 'new' | admin obj
    const [gpsModal, setGpsModal] = useState(null);
    const [pwdModal, setPwdModal] = useState(null);
    const [confirmDel, setConfirmDel] = useState(null); // { type, id, name }

    const showToast = (msg) => setToast(msg);

    /* ── Fetch ── */
    const fetchUsers = useCallback(async () => {
        try {
            const r = await fetch(`${API}/users`, { headers: { Authorization: `Bearer ${token}` } });
            const d = await r.json();
            if (d.success) setUsers(d.data.filter(u => u.role !== 'passager'));
        } catch { /* ignore */ }
    }, [token]);

    const fetchGps = useCallback(async () => {
        try {
            const r = await fetch(`${API}/gps`, { headers: { Authorization: `Bearer ${token}` } });
            const d = await r.json();
            if (d.success) setGpsDevices(d.data);
        } catch { /* ignore */ }
    }, [token]);

    useEffect(() => {
        setLoading(true);
        fetchUsers().finally(() => setLoading(false));
    }, [fetchUsers]);

    /* ── Delete ── */
    const handleDelete = async () => {
        if (!confirmDel) return;
        const { type, id } = confirmDel;
        const url = type === 'user' ? `${API}/users/${id}` : `${API}/gps/${id}`;
        try {
            const r = await fetch(url, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
            const d = await r.json();
            if (!d.success) throw new Error(d.message);
            showToast('✅ Suppression réussie.');
            fetchUsers();
        } catch (e) { showToast(`❌ ${e.message}`); }
        setConfirmDel(null);
    };

    /* ── Filter ── */
    const filteredUsers = users.filter(u =>
        `${u.nom} ${u.prenom} ${u.email} ${u.role}`.toLowerCase().includes(searchQuery.toLowerCase())
    );

    /* ── Stats ── */
    const stats = [
        { label: 'Super Admins', val: users.filter(u => u.role === 'super_admin').length, icon: Crown, color: 'var(--primary)' },
        { label: 'Admins', val: users.filter(u => u.role === 'admin').length, icon: Users, color: '#6366f1' },
    ];

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* ── Header ── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                        <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: 'linear-gradient(135deg, var(--primary), #d4a743)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <Crown size={22} />
                        </div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-title)', margin: 0 }}>
                            Panneau Super Admin
                        </h2>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                        Bienvenue, <strong style={{ color: 'var(--primary)' }}>{user?.prenom} {user?.nom}</strong> — Gestion complète des admins et des boitiers GPS
                    </p>
                </div>
                <button className="btn btn-primary"
                    onClick={() => setAdminModal('new')}
                    style={{ padding: '12px 22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={18} />
                    Nouvel Admin
                </button>
            </div>

            {/* ── Stats ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px' }}>
                {stats.map(s => (
                    <div key={s.label} className="glass-card" style={{ padding: '22px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '52px', height: '52px', borderRadius: '14px', backgroundColor: `${s.color}15`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <s.icon size={24} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', margin: '0 0 4px' }}>{s.label}</p>
                            <h3 style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: 'var(--font-title)', margin: 0, color: s.color }}>{loading ? '–' : s.val}</h3>
                        </div>
                    </div>
                ))}
            </div>



            {/* ════ SECTION: ADMINS ════ */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-medium)' }}>
                        {/* Table head */}
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: 'var(--bg-sidebar)' }}>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-medium)' }}>
                                    {['Administrateur', 'Email', 'Rôle', 'Date Création', 'Actions'].map((h, i) => (
                                        <th key={h} style={{ padding: '18px 20px', fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: i === 4 ? 'right' : 'left' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                        <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
                                    </td></tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Aucun administrateur trouvé.</td></tr>
                                ) : filteredUsers.map(u => (
                                    <tr key={u.id_utilisateur} className="live-item-hover" style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '16px 20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: u.role === 'super_admin' ? 'linear-gradient(135deg, var(--primary), #d4a743)' : 'var(--primary-soft)', color: u.role === 'super_admin' ? 'white' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                                                    {u.prenom?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p style={{ fontWeight: 800, margin: 0, fontSize: '0.92rem' }}>{u.prenom} {u.nom}</p>
                                                    {u.role === 'super_admin' && <p style={{ fontSize: '0.7rem', color: 'var(--primary)', margin: 0, fontWeight: 700 }}>👑 Super Admin</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.email}</td>
                                        <td>{badge(u.role, ROLE_BADGE)}</td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                            {u.date_creation ? new Date(u.date_creation).toLocaleDateString('fr-FR') : '–'}
                                        </td>
                                        <td style={{ textAlign: 'right', paddingRight: '20px' }}>
                                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                                <ActionBtn title="Réinitialiser MDP" icon={<Lock size={15} />} color="var(--warning)" onClick={() => setPwdModal(u)} />
                                                <ActionBtn title="Modifier" icon={<Edit2 size={15} />} onClick={() => setAdminModal(u)} />
                                                {u.id_utilisateur !== user?.id_utilisateur && (
                                                    <ActionBtn title="Supprimer" icon={<Trash2 size={15} />} color="var(--danger)"
                                                        onClick={() => setConfirmDel({ type: 'user', id: u.id_utilisateur, name: `${u.prenom} ${u.nom}` })} />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>



            {/* ── Security Banner ── */}
            <div className="glass-card shadow-premium" style={{ padding: '22px', background: 'linear-gradient(135deg, rgba(197,160,89,0.06), transparent)', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid var(--primary-soft)' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ShieldCheck size={28} />
                </div>
                <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px' }}>Accès Privilégié Super Admin</h4>
                    <p style={{ opacity: 0.75, fontSize: '0.82rem', lineHeight: 1.5, margin: 0, color: 'var(--text-muted)' }}>
                        Toutes vos actions sont tracées et sécurisées. Seul le Super Admin peut créer/supprimer des comptes admins et gérer les boitiers GPS de la plateforme GeoBus.
                    </p>
                </div>
            </div>

            {/* ══ MODALS ══ */}
            {adminModal && (
                <AdminModal
                    admin={adminModal === 'new' ? null : adminModal}
                    token={token}
                    onClose={() => setAdminModal(null)}
                    onSave={(msg) => { showToast(msg); setAdminModal(null); fetchUsers(); }}
                />
            )}

            {gpsModal && (
                <GpsModal
                    gps={gpsModal === 'new' ? null : gpsModal}
                    token={token}
                    onClose={() => setGpsModal(null)}
                    onSave={(msg) => { showToast(msg); setGpsModal(null); fetchGps(); }}
                />
            )}

            {pwdModal && (
                <PasswordModal
                    target={pwdModal}
                    token={token}
                    onClose={() => setPwdModal(null)}
                    onSuccess={(msg) => { showToast(msg); setPwdModal(null); }}
                />
            )}

            {/* ── Confirm Delete Dialog ── */}
            {confirmDel && (
                <Overlay>
                    <div style={{ width: '420px', background: 'var(--bg-card)', borderRadius: '20px', padding: '32px', border: '1px solid var(--danger)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', animation: 'fadeUp 0.25s ease', textAlign: 'center' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '20px', backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <AlertTriangle size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '10px' }}>Confirmer la suppression</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '28px' }}>
                            Voulez-vous vraiment supprimer <strong style={{ color: 'var(--text-main)' }}>{confirmDel.name}</strong> ? Cette action est irréversible.
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn" onClick={() => setConfirmDel(null)} style={{ flex: 1, padding: '12px' }}>Annuler</button>
                            <button className="btn" onClick={handleDelete}
                                style={{ flex: 1, padding: '12px', background: 'var(--danger)', color: 'white', fontWeight: 800, border: 'none' }}>
                                Supprimer
                            </button>
                        </div>
                    </div>
                </Overlay>
            )}

            {/* ── Toast ── */}
            {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
        </div>
    );
};

export default SuperAdminPanel;
