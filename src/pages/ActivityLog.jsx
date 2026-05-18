import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { History, Search, Shield, User, Database, AlertCircle, Clock } from 'lucide-react';

const ActivityLog = () => {
    const { t } = useTranslation();
    const { searchQuery } = useOutletContext();
    const [logs, setLogs] = useState([
        { id: 1, user: 'Admin Agence #1', action: 'Modification Bus (123 TUN 456)', date: '05 Mars 2026', time: '14:52', type: 'Modif', severity: 'Info' },
        { id: 2, user: 'Super Admin', action: 'Ajout nouvelle agence ' + '"GeoBus Sud"', date: '05 Mars 2026', time: '13:10', type: 'Création', severity: 'High' },
        { id: 3, user: 'Système', action: 'Alerte Déviation Géographique - Bus #09', date: '05 Mars 2026', time: '11:22', type: 'Alerte', severity: 'Danger' },
        { id: 4, user: 'Admin Agence #2', action: 'Connexion réussie', date: '05 Mars 2026', time: '09:05', type: 'Auth', severity: 'Info' },
    ]);

    const filteredLogs = logs.filter(log =>
        log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.6rem', fontWeight: 700 }}>Journalisation des Activités</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Suivez toutes les actions effectuées sur le système pour un audit de sécurité complet.</p>
                </div>
                <div style={{ padding: '8px 16px', background: 'rgba(20, 184, 166, 0.1)', border: '1px solid var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Shield size={18} color="var(--primary)" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>Mode Audit Sécurisé</span>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="input" placeholder="Rechercher par utilisateur, action ou date..." style={{ paddingLeft: '40px', background: 'var(--border-light)' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn" style={{ padding: '10px 16px', fontSize: '0.8rem', background: 'var(--border-light)' }}>Aujourd'hui</button>
                        <button className="btn" style={{ padding: '10px 16px', fontSize: '0.8rem', background: 'var(--border-light)' }}>Sévérité</button>
                    </div>
                </div>

                <table className="table">
                    <thead>
                        <tr>
                            <th>UTILISATEUR</th>
                            <th>ACTION EFFECTUÉE</th>
                            <th>DATE & HEURE</th>
                            <th>TYPE</th>
                            <th>SÉVÉRITÉ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.map(log => (
                            <tr key={log.id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: log.user === 'Système' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {log.user === 'Système' ? <Database size={14} color="var(--accent)" /> : <User size={14} />}
                                        </div>
                                        <span style={{ fontWeight: 700 }}>{log.user}</span>
                                    </div>
                                </td>
                                <td style={{ fontSize: '0.9rem', maxWidth: '350px' }}>
                                    {log.action}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Clock size={12} color="var(--text-muted)" />
                                        <span style={{ fontSize: '0.85rem' }}>{log.time}</span>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.date}</div>
                                </td>
                                <td>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{log.type}</span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: log.severity === 'Danger' ? 'var(--danger)' : log.severity === 'High' ? 'var(--warning)' : 'var(--primary)' }}></div>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: log.severity === 'Danger' ? 'var(--danger)' : log.severity === 'High' ? 'var(--warning)' : 'var(--primary)' }}>{log.severity}</span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredLogs.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Aucune activité trouvée.</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                <div style={{ padding: '20px', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'center' }}>
                    <button className="btn" style={{ background: 'transparent', color: 'var(--primary)', fontWeight: 700 }}>Charger plus d'activités</button>
                </div>
            </div>
        </div>
    );
};

export default ActivityLog;
