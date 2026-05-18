import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Bell, AlertTriangle, Info, Clock, Eye,
    Trash2, ChevronRight, Shield,
    Zap, Map, Save, Settings, ChevronDown, ChevronUp
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { io } from 'socket.io-client';
import alertService from '../services/alert.service';

// ─── Rule metadata by type ────────────────────────────────────────────────────
const RULE_META = {
    vitesse:    { ruleNum: 'R-001', Icon: Zap,   min: 20,  max: 200,  unit: 'km/h',   advLabel: 'Vitesse max autorisée (km/h)' },
    zone:       { ruleNum: 'R-002', Icon: Map,   min: 100, max: 2000, unit: 'mètres', advLabel: 'Rayon de la zone (mètres)' },
    retard:     { ruleNum: 'R-003', Icon: Clock, min: 1,   max: 120,  unit: 'min',    advLabel: 'Délai avant alerte (minutes)' },
    inactivite: { ruleNum: 'R-004', Icon: Info,  min: 1,   max: 60,   unit: 'min',    advLabel: "Durée d'inactivité (minutes)" },
    vigilance:  { ruleNum: 'R-005', Icon: Eye,   min: 50,  max: 95,   unit: '%',      advLabel: 'Seuil de vigilance (%)' },
};

const detectType = (nom = '') => {
    const n = nom.toLowerCase();
    if (n.includes('vitesse'))   return 'vitesse';
    if (n.includes('zone'))      return 'zone';
    if (n.includes('retard'))    return 'retard';
    if (n.includes('inactivit')) return 'inactivite';
    if (n.includes('vigilance')) return 'vigilance';
    return 'vitesse';
};

const getDesc = (type, threshold) => {
    switch (type) {
        case 'vitesse':    return 'Détecte si un conducteur dépasse la limite de vitesse autorisée.';
        case 'zone':       return 'Déclenche une alerte si le bus sort du périmètre géographique défini.';
        case 'retard':     return `Alerte l'admin si le bus a plus de ${threshold} minutes de retard sur son trajet.`;
        case 'inactivite': return 'Surveille si le GPS ne bouge plus pendant que le moteur tourne.';
        case 'vigilance':  return "Détecte la somnolence et l'inattention via analyse IA du flux vidéo.";
        default:           return '';
    }
};

const enrichRule = (r) => {
    const type = detectType(r.nom_regle);
    const meta = RULE_META[type];
    return {
        ...r,
        id: r.id_regle,
        type,
        meta,
        threshold: Number(r.seuil) || meta.min,
        active: !!r.est_actif,
        name: r.nom_regle,
        gravite: r.gravite_defaut || 'moyenne',
        canal: r.canal_alerte || 'les_deux',
        notifEmail: true,
    };
};

const VIGILANCE_FALLBACK = enrichRule({
    id_regle: 'static-vigilance',
    nom_regle: 'Vigilance Conducteur (IA)',
    seuil: 80,
    est_actif: 1,
    gravite_defaut: 'elevee',
    canal_alerte: 'les_deux',
});

