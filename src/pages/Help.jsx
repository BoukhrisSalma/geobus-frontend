import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useOutletContext, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
    HelpCircle,
    MessageSquare,
    Book,
    Video,
    ChevronDown,
    Search,
    Mail,
    Phone,
    ExternalLink,
    Zap,
    Shield,
    X,
    RefreshCw
} from 'lucide-react';

const Help = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { searchQuery } = useOutletContext();
    const [activeFaq, setActiveFaq] = useState(null);
    const [localSearch, setLocalSearch] = useState('');
    const [selectedResource, setSelectedResource] = useState(null);
    const [activeVideo, setActiveVideo] = useState(null);

    const [systemStatus, setSystemStatus] = useState({
        api: { label: '...', color: 'var(--text-muted)' },
        db: { label: '...', color: 'var(--text-muted)' },
        iot: { label: '...', color: 'var(--text-muted)' },
        ai: { label: '...', color: 'var(--text-muted)' }
    });
    const [lastSystemUpdate, setLastSystemUpdate] = useState(new Date());

    const checkStatus = useCallback(async () => {
        const baseUrl = 'http://localhost:6062/api/v1'; // Assuming port 6062 based on .env
        
        // 1. Serveur API
        try {
            const start = Date.now();
            const res = await axios.get(`${baseUrl}/health`);
            const latency = Date.now() - start;
            if (latency < 500) {
                setSystemStatus(prev => ({ ...prev, api: { label: 'Opérationnel', color: 'var(--success)' } }));
            } else {
                setSystemStatus(prev => ({ ...prev, api: { label: 'Lent', color: 'var(--warning)' } }));
            }
        } catch (err) {
            setSystemStatus(prev => ({ ...prev, api: { label: 'Hors ligne', color: 'var(--danger)' } }));
        }

        // 2. Base de Données
        try {
            const res = await axios.get(`${baseUrl}/health/db`);
            if (res.data.status === 'ok') {
                setSystemStatus(prev => ({ ...prev, db: { label: 'Opérationnel', color: 'var(--success)' } }));
            } else {
                setSystemStatus(prev => ({ ...prev, db: { label: 'Erreur', color: 'var(--danger)' } }));
            }
        } catch (err) {
            setSystemStatus(prev => ({ ...prev, db: { label: 'Erreur', color: 'var(--danger)' } }));
        }

        // 3. Flux IoT
        try {
            const res = await axios.get(`${baseUrl}/health/iot`);
            if (res.data.lastUpdate) {
                const last = new Date(res.data.lastUpdate);
                const diff = (new Date() - last) / (1000 * 60);
                if (diff < 5) {
                    setSystemStatus(prev => ({ ...prev, iot: { label: 'Actif', color: 'var(--success)' } }));
                } else {
                    setSystemStatus(prev => ({ ...prev, iot: { label: 'Inactif', color: 'var(--warning)' } }));
                }
            } else {
                setSystemStatus(prev => ({ ...prev, iot: { label: 'Inactif', color: 'var(--warning)' } }));
            }
        } catch (err) {
            setSystemStatus(prev => ({ ...prev, iot: { label: 'Inactif', color: 'var(--warning)' } }));
        }

        // 4. Moteur AI
        try {
            // Using a simple fetch with timeout to check if the feed is alive
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000);
            await fetch('http://127.0.0.1:5050/video_feed', { signal: controller.signal, mode: 'no-cors' });
            clearTimeout(timeoutId);
            setSystemStatus(prev => ({ ...prev, ai: { label: 'Actif', color: 'var(--success)' } }));
        } catch (err) {
            setSystemStatus(prev => ({ ...prev, ai: { label: 'Hors ligne', color: 'var(--danger)' } }));
        }

        setLastSystemUpdate(new Date());
    }, []);

    useEffect(() => {
        checkStatus();
        const interval = setInterval(checkStatus, 30000);
        return () => clearInterval(interval);
    }, [checkStatus]);

    const videoModules = [
        { id: 1, title: "1. Accueil & Connexion", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
        { id: 2, title: "2. Tracking en Temps Réel", url: "https://www.youtube.com/embed/qreHqM6O4zU" },
        { id: 3, title: "3. Gestion de Flotte IoT", url: "https://www.youtube.com/embed/M7lc1UVf-VE" },
        { id: 4, title: "4. IA Détection Somnolence", url: "https://www.youtube.com/embed/z9PrHqXU91o" },
        { id: 5, title: "5. Rapports BI Expert", url: "https://www.youtube.com/embed/jNQXAC9IVRw" }
    ];

    const effectiveSearch = localSearch || searchQuery;

    const faqs = [
        {
            q: t('faq_bus'),
            a: "Pour ajouter un véhicule, accédez à 'Bus & Conducteurs', cliquez sur '+ Nouveau Véhicule' et renseignez le matricule ainsi que le modèle. L'assignation d'un boîtier GPS est recommandée."
        },
        {
            q: t('faq_gps'),
            a: "Vérifiez l'état du traceur dans 'Gérer Boîtiers GPS'. S'il est marqué hors-ligne, assurez-vous que le bus est en zone de couverture GPRS/3G ou procédez à un redémarrage à distance via la commande SMS."
        },
        {
            q: t('faq_drowsiness'),
            a: "L'IA analyse le flux vidéo en temps réel via OpenCV. En cas de fermeture des yeux prolongée (>3s), une alerte 'Somnolence' est générée et le haut-parleur du bus retentit instantanément."
        },
        {
            q: "Comment fonctionne la détection de somnolence IA ?",
            a: "Le système utilise MediaPipe pour analyser le flux vidéo du conducteur en temps réel. Il mesure l'ouverture des yeux (EAR) et la position de la tête. Si la vigilance descend sous 80%, une alerte est déclenchée automatiquement et un email est envoyé à l'administrateur après 2 minutes."
        },
        {
            q: "Comment ajouter un nouveau conducteur ?",
            a: "Depuis la section Bus & Conducteurs → Conducteurs, cliquez sur + Ajouter un Conducteur. Remplissez les champs obligatoires : Nom, Prénom, Email, Téléphone, Numéro de permis et Statut. L'id_conducteur est généré automatiquement."
        },
        {
            q: "Comment configurer une règle de sécurité ?",
            a: "Depuis Règles & Alertes → Règles & Seuils, chaque règle dispose d'un curseur pour ajuster le seuil de détection. Cliquez sur 💾 pour sauvegarder. Les modifications sont appliquées en temps réel au moteur de surveillance."
        },
        {
            q: "Que faire si le GPS d'un bus ne répond plus ?",
            a: "Vérifiez d'abord le statut du boîtier dans Bus & Conducteurs. Si le boîtier est 'Inactif', tentez une réinitialisation à distance. Si le problème persiste, contactez le support technique au +216 31 000 000."
        }
    ];

    const filteredFaqs = faqs.filter(f =>
        f.q.toLowerCase().includes(effectiveSearch.toLowerCase()) ||
        f.a.toLowerCase().includes(effectiveSearch.toLowerCase())
    );

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

            {/* Hero Header */}
            <div className="glass-card" style={{
                padding: '48px',
                background: 'linear-gradient(135deg, rgba(197, 160, 89, 0.05), rgba(20, 184, 166, 0.05))',
                textAlign: 'center',
                border: '1px solid var(--border-medium)',
                borderRadius: '24px'
            }}>
                <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '16px', fontFamily: 'var(--font-title)', color: 'var(--text-main)' }}>
                    {t('help_title').split('Support')[0]} <span style={{ color: 'var(--primary)' }}>GeoBus Support</span> {t('help_title').split('Support')[1]}
                </h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 32px', fontSize: '1.1rem' }}>
                    {t('help_subtitle')}
                </p>
                <div style={{ position: 'relative', maxWidth: '500px', margin: '0 auto' }}>
                    <Search size={20} style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    <input
                        type="text"
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                        placeholder={t('search_solution')}
                        className="input"
                        style={{
                            paddingLeft: '56px', height: '54px', borderRadius: '16px', fontSize: '1rem',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.05)', background: 'var(--bg-card)',
                            border: '1px solid var(--border-medium)', color: 'var(--text-main)'
                        }}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '32px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Knowledge Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                        {[
                            { title: t('doc_technique_title'), icon: Book, desc: t('doc_technique_desc'), color: 'var(--primary)', detail: "L'architecture GeoBus repose sur des protocoles MQTT pour les boîtiers GPS. La trame inclut : IMEI, Latitude, Longitude, Vitesse, et Statut IoT (Somnolence)." },
                            { title: t('api_reference_title'), icon: Zap, desc: t('api_reference_desc'), color: 'var(--secondary)', detail: "Utilisez nos Webhooks pour intégrer les alertes GeoBus dans vos systèmes CRM. Documentation disponible pour : Python, Node.js et Flutter." },
                        ].map(card => (
                            <button
                                key={card.title}
                                onClick={() => setSelectedResource(card)}
                                className="glass-card live-item-hover"
                                style={{ padding: '24px', textAlign: 'left', cursor: 'pointer', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}
                            >
                                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `${card.color}15`, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                                    <card.icon size={24} />
                                </div>
                                <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '4px', color: 'var(--text-main)' }}>{card.title}</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{card.desc}</p>
                            </button>
                        ))}
                    </div>

                    {/* FAQ */}
                    <div className="glass-card" style={{ padding: '32px', border: '1px solid var(--border-medium)' }}>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-main)' }}>
                            <HelpCircle size={24} color="var(--primary)" /> {t('faq_title')}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {filteredFaqs.map((faq, idx) => (
                                <div key={idx} className="glass-card" style={{ padding: '0', overflow: 'hidden', border: activeFaq === idx ? '1px solid var(--primary)' : '1px solid var(--border-light)', background: activeFaq === idx ? 'rgba(197, 160, 89, 0.05)' : 'transparent' }}>
                                    <button onClick={() => setActiveFaq(activeFaq === idx ? null : idx)} style={{ width: '100%', padding: '20px 24px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left' }}>
                                        <span style={{ fontWeight: 700, color: activeFaq === idx ? 'var(--primary)' : 'var(--text-main)', fontSize: '0.95rem' }}>{faq.q}</span>
                                        <ChevronDown size={20} style={{ transform: activeFaq === idx ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} color={activeFaq === idx ? 'var(--primary)' : 'var(--text-muted)'} />
                                    </button>
                                    {activeFaq === idx && (
                                        <div style={{ padding: '0 24px 20px', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{faq.a}</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="glass-card" style={{ padding: '28px', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '24px' }}>
                        <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>{t('direct_contact')}</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Phone size={18} /></div>
                                <div><p style={{ fontSize: '0.7rem', opacity: 0.7, margin: 0 }}>{t('phone_contact')}</p><p style={{ fontWeight: 800, margin: 0 }}>+216 31 000 000</p></div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mail size={18} /></div>
                                <div><p style={{ fontSize: '0.7rem', opacity: 0.7, margin: 0 }}>{t('email_contact')}</p><p style={{ fontWeight: 800, margin: 0 }}>support@geobus.com.tn</p></div>
                            </div>
                        </div>
                        <p style={{ fontSize: '0.75rem', marginTop: '16px', opacity: 0.9, textAlign: 'center' }}>Support disponible Lun–Ven, 8h–18h</p>
                        <button onClick={() => navigate('/chatbot')} className="btn" style={{ width: '100%', marginTop: '24px', backgroundColor: 'white', color: 'var(--primary)', fontWeight: 800, borderRadius: '12px' }}>
                            Lancer le GéoAssistant
                        </button>
                    </div>

                    <div className="glass-card" style={{ padding: '24px', border: '1px solid var(--border-medium)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h4 style={{ fontSize: '0.9rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                                <Shield size={18} color="var(--success)" /> {t('system_status')}
                            </h4>
                            <button 
                                onClick={checkStatus}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', display: 'flex', alignItems: 'center' }}
                                title="Actualiser"
                            >
                                <RefreshCw size={14} className="spin-hover" />
                            </button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[
                                { name: 'Serveur API', key: 'api' },
                                { name: 'Base de Données', key: 'db' },
                                { name: 'Flux IoT', key: 'iot' },
                                { name: 'Moteur AI', key: 'ai' }
                            ].map(item => (
                                <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: systemStatus[item.key].color }}></span>
                                        {item.name}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: systemStatus[item.key].color }}>
                                        {systemStatus[item.key].label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Resource Modal */}
            {selectedResource && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
                    <div className="glass-card fade-in-up" style={{ width: '600px', backgroundColor: 'var(--bg-card)', padding: '32px', borderRadius: '32px', border: '1px solid var(--border-medium)', position: 'relative', overflow: 'hidden' }}>
                        <button onClick={() => { setSelectedResource(null); setActiveVideo(null); }} style={{ position: 'absolute', right: '24px', top: '24px', background: 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer', color: 'var(--text-main)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}><X size={20} /></button>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `${selectedResource.color}15`, color: selectedResource.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><selectedResource.icon size={24} /></div>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{selectedResource.title}</h3>
                        </div>

                        {selectedResource.title === t('video_tutorials_title') ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {activeVideo ? (
                                    <div style={{ borderRadius: '16px', overflow: 'hidden', border: '2px solid var(--primary)', background: '#000' }}>
                                        <iframe width="100%" height="315" src={activeVideo.url} title={activeVideo.title} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                                        <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)' }}>
                                            <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{activeVideo.title}</span>
                                            <button onClick={() => setActiveVideo(null)} className="btn btn-secondary" style={{ height: '36px', fontSize: '0.8rem' }}>Retour à la liste</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                                        <p style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>Choisissez un module pour lancer la démonstration :</p>
                                        {videoModules.map(v => (
                                            <button 
                                                key={v.id} 
                                                onClick={() => setActiveVideo(v)} 
                                                className="glass-card live-item-hover" 
                                                style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', textAlign: 'left', border: '1px solid var(--border-light)', cursor: 'pointer', borderRadius: '16px', background: 'rgba(197, 160, 89, 0.05)' }}
                                            >
                                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Video size={16} /></div>
                                                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{v.title}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: '32px', fontSize: '1rem' }}>{selectedResource.detail}</p>
                                <button onClick={() => setSelectedResource(null)} className="btn btn-primary" style={{ width: '100%', height: '54px', borderRadius: '16px' }}>
                                    {t('cancel')}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
            <div style={{ textAlign: 'center', padding: '16px', marginTop: 'auto' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', opacity: 0.6 }}>
                    Dernière mise à jour du système : {format(new Date(), "eeee d MMMM yyyy 'à' HH:mm", { locale: fr })}
                </p>
            </div>
        </div>
    );
};

export default Help;
