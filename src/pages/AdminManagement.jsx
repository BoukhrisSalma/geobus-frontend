import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Plus,
    Search,
    Check,
    X,
    Edit2,
    Trash2,
    Building2,
    ShieldAlert,
    UserCheck,
    Clock,
    Users,
    ShieldCheck,
    Save,
    RefreshCw
} from 'lucide-react';
import apiClient from '../services/api.client';
import { useAuth } from '../hooks/useAuth';

const AdminManagement = () => {
    const { t } = useTranslation();
    const { searchQuery = '' } = useOutletContext() || {};
    const { user } = useAuth();
    
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({ active: '...', pending: '...', users: '...' });

    const [showModal, setShowModal] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState(null);
    const [formData, setFormData] = useState({ name: '', agency: '', email: '', region: 'Tunis', status: 'en_attente' });
    const [saving, setSaving] = useState(false);

    // Fetch Stats
    const fetchStats = useCallback(async () => {
        try {
            const [activeRes, pendingRes, adminsRes] = await Promise.all([
                apiClient.get('/stats/agences/count?statut=active'),
                apiClient.get('/stats/agences/count?statut=en_attente'),
                apiClient.get('/stats/admins/count')
            ]);
            setStats({
                active: activeRes.data.data.count,
                pending: pendingRes.data.data.count,
                users: adminsRes.data.data.count
            });
        } catch (err) {
            console.error("Error fetching stats:", err);
        }
    }, []);

    // Fetch Agences from Backend
    const fetchAgences = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await apiClient.get('/agences');
            if (res.data && res.data.success) {
                setAdmins(res.data.data.map(item => ({
                    id: item.id_agence,
                    name: item.nom_gerant,
                    agency: item.nom_agence,
                    email: item.email,
                    status: item.statut || 'active',
                    region: item.region || '—',
                    date: item.date_creation ? new Date(item.date_creation).toLocaleDateString('fr-FR') : '—'
                })));
            }
        } catch (err) {
            console.error("Error fetching agences:", err);
            setError("Impossible de charger la liste.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAgences();
        fetchStats();
    }, [fetchAgences, fetchStats]);

    const filteredAdmins = admins.filter(admin =>
        (admin.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (admin.agency || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (admin.email || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const openModal = (admin = null) => {
        setEditingAdmin(admin);
        setFormData({
            name: admin?.name || '',
            agency: admin?.agency || '',
            email: admin?.email || '',
            region: admin?.region || 'Tunis',
            status: admin?.status || 'en_attente'
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!formData.agency || !formData.name || !formData.email) return alert("Tous les champs sont requis.");
        setSaving(true);
        try {
            const payload = {
                nom_agence: formData.agency,
                nom_gerant: formData.name,
                email: formData.email,
                region: formData.region,
                statut: formData.status
            };
            
            const res = editingAdmin 
                ? await apiClient.put(`/agences/${editingAdmin.id}`, payload)
                : await apiClient.post('/agences', payload);

            if (res.data.success) {
                if (!editingAdmin) alert("✅ Agence créée avec succès");
                setShowModal(false);
                fetchAgences();
                fetchStats();
            }
        } catch (err) {
            alert(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (email, newStatus) => {
        try {
            const admin = admins.find(a => a.email === email);
            await apiClient.put(`/agences/${admin.id}`, {
                statut: newStatus
            });
            fetchAgences();
            fetchStats();
        } catch (err) {
            alert("Erreur lors de la mise à jour du statut.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(`Supprimer définitivement cette agence ?`)) return;
        try {
            await apiClient.delete(`/agences/${id}`);
            fetchAgences();
            fetchStats();
        } catch (err) {
            alert("Erreur lors de la suppression.");
        }
    };

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* Header Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-title)', marginBottom: '4px' }}>Gestion des Agences</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Supervisez les accès agences et gérez les approbations stratégiques.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn" onClick={() => { fetchAgences(); fetchStats(); }} style={{ padding: '12px', backgroundColor: 'var(--bg-sidebar)', border: '1px solid var(--border-medium)' }}>
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button className="btn btn-primary" onClick={() => openModal()} style={{ padding: '12px 20px', fontWeight: 800 }}>
                        <Plus size={18} /> Nouvelle Agence
                    </button>
                </div>
            </div>

            {/* Summary Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                {[
                    { label: 'Agences Actives', val: stats.active, icon: Building2, color: 'var(--primary)' },
                    { label: 'En Attente', val: stats.pending, icon: Clock, color: 'var(--warning)' },
                    { label: 'Utilisateurs Agence', val: stats.users, icon: Users, color: 'var(--accent)' },
                ].map(s => (
                    <div className="glass-card" key={s.label} style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: `${s.color}15`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <s.icon size={24} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</p>
                            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'var(--font-title)' }}>{s.val}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filter Row */}
            <div className="glass-card" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', background: 'var(--bg-sidebar)' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    <input
                        type="text"
                        placeholder="Rechercher une agence, un email ou un gérant..."
                        className="input"
                        style={{ paddingLeft: '48px', backgroundColor: 'white' }}
                        onChange={(e) => {/* search handled via context in parent */}}
                    />
                </div>
                <select className="input" style={{ width: '200px', backgroundColor: 'white' }}>
                    <option>Tous les statuts</option>
                    <option>Active</option>
                    <option>En attente</option>
                    <option>Suspendu</option>
                </select>
            </div>

            {/* Table Area */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-medium)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'var(--bg-sidebar)' }}>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-medium)' }}>
                            <th style={{ padding: '20px', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>ADMINISTRATEUR</th>
                            <th style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>AGENCE / RÉGION</th>
                            <th style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>DATE D'INSCRIPTION</th>
                            <th style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>STATUT</th>
                            <th style={{ textAlign: 'right', paddingRight: '32px', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAdmins.map((admin) => (
                            <tr key={admin.id} className="live-item-hover" style={{ borderBottom: '1px solid var(--border-light)' }}>
                                <td style={{ padding: '16px 20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '12px',
                                            backgroundColor: 'var(--primary-soft)', color: 'var(--primary)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 800
                                        }}>
                                            {admin.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 800, margin: 0, fontSize: '0.95rem' }}>{admin.name}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{admin.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                                            <Building2 size={14} color="var(--primary)" />
                                            <span>{admin.agency}</span>
                                        </div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '20px' }}>{admin.region}</span>
                                    </div>
                                </td>
                                <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{admin.date}</td>
                                <td>
                                    <span style={{
                                        padding: '6px 14px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase',
                                        backgroundColor: admin.status === 'active' ? 'rgba(34, 197, 94, 0.1)' : admin.status === 'suspendu' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                        color: admin.status === 'active' ? 'var(--success)' : admin.status === 'suspendu' ? 'var(--danger)' : 'var(--warning)',
                                    }}>
                                        {admin.status === 'active' ? '✅ AUTORISÉ' : admin.status === 'suspendu' ? '❌ SUSPENDU' : '⏳ EN ATTENTE'}
                                    </span>
                                </td>
                                <td style={{ textAlign: 'right', paddingRight: '20px' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        {admin.status === 'en_attente' && (
                                            <button
                                                className="btn"
                                                title="Autoriser"
                                                onClick={() => handleStatusChange(admin.email, 'active')}
                                                style={{ padding: '8px', backgroundColor: 'transparent', color: 'var(--success)' }}
                                            >
                                                <Check size={18} />
                                            </button>
                                        )}
                                        <button
                                            className="btn"
                                            title="Modifier"
                                            onClick={() => openModal(admin)}
                                            style={{ padding: '8px', backgroundColor: 'transparent', color: 'var(--primary)' }}
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="btn"
                                            title="Supprimer"
                                            onClick={() => handleDelete(admin.id)}
                                            style={{ padding: '8px', backgroundColor: 'transparent', color: 'var(--danger)' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL AJOUT/MODIF */}
            {showModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(5, 8, 22, 0.6)',
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '450px', padding: '32px', animation: 'fadeUp 0.3s ease', backgroundColor: 'white', borderRadius: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-title)' }}>{editingAdmin ? 'Modifier l\'Agence' : 'Nouvelle Agence'}</h3>
                            <button onClick={() => setShowModal(false)} className="btn" style={{ padding: '8px', background: 'transparent' }}><X size={24} /></button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Nom du Gérant</label>
                                <input type="text" className="input" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} placeholder="Ex: Mohamed Ben Salah" />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Nom de l'Agence</label>
                                    <input type="text" className="input" value={formData.agency} onChange={e => setFormData(p => ({ ...p, agency: e.target.value }))} placeholder="Ex: Transtu Sousse" />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Région</label>
                                    <select className="input" value={formData.region} onChange={e => setFormData(p => ({ ...p, region: e.target.value }))}>
                                        <option value="Sousse">Sousse</option>
                                        <option value="Monastir">Monastir</option>
                                        <option value="Mahdia">Mahdia</option>
                                        <option value="Sfax">Sfax</option>
                                        <option value="Tunis">Tunis</option>
                                        <option value="Nabeul">Nabeul</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Email pro</label>
                                <input type="email" className="input" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} placeholder="Ex: contact@transtu.tn" disabled={!!editingAdmin} />
                                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>📧 Un email d'invitation sera envoyé automatiquement au gérant.</p>
                            </div>

                            {editingAdmin && (
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Statut de l'Accès</label>
                                    <select className="input" value={formData.status} onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}>
                                        <option value="en_attente">En attente ⏳</option>
                                        <option value="active">Autorisé ✅</option>
                                        <option value="suspendu">Suspendu ❌</option>
                                    </select>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                                <button className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '14px', background: 'var(--bg-sidebar)' }}>Annuler</button>
                                <button className="btn btn-primary" onClick={handleSave} disabled={saving || !formData.email} style={{ flex: 2, padding: '14px', fontWeight: 800 }}>
                                    <Save size={18} /> {saving ? 'Enregistrement...' : editingAdmin ? 'Mettre à jour' : "Créer l'accès"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Security Notice Card */}
            <div className="glass-card shadow-premium" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(197, 160, 89, 0.05), transparent)', display: 'flex', alignItems: 'center', gap: '24px', border: '1px solid var(--primary-soft)' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '18px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={32} />
                </div>
                <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '4px', fontWeight: 800, color: 'var(--text-main)' }}>Validation de Conformité RGPD</h4>
                    <p style={{ opacity: 0.8, fontSize: '0.85rem', lineHeight: 1.5, color: 'var(--text-muted)' }}>
                        Toute nouvelle agence est soumise à une période d'essai de 7 jours. Durant cette phase, le Super-Admin conserve un droit de regard complet sur les flux de données IoT.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AdminManagement;
