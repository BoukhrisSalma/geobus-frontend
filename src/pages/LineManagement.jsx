import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Map, MapPin, Plus, Edit, Trash2, Search, ArrowRight, CheckCircle2 } from 'lucide-react';

const LineManagement = () => {
    const { t } = useTranslation();
    const { searchQuery } = useOutletContext();
    const [lines, setLines] = useState([
        { id: 1, name: 'Ligne 12', route: 'Tunis Marine - Marsa', stops: 18, color: '#14B8A6' },
        { id: 2, name: 'Ligne 05', route: 'Passage - Ariana', stops: 12, color: '#38BDF8' },
        { id: 3, name: 'Ligne 20', route: 'Place Barcelone - Ennasr', stops: 15, color: '#F59E0B' },
    ]);

    const filteredLines = lines.filter(line =>
        line.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        line.route.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.6rem', fontWeight: 700 }}>Gestion des Lignes & Arrêts</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configurez vos itinéraires et points d'arrêt sur la carte.</p>
                </div>
                <button className="btn btn-primary">
                    <Plus size={18} /> Créer une Ligne
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '28px' }}>
                {/* Lines Table */}
                <div className="glass-card" style={{ padding: '0', overflow: 'hidden', alignSelf: 'start' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input className="input" placeholder="Rechercher une ligne..." style={{ paddingLeft: '40px', background: 'var(--border-light)' }} />
                        </div>
                    </div>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>LIGNE</th>
                                <th>ITINERAIRE</th>
                                <th>ARRÊTS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLines.map(line => (
                                <tr key={line.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: line.color, boxShadow: `0 0 10px ${line.color}` }}></div>
                                            <span style={{ fontWeight: 800 }}>{line.name}</span>
                                        </div>
                                    </td>
                                    <td style={{ fontSize: '0.85rem' }}>{line.route}</td>
                                    <td style={{ fontSize: '0.85rem', fontWeight: 700 }}>{line.stops} ARRÊTS</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn" style={{ padding: '6px', background: 'var(--border-light)' }}><Edit size={14} /></button>
                                            <button className="btn" style={{ padding: '6px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}><Trash2 size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredLines.length === 0 && (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Aucun résultat.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Map Preview Context */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden', height: '350px', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10, background: 'var(--bg-card)', padding: '8px 16px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 700, border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Map size={14} color="var(--primary)" /> Aperçu Carte
                        </div>
                        {/* Fake map background */}
                        <div style={{ width: '100%', height: '100%', background: 'var(--bg-sidebar)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ position: 'relative', width: '200px', height: '150px' }}>
                                <svg width="200" height="150" viewBox="0 0 200 150">
                                    <path d="M20 130 C 50 130, 80 20, 180 20" stroke="var(--primary)" strokeWidth="4" fill="none" opacity="0.6" strokeDasharray="8 4" />
                                    <circle cx="20" cy="130" r="6" fill="var(--bg-main)" stroke="var(--primary)" strokeWidth="2" />
                                    <circle cx="95" cy="70" r="6" fill="var(--bg-main)" stroke="var(--primary)" strokeWidth="2" />
                                    <circle cx="180" cy="20" r="6" fill="var(--bg-main)" stroke="var(--primary)" strokeWidth="2" />
                                </svg>
                                <div style={{ position: 'absolute', top: '10px', right: '0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Tunis Marine</div>
                                <div style={{ position: 'absolute', bottom: '10px', left: '0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Marsa Plage</div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card" style={{ padding: '24px' }}>
                        <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MapPin size={18} color="var(--primary)" /> Arrêts Clés (Ligne 12)
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative' }}>
                            <div style={{ position: 'absolute', left: '11px', top: '24px', bottom: '24px', width: '2px', background: 'var(--border-light)' }}></div>
                            {[
                                { name: 'Tunis Marine', type: 'Terminus' },
                                { name: 'Khereddine Pacha', type: 'Arrêt standard' },
                                { name: 'La Goulette', type: 'Arrêt standard' },
                                { name: 'Marsa Plage', type: 'Terminus' },
                            ].map((stop, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative', zIndex: 1 }}>
                                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: i === 0 || i === 3 ? 'var(--primary)' : 'var(--bg-card)', border: '2px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {i === 0 || i === 3 ? <CheckCircle2 size={12} color="white" /> : <div style={{ width: '6px', height: '6px', background: 'var(--primary)', borderRadius: '50%' }}></div>}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '0.85rem', fontWeight: i === 0 || i === 3 ? 800 : 500 }}>{stop.name}</p>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{stop.type}</p>
                                    </div>
                                    <ArrowRight size={14} color="var(--text-muted)" />
                                </div>
                            ))}
                        </div>
                        <button className="btn btn-primary" style={{ width: '100%', marginTop: '24px', background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)' }}>
                            Modifier les Arrêts
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CheckCircle2 = ({ size, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);

export default LineManagement;
