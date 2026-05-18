import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    ShieldCheck, Plus, Trash2, CheckCircle, X, RefreshCw,
    AtSign, UserCheck, ShieldAlert, Search
} from 'lucide-react';
import apiClient from '../services/api.client';
import { useAuth } from '../hooks/useAuth';
const API_PORT = '6062';

/* --- Tiny Helpers --- */
const badge = (val, onClick) => {
    const isActif = val === 'actif';
    return (
        <span 
            onClick={onClick}
            title={!isActif ? "Compte désactivé — cliquez ✓ pour activer" : ""}
            style={{
                padding: '4px 12px', borderRadius: '50px', fontSize: '0.72rem',
                fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                backgroundColor: isActif ? 'rgba(34,197,94,0.12)' : 'rgba(156,163,175,0.15)',
                color: isActif ? '#22c55e' : '#6b7280',
                cursor: !isActif ? 'help' : 'default',
                border: isActif ? 'none' : '1px solid rgba(156,163,175,0.3)'
            }}
        >
            {isActif ? 'actif' : 'INACTIF'}
        </span>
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

const AccessManagement = () => {
    const { searchQuery = '' } = useOutletContext() || {};
    const { user } = useAuth(); // Use api.client's automatic token injection

    const [users, setUsers] = useState([]);
    const [whitelist, setWhitelist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [newEmail, setNewEmail] = useState('');

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [rU, rW] = await Promise.all([
                apiClient.get('/users'),
                apiClient.get('/users/admin/whitelist')
            ]);
            
            if (rU.data.success) {
                setUsers(rU.data.data);
            }
            if (rW.data.success) {
                setWhitelist(rW.data.data);
            }
        } catch (err) { 
            console.error("Fetch data error:", err);
            showToast("❌ Erreur lors du chargement des données.");
        } finally { 
            setLoading(false); 
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const toggleStatus = async (u) => {
        try {
            const res = await apiClient.patch(`/users/${u.id_utilisateur}/status`, {
                is_active: !u.is_active
            });
            if (res.data.success) {
                showToast(`Statut de ${u.prenom} mis à jour.`);
                fetchData();
            }
        } catch (e) { 
            const msg = e.response?.data?.message || e.message;
            showToast(`❌ ${msg}`); 
        }
    };

    const updateRole = async (userId, newRole) => {
        try {
            const res = await apiClient.patch(`/users/${userId}/role`, { role: newRole });
            if (res.data.success) {
                showToast(`Rôle mis à jour avec succès.`);
                fetchData();
            }
        } catch (err) {
            const msg = err.response?.data?.message || err.message;
            showToast(`❌ ${msg}`);
        }
    };

    const addWhitelist = async () => {
        if (!newEmail) return;
        try {
            const res = await apiClient.post('/users/admin/whitelist', { email: newEmail });
            if (res.data.success) {
                showToast('Email autorisé avec succès !');
                setNewEmail('');
                fetchData();
            }
        } catch (e) { 
            const msg = e.response?.data?.message || e.message;
            showToast(`❌ ${msg}`); 
        }
    };

    const removeWhitelist = async (email) => {
        try {
            const res = await apiClient.delete(`/users/admin/whitelist/${email}`);
            if (res.data.success) {
                showToast('Retiré de la whitelist');
                fetchData();
            }
        } catch (err) { 
            showToast('❌ Erreur lors du retrait'); 
        }
    };

    const filteredUsers = users.filter(u =>
        `${u.nom} ${u.prenom} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* --- Header --- */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{
                    width: '52px', height: '52px', borderRadius: '16px',
                    background: 'linear-gradient(135deg, var(--primary), #d4a743)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
                }}>
                    <ShieldCheck size={28} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-title)', margin: 0 }}>
                        Gestion des Accès
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                        Contrôle de la sécurité et autorisation des emails professionnels.
                    </p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

                {/* --- Whitelist Section --- */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AtSign size={18} color="var(--primary)" /> Emails Autorisés (Whitelist)
                    </h3>

                    <div className="glass-card" style={{ padding: '24px', display: 'flex', gap: '12px', alignItems: 'flex-end', background: 'var(--bg-sidebar)' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
                                Nouvel Email
                            </label>
                            <input className="input" placeholder="personnel@geobus.tn" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
                        </div>
                        <button className="btn btn-primary" onClick={addWhitelist} style={{ padding: '12px 20px', fontWeight: 800 }}>
                            <Plus size={18} /> Autoriser
                        </button>
                    </div>

                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-medium)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: 'var(--bg-sidebar)' }}>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-medium)' }}>
                                    <th style={{ padding: '16px 20px', fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>EMAIL</th>
                                    <th style={{ textAlign: 'right', paddingRight: '20px', fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={2} style={{ textAlign: 'center', padding: '20px' }}><RefreshCw size={20} className="spin" /></td></tr>
                                ) : whitelist.length === 0 ? (
                                    <tr><td colSpan={2} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Vide.</td></tr>
                                ) : whitelist.map(it => (
                                    <tr key={it.email} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '12px 20px', fontWeight: 700, fontSize: '0.85rem' }}>{it.email}</td>
                                        <td style={{ textAlign: 'right', paddingRight: '16px' }}>
                                            <button className="btn" onClick={() => removeWhitelist(it.email)} style={{ padding: '6px', color: 'var(--danger)', background: 'transparent', border: 'none' }}><Trash2 size={14} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* --- Activation Section --- */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <UserCheck size={18} color="var(--success)" /> Modération des Comptes
                    </h3>

                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-medium)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: 'var(--bg-sidebar)' }}>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-medium)' }}>
                                    <th style={{ padding: '16px 20px', fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>UTILISATEUR</th>
                                    <th style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>STATUT</th>
                                    <th style={{ textAlign: 'right', paddingRight: '20px', fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: '20px' }}>Chargement...</td></tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Aucun admin.</td></tr>
                                ) : filteredUsers.map(u => (
                                    <tr key={u.id_utilisateur} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '12px 20px' }}>
                                            <p style={{ fontWeight: 800, margin: 0, fontSize: '0.85rem' }}>{u.prenom} {u.nom}</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>{u.email}</p>
                                                <select 
                                                    value={u.role} 
                                                    onChange={(e) => updateRole(u.id_utilisateur, e.target.value)}
                                                    disabled={Number(u.id_utilisateur) === Number(user?.sub)}
                                                    style={{ 
                                                        fontSize: '0.65rem', padding: '2px 4px', border: 'none', 
                                                        background: 'rgba(197,160,89,0.1)', color: 'var(--primary)', 
                                                        fontWeight: 800, borderRadius: '4px', outline: 'none', cursor: 'pointer'
                                                    }}
                                                >
                                                    <option value="passager">PASSAGER</option>
                                                    <option value="admin">ADMIN</option>
                                                    <option value="super_admin">SUPER ADMIN</option>
                                                </select>
                                            </div>
                                        </td>
                                        <td>{badge(u.is_active ? 'actif' : 'inactif', () => !u.is_active && toggleStatus(u))}</td>
                                        <td style={{ textAlign: 'right', paddingRight: '16px' }}>
                                            {Number(u.id_utilisateur) !== Number(user?.sub) && (
                                                <ActionBtn
                                                    title={u.is_active ? "Désactiver" : "Activer"}
                                                    icon={u.is_active ? <X size={14} /> : <CheckCircle size={14} />}
                                                    color={u.is_active ? "var(--danger)" : "var(--success)"}
                                                    onClick={() => toggleStatus(u)}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* --- Info Banner --- */}
            <div className="glass-card shadow-premium" style={{ padding: '22px', background: 'linear-gradient(135deg, rgba(197,160,89,0.06), transparent)', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid var(--primary-soft)' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldAlert size={28} />
                </div>
                <p style={{ opacity: 0.75, fontSize: '0.85rem', lineHeight: 1.5, margin: 0, color: 'var(--text-muted)' }}>
                    <strong>Note de sécurité :</strong> Seuls les administrateurs activés et whitelisted peuvent accéder au dashboard GeoBus. Les Super Admins sont protégés contre la désactivation accidentelle.
                </p>
            </div>

            {/* --- Toast --- */}
            {toast && (
                <div style={{
                    position: 'fixed', bottom: '32px', right: '32px', zIndex: 9999,
                    background: 'var(--bg-card)', border: '1px solid var(--primary-soft)',
                    borderRadius: '14px', padding: '16px 24px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                    display: 'flex', alignItems: 'center', gap: '12px', animation: 'fadeUp 0.3s ease',
                    fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)',
                }}>
                    <CheckCircle size={20} color="var(--success)" /> {toast}
                </div>
            )}
        </div>
    );
};

export default AccessManagement;