// ─── Component ────────────────────────────────────────────────────────────────
const NotificationsPage = () => {
    const { searchQuery } = useOutletContext();
    const { t } = useTranslation();

    const [activeTab, setActiveTab]         = useState('notifications');
    const [filterType, setFilterType]       = useState('all');
    const [rules, setRules]                 = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [activeCount, setActiveCount]     = useState(0);
    const [toast, setToast]                 = useState(null);   // { msg, ok }
    const [savingRule, setSavingRule]       = useState(null);   // rule id
    const [expandedRules, setExpandedRules] = useState({});     // { id: bool }
    const [channels, setChannels]           = useState([
        { id: 'admin',  name: 'Dashboard Admin',         active: true },
        { id: 'mobile', name: 'Application Mobile Admin', active: true },
        { id: 'email',  name: 'Email de Sécurité',       active: true },
    ]);

    // ── Toast ──────────────────────────────────────────────────────────────────
    const showToast = (msg, ok = true) => {
        setToast({ msg, ok });
        setTimeout(() => setToast(null), 4000);
    };

    // ── Socket ─────────────────────────────────────────────────────────────────
    useEffect(() => {
        const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
        const socket = io(socketUrl, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
        });

        socket.on('new-alert', (newNotif) => {
            setNotifications(prev => [{
                id: newNotif.id || Date.now(),
                type: 'danger',
                title: newNotif.title,
                desc: newNotif.desc,
                time: newNotif.time,
                statut: 'active',
                unread: true,
            }, ...prev]);
            setActiveCount(prev => prev + 1);
            window.dispatchEvent(new CustomEvent('update-notif-count', { detail: activeCount + 1 }));
        });

        socket.on('alert-resolved', ({ id }) => {
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, statut: 'resolu' } : n));
            setActiveCount(prev => Math.max(0, prev - 1));
        });

        socket.on('active-count-update', ({ count }) => {
            setActiveCount(count);
            window.dispatchEvent(new CustomEvent('update-notif-count', { detail: count }));
        });

        return () => socket.disconnect();
    }, []);

    // ── Data fetch ─────────────────────────────────────────────────────────────
    const fetchData = async () => {
        try {
            const [dbRules, dbAlerts] = await Promise.all([
                alertService.getRules(),
                alertService.getAlerts(),
            ]);

            let enriched = dbRules.map(enrichRule);
            if (!enriched.some(r => r.type === 'vigilance')) {
                enriched = [...enriched, VIGILANCE_FALLBACK];
            }
            setRules(enriched);

            setNotifications(dbAlerts.map(a => ({
                id: a.id_alerte,
                type: a.gravite === 'elevee' ? 'danger' : 'warning',
                title: (a.type_alerte || '').toUpperCase(),
                desc: a.description,
                time: a.date_heure,
                unread: !a.est_lue,
                statut: a.statut,
            })));

            const activeNow = dbAlerts.filter(a =>
                a.statut === 'active' &&
                new Date(a.date_heure) > new Date(Date.now() - 3_600_000)
            ).length;
            setActiveCount(activeNow);
            window.dispatchEvent(new CustomEvent('update-notif-count', { detail: activeNow }));
        } catch (err) { console.error('Fetch error:', err); }
    };

    useEffect(() => { fetchData(); }, []);

    // ── Handlers ───────────────────────────────────────────────────────────────
    const handleToggle = async (rule) => {
        const newActive = !rule.active;
        setRules(prev => prev.map(r => r.id === rule.id ? { ...r, active: newActive } : r));
        if (String(rule.id).startsWith('static')) return;
        try {
            await alertService.updateRule(rule.id, { est_actif: newActive });
            showToast(newActive ? '✅ Règle activée' : '✅ Règle désactivée');
        } catch {
            setRules(prev => prev.map(r => r.id === rule.id ? { ...r, active: !newActive } : r));
            showToast('❌ Erreur lors de la mise à jour', false);
        }
    };

    const handleSave = async (rule) => {
        if (String(rule.id).startsWith('static')) {
            showToast('✅ Règle IA gérée automatiquement par le système');
            return;
        }
        setSavingRule(rule.id);
        try {
            await alertService.updateRule(rule.id, {
                seuil: parseFloat(rule.threshold),
                est_actif: rule.active,
                gravite_defaut: rule.gravite,
                canal_alerte: rule.canal,
            });
            showToast('✅ Règle sauvegardée avec succès');
        } catch {
            showToast('❌ Erreur lors de la sauvegarde', false);
        } finally {
            setSavingRule(null);
        }
    };

    const handleThreshold = (ruleId, value) =>
        setRules(prev => prev.map(r => r.id === ruleId ? { ...r, threshold: Number(value) } : r));

    const handleAdvanced = (ruleId, field, value) =>
        setRules(prev => prev.map(r => r.id === ruleId ? { ...r, [field]: value } : r));

    const toggleAccordion = (ruleId) =>
        setExpandedRules(prev => ({ ...prev, [ruleId]: !prev[ruleId] }));

    const handleClearOld = async () => {
        if (!window.confirm('Voulez-vous supprimer les alertes de plus de 24h ?')) return;
        const cutoff = Date.now() - 24 * 3_600_000;
        const removed = notifications.filter(n => new Date(n.time) <= cutoff).length;
        setNotifications(notifications.filter(n => new Date(n.time) > cutoff));
        showToast(`✅ ${removed} alerte(s) supprimée(s)`);
    };

    const handleClearAll = async () => {
        if (!window.confirm('Vider TOUT le journal ?')) return;
        await alertService.clearAllAlerts();
        setNotifications([]);
        setActiveCount(0);
        window.dispatchEvent(new CustomEvent('update-notif-count', { detail: 0 }));
    };

    // ── Helpers ────────────────────────────────────────────────────────────────
    const safeFormatTime = (timeStr) => {
        try { return formatDistanceToNow(new Date(timeStr), { addSuffix: true, locale: fr }); }
        catch { return "À l'instant"; }
    };

    const getAlertIcon = (type) => {
        if (type === 'danger')  return <AlertTriangle size={18} color="var(--danger)" />;
        if (type === 'warning') return <AlertTriangle size={18} color="var(--warning)" />;
        return <Info size={18} color="var(--primary)" />;
    };

    const filteredNotifications = notifications.filter(n => {
        const q = searchQuery?.toLowerCase() || '';
        return (
            ((n.title || '').toLowerCase().includes(q) || (n.desc || '').toLowerCase().includes(q)) &&
            (filterType === 'all' || n.type === filterType)
        );
    });

    // ── Rule card renderer ─────────────────────────────────────────────────────
    const renderRuleCard = (rule) => {
        const { meta } = rule;
        const isExpanded = !!expandedRules[rule.id];
        const isSaving   = savingRule === rule.id;
        const borderColor = rule.active ? 'var(--primary)' : 'var(--border-medium)';

        return (
            <div key={rule.id} className="glass-card" style={{
                padding: '28px',
                borderLeft: `4px solid ${borderColor}`,
                borderRight: '1px solid var(--border-medium)',
                borderTop: '1px solid var(--border-medium)',
                borderBottom: '1px solid var(--border-medium)',
                background: 'var(--bg-card)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                transition: 'opacity 0.3s',
                opacity: rule.active ? 1 : 0.72,
            }}>
                {/* ── Card header ── */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                        <div style={{
                            width: '48px', height: '48px', borderRadius: '14px', flexShrink: 0,
                            background: 'var(--primary-soft)', color: 'var(--primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <meta.Icon size={24} />
                        </div>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{rule.name}</h3>
                                {!rule.active && (
                                    <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', background: '#ef4444', color: 'white', fontWeight: 900, letterSpacing: '0.5px' }}>DÉSACTIVÉE</span>
                                )}
                            </div>
                            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0 0 6px', fontWeight: 600, letterSpacing: '0.5px' }}>
                                Règle #{meta.ruleNum}
                            </p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4, maxWidth: '240px', margin: 0 }}>
                                {getDesc(rule.type, rule.threshold)}
                            </p>
                        </div>
                    </div>

                    {/* Toggle */}
                    <div onClick={() => handleToggle(rule)} style={{
                        width: '44px', height: '24px', borderRadius: '50px', flexShrink: 0,
                        background: rule.active ? 'var(--primary)' : 'var(--border-medium)',
                        position: 'relative', cursor: 'pointer', transition: '0.3s',
                    }}>
                        <div style={{
                            position: 'absolute', top: '3px', left: rule.active ? '23px' : '3px',
                            width: '18px', height: '18px', borderRadius: '50%', background: 'white', transition: '0.3s',
                        }} />
                    </div>
                </div>

                {/* ── Slider ── */}
                <div style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Seuil de Détection</label>
                        <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary)' }}>
                            {rule.threshold} {meta.unit}
                        </span>
                    </div>
                    <input
                        type="range"
                        min={meta.min} max={meta.max}
                        value={rule.threshold}
                        onChange={(e) => handleThreshold(rule.id, e.target.value)}
                        style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                    />
                </div>

                {/* ── Buttons ── */}
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        className="btn"
                        onClick={() => toggleAccordion(rule.id)}
                        style={{ flex: 1, padding: '12px', background: 'var(--bg-sidebar)', border: '1px solid var(--border-light)', fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        <Settings size={14} /> Options avancées {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={() => handleSave(rule)}
                        disabled={isSaving}
                        style={{ padding: '12px', minWidth: '50px' }}
                        title="Sauvegarder"
                    >
                        <Save size={18} />
                    </button>
                </div>

                {/* ── Options avancées accordion ── */}
                {isExpanded && (
                    <div style={{ marginTop: '16px', padding: '20px', background: 'var(--bg-sidebar)', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {/* Gravité */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Gravité par défaut</label>
                            <select
                                value={rule.gravite}
                                onChange={(e) => handleAdvanced(rule.id, 'gravite', e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-light)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                            >
                                <option value="faible">Faible</option>
                                <option value="moyenne">Moyenne</option>
                                <option value="elevee">Critique</option>
                            </select>
                        </div>
                        {/* Canal */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>{"Canal d'alerte"}</label>
                            <select
                                value={rule.canal}
                                onChange={(e) => handleAdvanced(rule.id, 'canal', e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-light)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                            >
                                <option value="dashboard">Dashboard</option>
                                <option value="email">Email</option>
                                <option value="les_deux">Les deux</option>
                            </select>
                        </div>
                        {/* Notif email */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Notifier par email</span>
                            <div
                                onClick={() => handleAdvanced(rule.id, 'notifEmail', !rule.notifEmail)}
                                style={{ width: '36px', height: '20px', borderRadius: '12px', background: rule.notifEmail ? 'var(--primary)' : 'var(--border-medium)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}
                            >
                                <div style={{ position: 'absolute', top: '2px', left: rule.notifEmail ? '18px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: 'white', transition: '0.3s' }} />
                            </div>
                        </div>
                        {/* Rule-specific input */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>{meta.advLabel}</label>
                            <input
                                type="number"
                                min={meta.min} max={meta.max}
                                value={rule.threshold}
                                onChange={(e) => handleThreshold(rule.id, e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-light)', color: 'var(--text-main)', fontSize: '0.85rem', boxSizing: 'border-box' }}
                            />
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* Toast */}
            {toast && (
                <div style={{
                    position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', padding: '14px 28px',
                    borderRadius: '16px', boxShadow: '0 15px 40px rgba(0,0,0,0.15)',
                    border: `1px solid ${toast.ok ? 'var(--primary)' : 'var(--danger)'}`,
                    zIndex: 2000, fontWeight: 800, display: 'flex', alignItems: 'center', gap: '12px',
                    backdropFilter: 'blur(10px)',
                }}>
                    {toast.msg}
                </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>{t('alerts')}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Configuration du moteur de sécurité et journalisation des événements.</p>
                </div>
                <div style={{ display: 'flex', background: 'var(--bg-sidebar)', padding: '4px', borderRadius: '12px', gap: '2px', border: '1px solid var(--border-light)' }}>
                    <button className="btn" onClick={() => setActiveTab('notifications')} style={{ background: activeTab === 'notifications' ? 'var(--primary)' : 'transparent', color: activeTab === 'notifications' ? 'white' : 'var(--text-muted)', padding: '8px 20px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}>Centre de Notifications</button>
                    <button className="btn" onClick={() => setActiveTab('rules')} style={{ background: activeTab === 'rules' ? 'var(--primary)' : 'transparent', color: activeTab === 'rules' ? 'white' : 'var(--text-muted)', padding: '8px 20px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}>Règles & Seuils</button>
                </div>
            </div>

            {activeTab === 'notifications' ? (
                /* ────── NOTIFICATIONS TAB ────── */
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px' }}>

                    {/* Journal */}
                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-medium)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Bell size={18} color="var(--primary)" />
                                <h3 style={{ fontWeight: 700, margin: 0 }}>Journal des Alertes</h3>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button className="btn" onClick={handleClearOld} style={{ padding: '8px 14px', background: 'rgba(197, 160, 89, 0.1)', color: 'var(--primary)', fontSize: '0.75rem', border: '1px solid var(--primary-soft)' }}>
                                    Nettoyer ({'>'}24h)
                                </button>
                                <button className="btn" onClick={handleClearAll} style={{ padding: '8px 14px', color: 'var(--danger)', fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.05)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Trash2 size={14} /> Vider
                                </button>
                                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ padding: '8px 14px', borderRadius: '8px', background: 'var(--bg-sidebar)', color: 'var(--text-main)', border: '1px solid var(--border-light)', fontSize: '0.75rem' }}>
                                    <option value="all">Tous</option>
                                    <option value="danger">Danger</option>
                                    <option value="warning">Warning</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {filteredNotifications.length === 0 && (
                                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    Aucune alerte dans le journal.
                                </div>
                            )}
                            {filteredNotifications.map(notif => (
                                <div key={notif.id} className="live-item-hover" style={{
                                    padding: '24px', borderBottom: '1px solid var(--border-light)',
                                    display: 'flex', gap: '20px',
                                    background: notif.statut === 'active' ? 'rgba(239, 68, 68, 0.05)' : 'transparent',
                                    transition: '0.3s',
                                }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--bg-sidebar)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {getAlertIcon(notif.type)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <h4 style={{ fontWeight: 800, margin: 0 }}>{notif.title}</h4>
                                                <span style={{
                                                    fontSize: '0.65rem', padding: '2px 8px', borderRadius: '4px',
                                                    fontWeight: 900, color: 'white',
                                                    background: notif.statut === 'active' ? '#ef4444' : '#22c55e',
                                                }}>
                                                    {notif.statut === 'active' ? 'ACTIVE' : 'RÉSOLU'}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                                <Clock size={12} /> {safeFormatTime(notif.time)}
                                            </span>
                                        </div>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{notif.desc}</p>
                                    </div>
                                    <ChevronRight size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right panel */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div className="glass-card" style={{ padding: '24px', textAlign: 'center', border: '1px solid var(--border-medium)' }}>
                            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                <Shield size={32} />
                            </div>
                            <h4 style={{ fontWeight: 800, color: 'var(--text-main)' }}>Moteur de Sécurité</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Surveillance en temps-réel de la flotte.</p>
                            <div style={{ padding: '12px', background: 'var(--bg-sidebar)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                                <p style={{ fontSize: '0.7rem', fontWeight: 800, color: activeCount > 0 ? 'var(--danger)' : 'var(--primary)', textTransform: 'uppercase', marginBottom: '4px' }}>Statut Global</p>
                                <p style={{ fontWeight: 700, fontSize: '1.2rem', color: activeCount > 0 ? 'var(--danger)' : 'var(--success)', margin: 0 }}>
                                    {activeCount > 0 ? `${activeCount} Alerte(s) Active(s)` : 'Opérationnel'}
                                </p>
                            </div>
                        </div>

                        <div className="glass-card" style={{ padding: '24px', border: '1px solid var(--border-medium)' }}>
                            <h4 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: '16px' }}>{"Canaux d'Alerte"}</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {channels.map(ch => (
                                    <div key={ch.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{ch.name}</span>
                                        <div
                                            onClick={() => setChannels(prev => prev.map(c => c.id === ch.id ? { ...c, active: !c.active } : c))}
                                            style={{ width: '36px', height: '20px', borderRadius: '12px', background: ch.active ? 'var(--primary)' : 'var(--border-medium)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}
                                        >
                                            <div style={{ position: 'absolute', top: '2px', left: ch.active ? '18px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: 'white', transition: '0.3s' }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* ────── RULES TAB ────── */
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '28px' }}>
                    {rules.map(rule => renderRuleCard(rule))}
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;
