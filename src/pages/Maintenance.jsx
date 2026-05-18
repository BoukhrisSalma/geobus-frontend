import React from 'react';
import { Wrench, AlertTriangle, CheckCircle2, Calendar, Clock, Plus, ArrowRight } from 'lucide-react';

const Maintenance = () => {
    const alerts = [
        { id: 1, bus: 'Bus #17', type: 'Vidange & Filtres', urgency: 'Immédiat', deadline: 'Aujourd\'hui' },
        { id: 2, bus: 'Bus #04', type: 'Révision Freins', urgency: 'Modéré', deadline: 'Dans 3 jours' },
    ];

    const tasks = [
        { id: 1, bus: 'Bus #22', action: 'Contrôle Technique', date: '08 Mars', status: 'Planifié' },
        { id: 2, bus: 'Bus #09', action: 'Réparation Climatisation', date: '12 Mars', status: 'Planifié' },
    ];

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.6rem', fontWeight: 700 }}>Maintenance Préventive</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Suivez l'état de santé de votre flotte et prévenez les pannes.</p>
                </div>
                <button className="btn btn-primary">
                    <Plus size={18} /> Planifier un Entretien
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '28px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Alerts Section */}
                    <div className="glass-card" style={{ borderLeft: '4px solid var(--danger)', padding: '24px' }}>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)', marginBottom: '20px' }}>
                            <AlertTriangle size={20} /> Alertes de Maintenance Critiques
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {alerts.map(alert => (
                                <div key={alert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '16px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--danger)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Wrench size={20} />
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '1rem', fontWeight: 700 }}>{alert.bus}</p>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{alert.type}</p>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase' }}>{alert.urgency}</p>
                                        <p style={{ fontSize: '0.85rem' }}>{alert.deadline}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Historical Health Table */}
                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-light)' }}>
                            <h4 style={{ fontSize: '1rem' }}>Historique des Interventions</h4>
                        </div>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>VEHICULE</th>
                                    <th>INTERVENTION</th>
                                    <th>DATE</th>
                                    <th>COÛT</th>
                                    <th>STATUT</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[1, 2, 3].map(i => (
                                    <tr key={i}>
                                        <td style={{ fontWeight: 700 }}>Bus #4{i}</td>
                                        <td style={{ fontSize: '0.85rem' }}>Amortisseurs AV</td>
                                        <td style={{ fontSize: '0.85rem' }}>28 Fév 2026</td>
                                        <td style={{ fontSize: '0.85rem' }}>450 DT</td>
                                        <td><span className="status-on-time" style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '10px' }}>Terminé</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Stats Card */}
                    <div className="glass-card" style={{ padding: '24px', background: 'linear-gradient(135deg, var(--bg-card), rgba(20, 184, 166, 0.05))' }}>
                        <h4 style={{ marginBottom: '20px' }}>État de Santé Flotte</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '2rem', color: 'var(--success)' }}>92%</h3>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>En Service</p>
                            </div>
                            <div style={{ width: '1px', background: 'var(--border-light)' }}></div>
                            <div>
                                <h3 style={{ fontSize: '2rem', color: 'var(--warning)' }}>05</h3>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Maintenance</p>
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Calendar Mockup */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                            <Calendar size={18} color="var(--primary)" /> Prochainement
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {tasks.map(task => (
                                <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
                                    <div style={{ textAlign: 'center', minWidth: '45px' }}>
                                        <p style={{ fontSize: '0.8rem', fontWeight: 800 }}>{task.date.split(' ')[0]}</p>
                                        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>MAR</p>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '0.9rem', fontWeight: 700 }}>{task.bus}</p>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{task.action}</p>
                                    </div>
                                    <button className="btn" style={{ padding: '6px', background: 'transparent' }}><ArrowRight size={16} /></button>
                                </div>
                            ))}
                        </div>
                        <button className="btn" style={{ width: '100%', marginTop: '20px', background: 'var(--border-light)', fontSize: '0.8rem' }}>
                            Voir Calendrier Complet
                        </button>
                    </div>

                    {/* Quick Tips */}
                    <div className="glass-card" style={{ padding: '20px', background: 'rgba(56, 189, 248, 0.03)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '4px' }}>Astuce Maintenance</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            En suivant le plan préventif, vous réduisez les coûts de réparation de **22%** en moyenne sur l'année.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Maintenance;
