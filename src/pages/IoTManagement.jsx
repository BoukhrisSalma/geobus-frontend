
import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Plus,
    Search,
    Cpu,
    Signal,
    Activity,
    Zap,
    Wifi,
    WifiOff,
    Database,
    X,
    Save,
    Trash2,
    RefreshCw,
    Link as LinkIcon,
    Unlink,
    AlertTriangle,
    CheckCircle,
    Edit3
} from 'lucide-react';
import apiClient from '../services/api.client';

const IoTManagement = () => {
    const { t } = useTranslation();
    const { searchQuery = '' } = useOutletContext() || {};
    
    const [devices, setDevices] = useState([]);
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [toast, setToast] = useState(null);

    const [form, setForm] = useState({
        numero_serie: '',
        numero_sim: '',
        operateur_sim: 'Ooredoo',
        statut: 'actif',
        date_installation: new Date().toISOString().split('T')[0],
        unassign: false,
        assign_to_bus_id: ''
    });

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };
    const fetchDevices = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/gps');
            console.log('📡 [IoT-API-RESPONSE]', res.data); // Confirmer la réception des données
            if (res.data.success) {
                setDevices(res.data.data);
            }
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);
    
    const fetchBuses = useCallback(async () => {
        try {
            const res = await apiClient.get('/buses');
            if (res.data.success) {
                setBuses(res.data.data);
            }
        } catch (err) {
            console.error('Fetch buses error:', err);
        }
    }, []);
    
    useEffect(() => {
        fetchDevices();
        fetchBuses();
    }, [fetchDevices, fetchBuses]);

    const handleOpenAdd = () => {
        setModalMode('add');
        setForm({ 
            numero_serie: '', 
            numero_sim: '', 
            operateur_sim: 'Ooredoo', 
            statut: 'actif', 
            date_installation: new Date().toISOString().split('T')[0],
            unassign: false, 
            assign_to_bus_id: '' 
        });
        setShowModal(true);
    };

    const handleOpenEdit = (dev) => {
        setModalMode('edit');
        setSelectedDevice(dev);
        setForm({
            numero_serie: dev.numero_serie,
            numero_sim: dev.numero_sim || '',
            operateur_sim: dev.operateur_sim || 'Ooredoo',
            statut: dev.statut || 'actif',
            date_installation: dev.date_installation ? new Date(dev.date_installation).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            unassign: false,
            assign_to_bus_id: '',
            is_assigned: !!dev.bus_immatriculation,
            bus_immatriculation: dev.bus_immatriculation,
            id_bus: dev.id_bus
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Voulez-vous vraiment supprimer ce boîtier ?')) return;
        try {
            const res = await apiClient.delete(`/gps/${id}`);
            if (res.data.success) {
                showToast('✅ Boîtier supprimé.');
                fetchDevices();
            } else {
                showToast(`❌ ${res.data.message}`);
            }
        } catch (err) {
            showToast('❌ Erreur lors de la suppression.');
        }
    };

    const handleSubmit = async () => {
        if (!form.numero_serie) {
            showToast('⚠️ Le numéro de série est requis.');
            return;
        }
        try {
            const res = modalMode === 'add' 
                ? await apiClient.post('/gps', form)
                : await apiClient.put(`/gps/${selectedDevice.id_gps}`, form);

            if (res.data.success) {
                showToast(`✅ Boîtier ${modalMode === 'add' ? 'ajouté' : 'mis à jour'}.`);
                setShowModal(false);
                fetchDevices();
                fetchBuses();
            } else {
                showToast(`❌ ${res.data.message}`);
            }
        } catch (err) {
            showToast('❌ Erreur de connexion au serveur.');
        }
    };

    const filteredDevices = devices.filter(dev =>
        (dev.numero_serie || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dev.numero_sim || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dev.vehicule || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-title)', marginBottom: '4px' }}>Gestion des Boîtiers GPS</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Administrez l'inventaire matériel, les cartes SIM et surveillez la connectivité.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button 
                        className="btn" 
                        onClick={fetchDevices} 
                        style={{ 
                            background: 'var(--bg-sidebar)', 
                            padding: '12px', 
                            border: '1px solid var(--border-light)',
                            borderRadius: '12px',
                            color: 'var(--text-main)',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = 'var(--border-light)'}
                        onMouseOut={(e) => e.currentTarget.style.background = 'var(--bg-sidebar)'}
                    >
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    </button>
                    <button 
                        className="btn btn-primary" 
                        onClick={handleOpenAdd} 
                        style={{ 
                            padding: '12px 24px', 
                            borderRadius: '14px', 
                            fontWeight: 800, 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '10px',
                            boxShadow: '0 10px 20px rgba(212, 175, 55, 0.2)',
                            fontSize: '0.9rem',
                            letterSpacing: '0.5px'
                        }}
                    >
                        <Plus size={20} strokeWidth={3} /> AJOUTER UN BOÎTIER
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                {[
                    { label: 'Stock Total', val: devices.length, icon: Database, color: 'var(--primary)' },
                    { label: 'Actifs (Sync)', val: devices.filter(d => d.statut === 'actif').length, icon: Activity, color: 'var(--success)' },
                    { label: 'Maintenance', val: devices.filter(d => d.statut === 'maintenance').length, icon: Zap, color: 'var(--warning)' },
                    { label: 'Hors Ligne', val: devices.filter(d => d.statut === 'hors_ligne').length, icon: WifiOff, color: 'var(--danger)' },
                ].map(s => (
                    <div className="glass-card" key={s.label} style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.05 }}>
                            <s.icon size={80} />
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px' }}>{s.label}</p>
                        <h3 style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-title)', color: s.color }}>{loading ? '...' : s.val}</h3>
                    </div>
                ))}
            </div>

            {/* Hardware Table */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th style={{ padding: '20px' }}>BOÎTIER / IMEI</th>
                            <th>CARTE SIM</th>
                            <th>AFFECTATION VEHICULE</th>
                            <th>STATUT</th>
                            <th>DATE INSTALL.</th>
                            <th style={{ textAlign: 'right', paddingRight: '20px' }}>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                           <tr>
                               <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                                   <RefreshCw size={30} className="spin" style={{ color: 'var(--primary)' }} />
                               </td>
                           </tr>
                        )}
                        {!loading && filteredDevices.length === 0 && (
                            <tr>
                                <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                    Aucun boîtier trouvé.
                                </td>
                            </tr>
                        )}
                        {!loading && filteredDevices.map((dev) => (
                            <tr key={dev.id_gps} className="live-item-hover">
                                <td style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        <div style={{ padding: '10px', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', borderRadius: '12px' }}>
                                            <Cpu size={20} />
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 800, margin: 0, fontSize: '0.95rem', fontFamily: 'monospace' }}>{dev.numero_serie}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, letterSpacing: '0.5px' }}>ID #{dev.id_gps}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div>
                                        <p style={{ fontWeight: 700, margin: 0, fontSize: '0.85rem' }}>{dev.numero_sim || '–'}</p>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>{dev.operateur_sim || '–'}</p>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: !dev.vehicule ? 'var(--text-muted)' : 'var(--text-main)' }}>
                                        {!dev.vehicule ? <Unlink size={16} /> : <LinkIcon size={16} color="var(--primary)" />}
                                        <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{dev.vehicule || 'Non assigné'}</span>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ 
                                        display: 'flex', alignItems: 'center', gap: '8px', 
                                        color: dev.statut === 'actif' ? 'var(--success)' : dev.statut === 'maintenance' ? 'var(--warning)' : 'var(--danger)' 
                                    }}>
                                        {dev.statut === 'actif' ? <Wifi size={16} /> : <WifiOff size={16} />}
                                        <span style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                            {dev.statut === 'hors_ligne' ? 'HORS LIGNE' : dev.statut}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--text-muted)' }}>
                                        {dev.date_installation ? new Date(dev.date_installation).toLocaleDateString('fr-FR') : '–'}
                                    </p>
                                </td>
                                <td style={{ textAlign: 'right', paddingRight: '20px' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button className="btn" onClick={() => handleOpenEdit(dev)} style={{ padding: '8px', background: 'var(--bg-main)', border: '1px solid var(--border-light)', color: 'var(--primary)' }} title="Modifier">
                                            <Edit3 size={16} />
                                        </button>
                                        <button className="btn" onClick={() => handleDelete(dev.id_gps)} style={{ padding: '8px', color: 'var(--danger)', background: 'transparent' }} title="Supprimer">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL AJOUT/EDIT IoT */}
            {showModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(5, 8, 22, 0.8)',
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 1000, padding: '20px'
                }}>
                    <div className="glass-card" style={{ 
                        width: '100%', 
                        maxWidth: '520px', 
                        padding: '40px', 
                        animation: 'fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                        border: '1px solid rgba(212, 175, 55, 0.2)',
                        boxShadow: '0 40px 100px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ 
                                    width: '48px', 
                                    height: '48px', 
                                    background: 'linear-gradient(135deg, var(--primary), #b8860b)', 
                                    color: 'white', 
                                    borderRadius: '14px', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    boxShadow: '0 8px 16px rgba(212, 175, 55, 0.3)'
                                }}>
                                    <Cpu size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.6rem', fontWeight: 900, fontFamily: 'var(--font-title)', color: 'var(--text-main)', margin: 0 }}>
                                        {modalMode === 'add' ? 'Nouveau Boîtier' : 'Modifier Boîtier'}
                                    </h3>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Configuration du matériel GPS</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setShowModal(false)} 
                                className="btn" 
                                style={{ 
                                    padding: '8px', 
                                    background: 'rgba(255,255,255,0.05)', 
                                    borderRadius: '50%',
                                    transition: 'all 0.2s'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>N° SÉRIE / ID</label>
                                    <input 
                                        type="text" 
                                        className="input" 
                                        value={form.numero_serie}
                                        onChange={(e) => setForm({...form, numero_serie: e.target.value})}
                                        placeholder="Ex: GEO-X1" 
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>STATUT</label>
                                    <select 
                                        className="input"
                                        value={form.statut}
                                        onChange={(e) => setForm({...form, statut: e.target.value})}
                                    >
                                        <option value="actif">Actif</option>
                                        <option value="maintenance">Maintenance</option>
                                        <option value="inactif">Inactif</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>N° CARTE SIM</label>
                                    <input 
                                        type="text" 
                                        className="input" 
                                        value={form.numero_sim}
                                        onChange={(e) => setForm({...form, numero_sim: e.target.value})}
                                        placeholder="+216 ..." 
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>OPÉRATEUR</label>
                                    <select 
                                        className="input"
                                        value={form.operateur_sim}
                                        onChange={(e) => setForm({...form, operateur_sim: e.target.value})}
                                    >
                                        <option value="Ooredoo">Ooredoo</option>
                                        <option value="Orange">Orange</option>
                                        <option value="Tunisie Telecom">Tunisie Telecom</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>DATE D'INSTALLATION</label>
                                <input 
                                    type="date" 
                                    className="input" 
                                    value={form.date_installation}
                                    onChange={(e) => setForm({...form, date_installation: e.target.value})}
                                />
                            </div>

                            <div className="glass-card" style={{ padding: '24px', background: 'var(--bg-sidebar)', border: '1px solid var(--border-light)', borderRadius: '18px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            {form.is_assigned ? <LinkIcon size={18} color="var(--primary)" /> : <Unlink size={18} color="var(--text-muted)" />}
                                            <div>
                                                <p style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0, color: form.is_assigned ? 'var(--primary)' : 'var(--text-main)' }}>
                                                    {form.is_assigned ? `AFFECTÉ AU BUS : ${form.bus_immatriculation}` : 'NON ASSIGNÉ'}
                                                </p>
                                                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>
                                                    {form.is_assigned ? 'Le boîtier transmettra les données de ce bus' : 'Aucun bus n\'utilisera ce boîtier pour le moment'}
                                                </p>
                                            </div>
                                        </div>
                                        {form.is_assigned && (
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '6px 12px', background: 'rgba(255, 71, 87, 0.1)', borderRadius: '8px' }}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={form.unassign} 
                                                    onChange={(e) => setForm({...form, unassign: e.target.checked, assign_to_bus_id: ''})}
                                                    style={{ width: '16px', height: '16px', accentColor: 'var(--danger)' }}
                                                />
                                                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--danger)' }}>DISSOCIER</span>
                                            </label>
                                        )}
                                    </div>

                                    {(!form.is_assigned || form.unassign) && (
                                        <div className="form-group" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                <Plus size={14} /> Choisir un bus pour l'installation
                                            </label>
                                            <select 
                                                className="input"
                                                value={form.assign_to_bus_id}
                                                onChange={(e) => setForm({...form, assign_to_bus_id: e.target.value, unassign: false})}
                                                style={{ 
                                                    background: 'var(--bg-card)', 
                                                    borderColor: 'var(--primary-soft)', 
                                                    height: '45px',
                                                    fontSize: '0.9rem',
                                                    fontWeight: 600
                                                }}
                                            >
                                                <option value="">-- Sélectionner un véhicule --</option>
                                                {buses.map(bus => (
                                                    <option key={bus.id_bus} value={bus.id_bus}>
                                                        🚌 {bus.immatriculation} ({bus.modele}) {bus.id_gps ? '⚠️' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '8px', fontStyle: 'italic' }}>
                                                Note : Sélectionner un bus déjà assigné (⚠️) déplacera ce GPS vers celui-ci.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                                <button className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '14px', background: 'var(--border-light)' }}>Annuler</button>
                                <button className="btn btn-primary" onClick={handleSubmit} style={{ flex: 2, padding: '14px' }}>
                                    <Save size={18} /> {modalMode === 'add' ? 'Enregistrer' : 'Mettre à jour'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast && (
                <div style={{
                    position: 'fixed', bottom: '32px', right: '32px', zIndex: 1001,
                    background: 'var(--bg-card)', border: '1px solid var(--primary-soft)',
                    borderRadius: '14px', padding: '16px 24px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                    display: 'flex', alignItems: 'center', gap: '12px', animation: 'fadeUp 0.3s ease'
                }}>
                    {toast.includes('✅') ? <CheckCircle size={20} color="var(--success)" /> : <AlertTriangle size={20} color="var(--danger)" />}
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{toast}</span>
                </div>
            )}
        </div>
    );
};

export default IoTManagement;
