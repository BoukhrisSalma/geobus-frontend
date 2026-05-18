import React, { useState, useEffect } from 'react'; // Refreshing UI components...
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Bus,
    Users,
    Plus,
    IdCard,
    Smartphone,
    MoreVertical,
    Edit,
    Trash2,
    AlertCircle,
    Loader2
} from 'lucide-react';
import busService from '../services/bus.service';
import conducteurService from '../services/conducteur.service';

const FleetManagement = () => {
    const { searchQuery = '' } = useOutletContext() || {};
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('bus');
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState({ show: false, message: '' });
    const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null, type: null });

    const [buses, setBuses] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [form, setForm] = useState({
        plateLeft: '', plateRight: '', // Immatriculation split: [plateLeft] TUN [plateRight]
        model: '', capacity: '', year: '', maintenance: '', // For Bus
        nom: '', prenom: '', email: '', phone: '', license: '', date_recrutement: '', statut: 'actif' // For Driver
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [busList, driverList] = await Promise.all([
                busService.getBuses(),
                conducteurService.getConducteurs()
            ]);

            setBuses(busList.map(b => ({
                id: b.id_bus,
                plate: b.immatriculation,
                model: b.modele,
                capacity: b.capacite,
                year: b.annee_fabrication,
                maintenance: b.derniere_maintenance,
                status: b.statut === 'actif' ? 'Actif' : 'Maintenance'
            })));

            setDrivers(driverList.map(d => ({
                id: d.id_conducteur,
                nom: d.nom,
                prenom: d.prenom,
                name: `${d.prenom} ${d.nom}`,
                email: d.email,
                license: d.numero_permis,
                phone: d.telephone,
                date_recrutement: d.date_recrutement,
                statut: d.statut,
                status: d.statut === 'actif' ? 'En service' : (d.statut === 'en_conge' ? 'En congé' : 'Repos')
            })));
        } catch (error) {
            console.error("Error fetching fleet data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAdd = async () => {
        try {
            if (activeTab === 'bus') {
                // Assemble plate: "123 TUN 456"
                const assembledPlate = `${form.plateLeft} TUN ${form.plateRight}`;
                const busData = {
                    immatriculation: assembledPlate,
                    modele: form.model,
                    capacite: parseInt(form.capacity),
                    annee_fabrication: parseInt(form.year),
                    derniere_maintenance: form.maintenance,
                    statut: 'actif'
                };
                if (editingItem) {
                    await busService.updateBus(editingItem.id, busData);
                } else {
                    await busService.createBus(busData);
                }
            } else {
                const conducteurData = {
                    nom: form.nom,
                    prenom: form.prenom,
                    email: form.email,
                    telephone: form.phone,
                    numero_permis: form.license,
                    date_recrutement: form.date_recrutement || null,
                    statut: form.statut
                };
                if (editingItem) {
                    await conducteurService.update(editingItem.id, conducteurData);
                } else {
                    await conducteurService.create(conducteurData);
                }
            }
            fetchData();
            setShowModal(false);
            setEditingItem(null);
            setForm({ plateLeft: '', plateRight: '', model: '', capacity: '', year: '', maintenance: '', nom: '', prenom: '', email: '', phone: '', license: '', date_recrutement: '', statut: 'actif' });
            
            setNotification({ show: true, message: activeTab === 'bus' ? "Véhicule mis à jour avec succès !" : "Chauffeur mis à jour avec succès !" });
            setTimeout(() => setNotification({ show: false, message: '' }), 3000);
        } catch (error) {
            console.error("Error saving item:", error);
            alert("Erreur lors de l'enregistrement.");
        }
    };

    const handleDeleteRequest = (id, type) => {
        setDeleteConfirm({ show: true, id, type });
    };

    const confirmDelete = async () => {
        const { id, type } = deleteConfirm;
        try {
            if (type === 'bus') {
                await busService.deleteBus(id);
            } else {
                await conducteurService.delete(id);
            }
            fetchData();
            setNotification({ show: true, message: type === 'bus' ? "Véhicule supprimé avec succès ! 🗑️" : "Conducteur supprimé avec succès ! 👤" });
            setDeleteConfirm({ show: false, id: null, type: null });
            setTimeout(() => setNotification({ show: false, message: '' }), 3000);
        } catch (error) {
            console.error("Error deleting item:", error);
            alert("Erreur lors de la suppression.");
            setDeleteConfirm({ show: false, id: null, type: null });
        }
    };

    const openEdit = (item) => {
        setEditingItem(item);
        const plateParts = item.plate ? item.plate.split(' TUN ') : ['', ''];
        setForm({
            ...item,
            plateLeft: plateParts[0] || '',
            plateRight: plateParts[1] || '',
            nom: item.nom || '',
            prenom: item.prenom || '',
            phone: item.phone || '',
            license: item.license || '',
            email: item.email || '',
            year: item.year || '',
            maintenance: item.maintenance ? new Date(item.maintenance).toISOString().split('T')[0] : '',
            date_recrutement: item.date_recrutement ? new Date(item.date_recrutement).toISOString().split('T')[0] : '',
            statut: item.statut || 'actif'
        });
        setShowModal(true);
    };

    const filteredBuses = buses.filter(bus =>
        bus.plate.toLowerCase().includes(searchQuery?.toLowerCase() || '') ||
        bus.model.toLowerCase().includes(searchQuery?.toLowerCase() || '')
    );

    const filteredDrivers = drivers.filter(driver =>
        driver.name.toLowerCase().includes(searchQuery?.toLowerCase() || '') ||
        driver.license.toLowerCase().includes(searchQuery?.toLowerCase() || '')
    );

    if (loading && buses.length === 0) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', color: 'var(--primary)' }}>
                <Loader2 size={48} className="animate-spin" />
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Notification Toast */}
            {notification.show && (
                <div style={{
                    position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', padding: '14px 28px',
                    borderRadius: '16px', boxShadow: '0 15px 40px rgba(0,0,0,0.15)',
                    border: '1px solid var(--primary)',
                    zIndex: 2000, fontWeight: 800, display: 'flex', alignItems: 'center', gap: '12px',
                    animation: 'slideDown 0.3s ease-out',
                    backdropFilter: 'blur(10px)'
                }}>
                    <div style={{ width: '10px', height: '10px', background: 'var(--primary)', borderRadius: '50%' }}></div>
                    {notification.message}
                </div>
            )}

            {/* Tab Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="glass-card" style={{ padding: '6px', display: 'flex', gap: '4px', borderRadius: '14px', background: 'var(--bg-sidebar)', border: '1px solid var(--border-light)' }}>
                    <button
                        onClick={() => setActiveTab('bus')}
                        style={{
                            background: activeTab === 'bus' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'bus' ? 'white' : 'var(--text-muted)',
                            borderRadius: '10px', padding: '10px 24px', border: 'none', cursor: 'pointer', fontWeight: 700, transition: '0.2s'
                        }}
                    >
                        <Bus size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {t('buses')}
                    </button>
                    <button
                        onClick={() => setActiveTab('drivers')}
                        style={{
                            background: activeTab === 'drivers' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'drivers' ? 'white' : 'var(--text-muted)',
                            borderRadius: '10px', padding: '10px 24px', border: 'none', cursor: 'pointer', fontWeight: 700, transition: '0.2s'
                        }}
                    >
                        <Users size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> {t('conducteurs')}
                    </button>
                </div>
                <button className="btn btn-primary" onClick={() => { setEditingItem(null); setForm({ plateLeft: '', plateRight: '', model: '', capacity: '', year: '2022', maintenance: '', nom: '', prenom: '', email: '', phone: '', license: '', date_recrutement: '', statut: 'actif' }); setShowModal(true); }} style={{ padding: '12px 28px', fontWeight: 800, borderRadius: '14px' }}>
                    <Plus size={20} /> {activeTab === 'bus' ? t('new_vehicle') : t('new_driver')}
                </button>
            </div>

            {/* Modal Ajout/Edit */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{
                            width: '520px', maxWidth: '92vw',
                            padding: '28px',
                            backgroundColor: 'var(--bg-card)',
                            borderRadius: '24px',
                            border: '1px solid var(--border-medium)',
                            boxShadow: 'var(--shadow-md)',
                            boxSizing: 'border-box',
                            overflow: 'hidden'
                        }}>
                        <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '28px', color: 'var(--text-main)' }}>
                            {editingItem ? t('edit') : (activeTab === 'bus' ? t('add_bus') : t('add_driver'))}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {activeTab === 'bus' ? (
                                <>
                                    {/* Immatriculation — pleine largeur pour éviter le débordement */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>IMMATRICULATION</label>
                                        <div style={{
                                            display: 'flex', alignItems: 'center',
                                            border: '1px solid var(--border-medium)',
                                            borderRadius: '16px', overflow: 'hidden',
                                            backgroundColor: 'var(--bg-main)',
                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                            boxShadow: 'var(--shadow-sm)'
                                        }}
                                            onFocusCapture={e => {
                                                e.currentTarget.style.borderColor = 'var(--primary)';
                                                e.currentTarget.style.boxShadow = '0 0 0 4px var(--primary-soft)';
                                            }}
                                            onBlurCapture={e => {
                                                e.currentTarget.style.borderColor = 'var(--border-medium)';
                                                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                            }}
                                        >
                                            <input
                                                type="text"
                                                placeholder="123"
                                                value={form.plateLeft}
                                                onChange={e => setForm({ ...form, plateLeft: e.target.value })}
                                                style={{
                                                    flex: 1, border: 'none', outline: 'none',
                                                    padding: '14px', background: 'transparent',
                                                    color: 'var(--text-main)', fontSize: '1rem',
                                                    fontWeight: 700, textAlign: 'center',
                                                    width: '60px'
                                                }}
                                            />
                                            <div style={{
                                                padding: '12px 20px',
                                                background: 'var(--bg-sidebar)',
                                                color: 'var(--text-main)',
                                                fontWeight: 900, fontSize: '0.9rem',
                                                letterSpacing: '0.1em',
                                                userSelect: 'none',
                                                borderLeft: '1px solid var(--border-light)',
                                                borderRight: '1px solid var(--border-light)'
                                            }}>TUN</div>
                                            <input
                                                type="text"
                                                placeholder="456"
                                                value={form.plateRight}
                                                onChange={e => setForm({ ...form, plateRight: e.target.value })}
                                                style={{
                                                    flex: 1, border: 'none', outline: 'none',
                                                    padding: '14px', background: 'transparent',
                                                    color: 'var(--text-main)', fontSize: '1rem',
                                                    fontWeight: 700, textAlign: 'center',
                                                    width: '80px'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Modèle — Select dropdown + Année */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>MODÈLE</label>
                                            <select
                                                value={form.model}
                                                onChange={e => setForm({ ...form, model: e.target.value })}
                                                style={{
                                                    width: '100%', padding: '14px',
                                                    border: '1px solid var(--border-medium)',
                                                    borderRadius: '16px',
                                                    backgroundColor: 'var(--bg-main)',
                                                    color: form.model ? 'var(--text-main)' : 'var(--text-muted)',
                                                    fontSize: '0.95rem', fontWeight: 600,
                                                    outline: 'none', cursor: 'pointer',
                                                    appearance: 'auto',
                                                    boxShadow: 'var(--shadow-sm)'
                                                }}
                                                onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                                                onBlur={e => e.target.style.borderColor = 'var(--border-medium)'}
                                            >
                                                <option value="">-- Choisir un modèle --</option>
                                                <optgroup label="Mercedes-Benz">
                                                    <option>Mercedes-Benz Conecto</option>
                                                    <option>Mercedes-Benz Citaro</option>
                                                    <option>Mercedes-Benz Tourismo</option>
                                                    <option>Mercedes-Benz Intouro</option>
                                                </optgroup>
                                                <optgroup label="Isuzu">
                                                    <option>Isuzu Novociti Life</option>
                                                    <option>Isuzu Turquoise</option>
                                                    <option>Isuzu Citiport</option>
                                                </optgroup>
                                                <optgroup label="Yutong">
                                                    <option>Yutong ZK6126HG</option>
                                                    <option>Yutong ZK6109HG</option>
                                                    <option>Yutong E12</option>
                                                </optgroup>
                                                <optgroup label="King Long">
                                                    <option>King Long XMQ6127</option>
                                                    <option>King Long XMQ6119</option>
                                                </optgroup>
                                                <optgroup label="Higer">
                                                    <option>Higer KLQ6125</option>
                                                    <option>Higer KLQ6109</option>
                                                </optgroup>
                                                <optgroup label="Volvo">
                                                    <option>Volvo 7900</option>
                                                    <option>Volvo B8R</option>
                                                </optgroup>
                                                <optgroup label="MAN">
                                                    <option>MAN Lion's City</option>
                                                    <option>MAN Lion's Intercity</option>
                                                </optgroup>
                                            </select>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>ANNÉE DE FABRICATION</label>
                                            <input type="number" placeholder="2022" className="input" style={{ borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
                                        </div>
                                    </div>

                                    {/* Capacité + Maintenance — empilés verticalement */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>CAPACITÉ</label>
                                        <div style={{
                                            display: 'flex', alignItems: 'center',
                                            border: '1px solid var(--border-medium)',
                                            borderRadius: '16px', overflow: 'hidden',
                                            backgroundColor: 'var(--bg-main)',
                                            width: '100%', boxSizing: 'border-box',
                                            boxShadow: 'var(--shadow-sm)'
                                        }}
                                            onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                                            onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border-medium)'}
                                        >
                                            <input
                                                type="number"
                                                placeholder="90"
                                                value={form.capacity}
                                                onChange={e => setForm({ ...form, capacity: e.target.value })}
                                                style={{
                                                    flex: 1, border: 'none', outline: 'none',
                                                    padding: '14px', background: 'transparent',
                                                    color: 'var(--text-main)', fontSize: '1rem',
                                                    fontWeight: 700, MozAppearance: 'textfield',
                                                    minWidth: 0
                                                }}
                                            />
                                            <div style={{
                                                padding: '12px 20px',
                                                background: 'var(--bg-sidebar)',
                                                color: 'var(--text-muted)',
                                                fontWeight: 800, fontSize: '0.85rem',
                                                userSelect: 'none',
                                                borderLeft: '1px solid var(--border-light)',
                                                whiteSpace: 'nowrap'
                                            }}>Places</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>DERNIÈRE MAINTENANCE</label>
                                        <input type="date" className="input" style={{ width: '100%', boxSizing: 'border-box', borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.maintenance} onChange={e => setForm({ ...form, maintenance: e.target.value })} />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>NOM *</label>
                                            <input type="text" placeholder="Trabelsi" className="input" style={{ borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>PRÉNOM *</label>
                                            <input type="text" placeholder="Ahmed" className="input" style={{ borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>EMAIL *</label>
                                        <input type="email" placeholder="driver@geobus.tn" className="input" style={{ borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>NUMÉRO PERMIS *</label>
                                            <input type="text" placeholder="D-32104" className="input" style={{ borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.license} onChange={e => setForm({ ...form, license: e.target.value })} required />
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>TÉLÉPHONE *</label>
                                            <input type="text" placeholder="+216 22 100" className="input" style={{ borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>DATE DE RECRUTEMENT</label>
                                        <input type="date" className="input" style={{ width: '100%', boxSizing: 'border-box', borderRadius: '16px', padding: '14px', boxShadow: 'var(--shadow-sm)' }} value={form.date_recrutement} onChange={e => setForm({ ...form, date_recrutement: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>STATUT *</label>
                                        <select
                                            value={form.statut}
                                            onChange={e => setForm({ ...form, statut: e.target.value })}
                                            style={{
                                                width: '100%', padding: '14px',
                                                border: '1px solid var(--border-medium)',
                                                borderRadius: '16px',
                                                backgroundColor: 'var(--bg-main)',
                                                color: 'var(--text-main)',
                                                fontSize: '0.95rem', fontWeight: 600,
                                                outline: 'none', cursor: 'pointer',
                                                appearance: 'auto',
                                                boxShadow: 'var(--shadow-sm)'
                                            }}
                                            onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                                            onBlur={e => e.target.style.borderColor = 'var(--border-medium)'}
                                        >
                                            <option value="actif">Actif</option>
                                            <option value="inactif">Inactif</option>
                                            <option value="en_conge">En congé</option>
                                        </select>
                                    </div>
                                </>
                            )}
                            <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
                                <button className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, height: '52px', backgroundColor: 'var(--bg-sidebar)', color: 'var(--text-main)', border: '1px solid var(--border-light)', borderRadius: '16px', fontWeight: 700, fontSize: '0.95rem' }}>{t('cancel')}</button>
                                <button className="btn btn-primary" onClick={handleAdd} style={{ flex: 1.4, height: '52px', borderRadius: '16px', fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.05em' }}>{t('save')}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Delete Confirmation Modal */}
            {deleteConfirm.show && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', zIndex: 2100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="glass-card" style={{
                        width: '420px', padding: '40px 32px',
                        backgroundColor: 'var(--bg-card)', borderRadius: '28px',
                        border: '1px solid var(--border-medium)', textAlign: 'center',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                        animation: 'popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
                    }}>
                        <div style={{
                            width: '72px', height: '72px', borderRadius: '50%',
                            backgroundColor: 'rgba(239, 68, 68, 0.12)',
                            color: 'var(--danger)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 24px'
                        }}>
                            <Trash2 size={36} />
                        </div>
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px', color: 'var(--text-main)', fontFamily: 'var(--font-title)' }}>Supprimer ?</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '32px' }}>
                            Voulez-vous vraiment supprimer cet élément ?<br />
                            <span style={{ fontWeight: 600, color: 'var(--danger)' }}>Cette action est irréversible.</span>
                        </p>
                        <div style={{ display: 'flex', gap: '14px' }}>
                            <button className="btn" 
                                onClick={() => setDeleteConfirm({ show: false, id: null, type: null })}
                                style={{ flex: 1, padding: '14px', backgroundColor: 'var(--bg-sidebar)', color: 'var(--text-main)', fontWeight: 700, borderRadius: '16px' }}
                            >Annuler</button>
                            <button className="btn" 
                                onClick={confirmDelete}
                                style={{ flex: 1, padding: '14px', backgroundColor: 'var(--danger)', color: 'white', fontWeight: 700, borderRadius: '16px', border: 'none' }}
                            >Supprimer</button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'bus' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '28px' }}>
                    {filteredBuses.map(bus => (
                        <div key={bus.id} className="glass-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden', border: '1px solid var(--border-medium)', transition: '0.3s' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', position: 'relative', zIndex: 1 }}>
                                <div style={{
                                    padding: '12px',
                                    backgroundColor: 'rgba(20, 184, 166, 0.1)',
                                    color: 'var(--primary)',
                                    borderRadius: '14px'
                                }}>
                                    <Bus size={28} />
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <button className="btn" onClick={() => openEdit(bus)} style={{ padding: '8px', backgroundColor: 'transparent', color: 'var(--text-muted)' }}><MoreVertical size={18} /></button>
                                </div>
                            </div>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px', fontFamily: 'var(--font-title)', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>{bus.plate}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>{bus.model} ({bus.year})</p>

                            <div style={{ display: 'flex', gap: '24px', marginBottom: '28px' }}>
                                <div>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em' }}>{t('capacity')}</p>
                                    <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>{bus.capacity} {t('places')}</p>
                                </div>
                                <div style={{ width: '1px', background: 'var(--border-light)' }}></div>
                                <div>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em' }}>MAINTENANCE</p>
                                    <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>{bus.maintenance ? new Date(bus.maintenance).toLocaleDateString() : 'N/A'}</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button className="btn" onClick={() => openEdit(bus)} style={{ flex: 1, fontSize: '0.8rem', background: 'var(--bg-sidebar)', color: 'var(--text-main)', fontWeight: 700, border: '1px solid var(--border-light)' }}>
                                    <Edit size={14} style={{ marginRight: '6px' }} /> {t('manage')}
                                </button>
                                <button
                                    className="btn"
                                    onClick={() => handleDeleteRequest(bus.id, 'bus')}
                                    style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger)', borderRadius: '12px' }}
                                ><Trash2 size={16} /></button>
                            </div>
                        </div>
                    ))}
                    {filteredBuses.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <AlertCircle size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                            <p>{t('no_bus_found')}</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="glass-card" style={{ borderRadius: '24px', overflow: 'hidden', padding: 0, border: '1px solid var(--border-medium)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'var(--bg-sidebar)' }}>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-medium)' }}>
                                <th style={{ padding: '20px', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>{t('driver_header')}</th>
                                <th style={{ padding: '20px', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>{t('license_header')}</th>
                                <th style={{ padding: '20px', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>E-MAIL</th>
                                <th style={{ padding: '20px', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>RECRUTEMENT</th>
                                <th style={{ padding: '20px', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase' }}>{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDrivers.map(driver => (
                                <tr key={driver.id} className="live-item-hover" style={{ transition: '0.2s' }}>
                                    <td style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                            <div style={{
                                                width: '40px', height: '40px', borderRadius: '12px',
                                                backgroundColor: 'var(--primary-soft)', color: 'var(--primary)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: 800, fontSize: '1.1rem', fontFamily: 'var(--font-title)'
                                            }}>
                                                {driver.name.charAt(0)}
                                            </div>
                                            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{driver.name}</span>
                                        </div>
                                    </td>
                                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-main)' }}><IdCard size={14} color="var(--primary)" /> {driver.license}</div></td>
                                    <td><div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{driver.email}</div></td>
                                    <td><div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{driver.date_recrutement ? new Date(driver.date_recrutement).toLocaleDateString() : 'N/A'}</div></td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => openEdit(driver)} style={{ padding: '8px', background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}><Edit size={16} /></button>
                                            <button
                                                className="btn"
                                                onClick={() => handleDeleteRequest(driver.id, 'driver')}
                                                style={{ padding: '8px', background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                                            ><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredDrivers.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <Users size={48} style={{ marginBottom: '16px', opacity: 0.1 }} />
                                        <p>{t('no_driver_found')}</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default FleetManagement;
