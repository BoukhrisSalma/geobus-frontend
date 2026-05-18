import './Dashboard.css';

// Import des modules réels
import TrackingMap from '../components/TrackingMap';
import FleetManagement from './FleetManagement';
import Planning from './Planning';
import Reports from './Reports';
import Maintenance from './Maintenance';
import LineManagement from './LineManagement';
import AdminManagement from './AdminManagement';
import IoTManagement from './IoTManagement';
import Chatbot from './Chatbot';
import ActivityLog from './ActivityLog';
import NotificationsPage from './Notifications';
import { io } from 'socket.io-client';
import { AlertTriangle, XCircle, BellRing, Volume2, ShieldAlert } from 'lucide-react';

/* ── Logo GeoBus SVG ────────────────────────────────────────────────────── */
function GeoBusLogo({ size = 44 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="gb-grad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#F7D08A" />
                </linearGradient>
                <linearGradient id="gb-grad2" x1="0" y1="0" x2="60" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#A68446" />
                </linearGradient>
                <filter id="gb-glow">
                    <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
                    <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* PIN GPS */}
            <path
                d="M38 8 C24 8 14 18 14 32 C14 50 38 72 38 72 C38 72 62 50 62 32 C62 18 52 8 38 8 Z"
                fill="url(#gb-grad2)"
                filter="url(#gb-glow)"
            />
            {/* Bus Silhouette Elite */}
            <rect x="52" y="44" width="62" height="36" rx="6" fill="url(#gb-grad)" />
            <circle cx="68" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="68" cy="82" r="4" fill="#C5A059" />
            <circle cx="100" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="100" cy="82" r="4" fill="#C5A059" />
        </svg>
    );
}

/* ── Icônes SVG inline ──────────────────────────────────────────────────── */
function Icon({ name }) {
    const icons = {
        overview: <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />,
        bus: <path d="M4 16c0 .88.39 1.67 1 2.22V20a1 1 0 001 1h1a1 1 0 001-1v-1h8v1a1 1 0 001 1h1a1 1 0 001-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm9 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM6 6h12v4H6V6z" />,
        map: <path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z" />,
        drivers: <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />,
        planning: <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zm-7-8H7v2h5v-2zm5 4H7v2h10v-2zm-5-8H7v2h5V7z" />,
        report: <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />,
        alert: <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />,
        history: <path d="M13 3a9 9 0 00-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0013 21a9 9 0 000-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z" />,
        chatbot: <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />,
        bell: <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />,
        user: <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />,
        logout: <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />,
        chevron: <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />,
    };
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            {icons[name] || null}
        </svg>
    );
}

/* ── Config de la navigation par RÔLE ────────────────────────────────────── */
function getNavGroups(role) {
    if (role === 'super_admin') {
        return [
            {
                label: 'Système Global',
                items: [
                    { id: 'overview', label: 'Vue Globale', icon: 'overview' },
                    { id: 'admins', label: 'Agences Bus', icon: 'drivers' },
                    { id: 'iot', label: 'Stock IoT GPS', icon: 'map' },
                    { id: 'logs', label: 'Activity Logs', icon: 'history' },
                ],
            }
        ];
    }

    if (role === 'admin') {
        return [
            {
                label: 'Suivi & Live',
                items: [
                    { id: 'overview', label: 'Dashboard', icon: 'overview' },
                    { id: 'map', label: 'Carte Temps Réel', icon: 'map' },
                ],
            },
            {
                label: 'Gestion Opérationnelle',
                items: [
                    { id: 'bus', label: 'Bus & Conducteurs', icon: 'bus' },
                    { id: 'drivers', label: 'Conducteurs', icon: 'drivers' },
                    { id: 'planning', label: 'Planification', icon: 'planning' },
                ],
            },
            {
                label: 'Maintenance & Lignes',
                items: [
                    { id: 'maintenance', label: 'Entretien Bus', icon: 'alert' },
                    { id: 'lines', label: 'Lignes & Arrêts', icon: 'map' },
                ],
            },
            {
                label: 'Analyse & Audit',
                items: [
                    { id: 'report', label: 'Rapports & IA', icon: 'report' },
                    { id: 'history', label: 'Journal Activité', icon: 'history' },
                    { id: 'alerts', label: 'Config. Alertes', icon: 'bell' },
                ],
            },
            {
                label: 'Intelligence',
                items: [
                    { id: 'chatbot', label: 'Assistant IA', icon: 'chatbot' },
                ],
            },
        ];
    }

    // Plus de rôle passager - GeoBus est désormais une plateforme 100% Admin/SuperAdmin
    return [];
}

/* ── Fausses notifications ──────────────────────────────────────────────── */
const MOCK_NOTIFICATIONS = [
    { id: 1, type: 'alert', text: 'Bus #42 — retard de 8 min sur ligne 12', time: 'il y a 2 min', unread: true },
    { id: 2, type: 'info', text: 'Conducteur Dupont connecté', time: 'il y a 5 min', unread: true },
    { id: 3, type: 'alert', text: 'Vitesse excessive — Bus #17 (92 km/h)', time: 'il y a 12 min', unread: true },
    { id: 4, type: 'success', text: 'Rapport mensuel généré avec succès', time: 'il y a 1h', unread: false },
    { id: 5, type: 'info', text: 'Mise à jour du planning — Ligne 7', time: 'il y a 2h', unread: false },
];

/* ── Contenu des sections ────────────────────────────────────────────────── */
function SectionContent({ active, role, onNav, vigilance }) {
    switch (active) {
        case 'overview': return <OverviewSection role={role} onNav={onNav} vigilance={vigilance} />;
        case 'map': return <TrackingMap />;
        case 'bus': return <FleetManagement />;
        case 'drivers': return <FleetManagement defaultTab="drivers" />;
        case 'planning': return <Planning />;
        case 'report': return <Reports vigilance={vigilance} />;
        case 'maintenance': return <Maintenance />;
        case 'lines': return <LineManagement />;
        case 'admins': return <AdminManagement />;
        case 'iot': return <IoTManagement />;
        case 'chatbot': return <Chatbot />;
        case 'logs': return <ActivityLog />;
        case 'history': return <ActivityLog vigilance={vigilance} />;
        case 'alerts': return <NotificationsPage />;
        case 'tracking': return <TrackingMap />;
        default: return <OverviewSection role={role} onNav={onNav} vigilance={vigilance} />;
    }
}

function PlaceholderSection({ icon, title, desc }) {
    return (
        <div className="section-placeholder">
            <div className="section-placeholder__icon">{icon}</div>
            <h2>{title}</h2>
            <p>{desc}</p>
            <div className="section-placeholder__badge">
                <span>🔗</span> Connectez l'API backend pour activer cette section
            </div>
        </div>
    );
}

function OverviewSection(props) {
    const role = props.role;
    const onNav = props.onNav;
    const isAdmin = role === 'admin';
    const isSuper = role === 'super_admin';

    const stats = [
        { id: 'tracking', icon: '🚌', label: isAdmin ? 'Bus en mouvement' : 'Agences actives', value: isAdmin ? '12' : '15', sub: isAdmin ? 'sur 15 bus' : 'dans 4 régions', color: '#B45309' },
        { id: 'iot', icon: '📍', label: isAdmin ? 'Positions GPS' : 'Traceurs IoT', value: '458', sub: 'mises à jour / min', color: '#A68446' },
        { id: 'alerts', icon: '🔔', label: 'Vigilance Chauffeurs', value: (props.vigilance !== undefined && props.vigilance !== null) ? `${props.vigilance}%` : '98.6%', sub: props.vigilance < 80 ? 'Baisse de Vigilance' : 'Optimal', color: props.vigilance < 80 ? '#EF4444' : '#22C55E' },
        { id: 'bus', icon: '👥', label: isAdmin ? 'Conducteurs' : 'Utilisateurs', value: isAdmin ? '14' : '8,4k', sub: isAdmin ? 'en service' : 'passagers', color: '#1A1A1A' },
    ];

    return (
        <div style={{ animation: 'fadeUp 0.6s ease forwards' }}>
            <div className="dashboard__stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {stats.map(({ id, icon, label, value, sub, color }) => (
                    <div
                        className="dashboard__stat-card glass-card clickable-stat"
                        key={label}
                        onClick={() => onNav && onNav(id)}
                        style={{
                            padding: '24px 20px',
                            cursor: 'pointer',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            borderBottom: `3px solid ${color}`
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div className="dashboard__stat-icon" style={{ backgroundColor: `${color}15`, color, width: '44px', height: '44px', fontSize: '1.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px' }}>{icon}</div>
                            <div style={{ fontSize: '0.65rem', padding: '3px 10px', borderRadius: '100px', backgroundColor: `${color}15`, color, fontWeight: 900, textTransform: 'uppercase' }}>Live</div>
                        </div>
                        <div className="dashboard__stat-value" style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '4px' }}>{value}</div>
                        <div className="dashboard__stat-label" style={{ fontSize: '0.85rem', fontWeight: 700, opacity: 0.9 }}>{label}</div>
                        <div className="dashboard__stat-note" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sub}</div>
                    </div>
                ))}
            </div>

            <div className="dashboard__security-panel glass-card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h2 style={{ fontFamily: 'var(--font-title)', margin: 0, fontSize: '1rem' }}><span>🔐</span> Protection GeoBus Elite</h2>
                    <span style={{ fontSize: '0.65rem', color: 'var(--success)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Système Sécurisé</span>
                </div>
                <div className="dashboard__security-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px' }}>
                    {[
                        ['Architecture Zero-Trust', 'Authentification JWT sécurisée.'],
                        ['Suivi IoT Isolé', 'Données GPS cryptées de bout en bout.'],
                        ['Audit Trail Continu', 'Chaque modification est journalisée.'],
                        ['IA Prédictive', 'Modèle de machine learning intégré.'],
/* ── Web Audio API Dynamic Siren Synthesizer ────────────────────────────── */
const createWebAudioAlarm = () => {
    let audioCtx = null;
    let osc1 = null;
    let osc2 = null;
    let gainNode = null;
    let intervalId = null;

    return {
        play: () => {
            return new Promise((resolve, reject) => {
                try {
                    if (!audioCtx) {
                        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                        audioCtx = new AudioContextClass();
                    }

                    if (audioCtx.state === 'suspended') {
                        audioCtx.resume();
                    }

                    if (intervalId) {
                        resolve();
                        return;
                    }

                    gainNode = audioCtx.createGain();
                    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime); // Professional volume level
                    gainNode.connect(audioCtx.destination);

                    let toggle = false;
                    intervalId = setInterval(() => {
                        if (!audioCtx) return;
                        
                        if (osc1) { try { osc1.stop(); } catch(e){} }
                        if (osc2) { try { osc2.stop(); } catch(e){} }

                        osc1 = audioCtx.createOscillator();
                        osc2 = audioCtx.createOscillator();

                        osc1.type = 'sine';
                        osc2.type = 'triangle';

                        // Alternate alarm pitches dynamically
                        const freq = toggle ? 880 : 660; 
                        osc1.frequency.setValueAtTime(freq, audioCtx.currentTime);
                        osc2.frequency.setValueAtTime(freq * 1.2, audioCtx.currentTime);

                        osc1.connect(gainNode);
                        osc2.connect(gainNode);

                        osc1.start();
                        osc2.start();

                        toggle = !toggle;
                    }, 400);

                    resolve();
                } catch(err) {
                    reject(err);
                }
            });
        },
        pause: () => {
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
            if (osc1) { try { osc1.stop(); } catch(e){} osc1 = null; }
            if (osc2) { try { osc2.stop(); } catch(e){} osc2 = null; }
        }
    };
};

/* ════════════════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL
   ════════════════════════════════════════════════════════════════════════════ */
export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [activeSection, setActiveSection] = useState('overview');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('geobus-theme');
        return saved ? saved === 'dark' : true; // Dark par défaut
    });
    const [criticalAlert, setCriticalAlert] = useState(null);
    const [vigilanceScore, setVigilanceScore] = useState(98.6);
    const audioRef = React.useRef(null);

    // Initialize the Web Audio Synthesizer lifecycle
    React.useEffect(() => {
        audioRef.current = createWebAudioAlarm();
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
            }
        };
    }, []);

    // Initialisation Socket Global pour les alertes critiques et scores IA
    useEffect(() => {
        console.log('🔗 GÉOSYNC : Tentative de connexion au GeoBus Engine...');
        
        // En production: utilise VITE_SOCKET_URL, en dev: proxy Vite
        const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
        const socket = io(socketUrl, {
            withCredentials: true,
            transports: ['websocket', 'polling'] // Force le transport stable
        });

        socket.on('connect', () => {
            console.log('%c✅ GÉOSYNC : Flux IA branché avec succès !', 'color: #22c55e; font-weight: bold; font-size: 1.2rem');
        });

        socket.on('connect_error', (err) => {
            console.error('❌ GÉOSYNC : Coupure de liaison avec le GeoBus Engine. Vérifiez le backend.', err.message);
        });
        
        socket.on('new-alert', (newNotif) => {
            if (newNotif.critical) {
                console.log("🛑 ALERTÉ CRITIQUE REÇUE :", newNotif);
                setCriticalAlert(newNotif);
                
                const isSirenEnabled = localStorage.getItem('cfg_siren_sound') !== 'false';
                if (isSirenEnabled && audioRef.current) {
                    audioRef.current.play().catch(e => console.log("Audio play blocked by browser"));
                }
                
                // Auto-dismiss after 10 seconds
                setTimeout(() => {
                    setCriticalAlert(null);
                    if (audioRef.current) audioRef.current.pause();
                }, 10000);
            }
            if (newNotif.vigilance) setVigilanceScore(newNotif.vigilance);
        });

        // Nouvel écouteur dédié pour la rapidité IA
        socket.on('emergency-danger', (data) => {
            console.log("%c🔥 IA SIGNAL : DANGER DÉTECTÉ !", 'color: #ef4444; font-weight: bold;', data);
            setVigilanceScore(data.vigilance);
            
            // 1. ALERT TRIGGER CONDITION (< 80%) & 6. UPDATE POPUP TOAST
            if (data.vigilance < 80) {
                setCriticalAlert({ 
                    id: Date.now(),
                    desc: data.description || `⚠️ Vigilance détectée à ${data.vigilance}% — seuil critique < 80%`,
                    critical: true 
                });
                
                // 3. SOUND NOTIFICATION (Uniquement si < 50%)
                const isSirenEnabled = localStorage.getItem('cfg_siren_sound') !== 'false';
                if (data.vigilance < 50 && isSirenEnabled && audioRef.current) {
                    audioRef.current.play().catch(e => console.log("Audio play blocked by browser"));
                }
            } else {
                // Masquer le toast si la vigilance est revenue à la normale (> 80%)
                setCriticalAlert(null);
                if (audioRef.current) audioRef.current.pause();
            }
        });

        return () => socket.disconnect();
    }, []);

    useEffect(() => {
        const theme = isDark ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('geobus-theme', theme);
    }, [isDark]);

    // Initialisation au montage
    useEffect(() => {
        const saved = localStorage.getItem('geobus-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', saved);
    }, []);

    const unreadCount = notifications.filter(n => n.unread).length;
    const NAV_GROUPS = getNavGroups(user?.role);

    const activeLabel = NAV_GROUPS
        .flatMap(g => g.items)
        .find(i => i.id === activeSection)?.label || 'Vue d\'ensemble';

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    function markAllRead() {
        setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    }

    function handleNavClick(id) {
        setActiveSection(id);
        setNotifOpen(false);
        setProfileOpen(false);
    }

    return (
        <div className={`dashboard ${sidebarCollapsed ? 'dashboard--collapsed' : ''}`}>
            
            {/* 🚨 BANNIÈRE D'URGENCE CRITIQUE - TOP FLOATING TOAST */}
            {criticalAlert && (
                <div className="emergency-toast" style={{
                    position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
                    width: '90%', maxWidth: '600px',
                    backgroundColor: 'rgba(26, 26, 26, 0.98)',
                    color: 'var(--text-main)',
                    borderRadius: '24px',
                    padding: '24px',
                    zIndex: 200000,
                    boxShadow: '0 25px 50px -12px rgba(239, 68, 68, 0.4), 0 0 0 2px #ef4444',
                    border: '2px solid #ef4444',
                    backdropFilter: 'blur(12px)',
                    display: 'flex', flexDirection: 'column', gap: '16px',
                    animation: 'slideDownEmergency 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                        <div style={{ 
                            background: 'rgba(239, 68, 68, 0.15)', 
                            padding: '12px', 
                            borderRadius: '16px', 
                            color: '#ef4444',
                            animation: 'pulse-scale 1s infinite alternate'
                        }}>
                            <ShieldAlert size={28} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <span style={{ 
                                    fontSize: '0.75rem', 
                                    fontWeight: 900, 
                                    color: '#ef4444', 
                                    textTransform: 'uppercase', 
                                    letterSpacing: '1.5px',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    padding: '4px 8px',
                                    borderRadius: '8px'
                                }}>
                                    {criticalAlert.type === 'vitesse' ? '🚨 EXCES DE VITESSE' : '⚠️ INFRACTION VIGILANCE'}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    À l'instant
                                </span>
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0' }}>
                                Alerte Sécurité Critique
                            </h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
                                {criticalAlert.desc || criticalAlert.text}
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '0.75rem', color: 'var(--primary)' }}>
                                <Mail size={12} />
                                <span>Rapport d'incident envoyé à EVCONSULT (ops@evconsult.tn)</span>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                        <button 
                            className="btn btn-secondary"
                            onClick={() => { setCriticalAlert(null); if (audioRef.current) audioRef.current.pause(); }}
                            style={{ padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700, borderRadius: '10px' }}
                        >
                            Ignorer
                        </button>
                        <button 
                            className="btn btn-primary"
                            onClick={() => { setCriticalAlert(null); if (audioRef.current) audioRef.current.pause(); }}
                            style={{ 
                                padding: '8px 20px', 
                                fontSize: '0.8rem', 
                                fontWeight: 800, 
                                borderRadius: '10px',
                                backgroundColor: '#ef4444',
                                borderColor: '#ef4444',
                                color: 'white'
                            }}
                        >
                            Intervenir
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideDownEmergency {
                    from { transform: translate(-50%, -50px); opacity: 0; }
                    to { transform: translate(-50%, 0); opacity: 1; }
                }
                @keyframes pulse-scale {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.2); }
                    100% { transform: scale(1); }
                }
                .dashboard--collapsed .dashboard__sidebar { width: 80px; }
            `}</style>

            {/* ════════════════════════════════════════════════════════════
                SIDEBAR
            ════════════════════════════════════════════════════════════ */}
            <aside className="dashboard__sidebar">
                {/* Logo GeoBus */}
                <div className="dashboard__logo">
                    <GeoBusLogo size={sidebarCollapsed ? 32 : 42} />
                    {!sidebarCollapsed && (
                        <span className="dashboard__logo-text">GeoBus</span>
                    )}
                    <button
                        className="dashboard__collapse-btn"
                        onClick={() => setSidebarCollapsed(v => !v)}
                        title={sidebarCollapsed ? 'Déplier le menu' : 'Replier le menu'}
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"
                            style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'none', transition: 'transform .3s' }}>
                            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
                        </svg>
                    </button>
                </div>

                {/* Navigation groupée */}
                <nav className="dashboard__nav">
                    {NAV_GROUPS.map(group => (
                        <div className="dashboard__nav-group" key={group.label}>
                            {!sidebarCollapsed && (
                                <div className="dashboard__nav-group-label">{group.label}</div>
                            )}
                            {group.items.map(item => (
                                <button
                                    key={item.id}
                                    className={`dashboard__nav-link ${activeSection === item.id ? 'active' : ''}`}
                                    onClick={() => handleNavClick(item.id)}
                                    title={sidebarCollapsed ? item.label : undefined}
                                >
                                    <span className="dashboard__nav-icon"><Icon name={item.icon} /></span>
                                    {!sidebarCollapsed && <span className="dashboard__nav-label">{item.label}</span>}
                                    {activeSection === item.id && !sidebarCollapsed && (
                                        <span className="dashboard__nav-active-dot" />
                                    )}
                                </button>
                            ))}
                        </div>
                    ))}
                </nav>

                {/* Footer utilisateur */}
                <div className="dashboard__sidebar-footer">
                    <div className="dashboard__avatar">
                        {user?.prenom?.[0]?.toUpperCase() || 'U'}
                    </div>
                    {!sidebarCollapsed && (
                        <div className="dashboard__user-info">
                            <div className="dashboard__user-name">{user?.prenom} {user?.nom}</div>
                            <div className="dashboard__user-role">{user?.role || 'passager'}</div>
                        </div>
                    )}
                    <button
                        className="dashboard__logout"
                        onClick={handleLogout}
                        title="Se déconnecter"
                    >
                        <Icon name="logout" />
                    </button>
                </div>
            </aside>

            {/* ════════════════════════════════════════════════════════════
                MAIN
            ════════════════════════════════════════════════════════════ */}
            <div className="dashboard__body">

                {/* ── Topbar ─────────────────────────────────────────── */}
                <header className="dashboard__topbar">
                    {/* Breadcrumb */}
                    <div className="dashboard__breadcrumb">
                        <Link to="/" className="dashboard__breadcrumb-home">GeoBus</Link>
                        <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" opacity=".4">
                            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                        </svg>
                        <span>{activeLabel}</span>
                    </div>

                    {/* Actions topbar */}
                    <div className="dashboard__topbar-actions">

                        {/* ── Toggle Dark / Light ─────────────────────── */}
                        <button
                            id="theme-toggle-btn"
                            className={`topbar-theme-btn ${!isDark ? 'light-mode' : ''}`}
                            onClick={() => setIsDark(v => !v)}
                            title={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
                            aria-label="Basculer le thème"
                        >
                            {/* Lune */}
                            <span className="topbar-theme-moon" style={{ opacity: isDark ? 1 : 0.3 }}>
                                <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                </svg>
                            </span>
                            {/* Soleil */}
                            <span className="topbar-theme-sun" style={{ opacity: !isDark ? 1 : 0.3 }}>
                                <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
                                    <path d="M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-14a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0V4a1 1 0 0 1 1-1zm0 18a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1zm9-9a1 1 0 0 1 0 2h-1a1 1 0 0 1 0-2h1zM4 12a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2h1zm14.66-5.66a1 1 0 0 1 0 1.42l-.71.7a1 1 0 0 1-1.41-1.41l.7-.71a1 1 0 0 1 1.42 0zM6.34 17.66a1 1 0 0 1 0 1.41l-.7.71a1 1 0 0 1-1.42-1.42l.71-.7a1 1 0 0 1 1.41 0zm12.32 2.12-.71-.7a1 1 0 0 1 1.41-1.42l.71.71a1 1 0 0 1-1.41 1.41zM6.34 6.34l-.71-.7A1 1 0 0 1 7.05 4.22l.7.71a1 1 0 0 1-1.41 1.41z" />
                                </svg>
                            </span>
                        </button>

                        {/* ── Icône Notifications ────────────────────── */}
                        <div className="topbar-action-wrap">
                            <button
                                id="notif-btn"
                                className={`topbar-icon-btn ${notifOpen ? 'active' : ''}`}
                                onClick={() => { setNotifOpen(v => !v); setProfileOpen(false); }}
                                title="Notifications"
                                aria-label={`Notifications — ${unreadCount} non lues`}
                            >
                                <Icon name="bell" />
                                {unreadCount > 0 && (
                                    <span className="topbar-badge">{unreadCount}</span>
                                )}
                            </button>

                            {/* Dropdown notifications */}
                            {notifOpen && (
                                <div className="topbar-dropdown notif-dropdown">
                                    <div className="notif-dropdown__header">
                                        <span>Notifications</span>
                                        {unreadCount > 0 && (
                                            <button className="notif-dropdown__mark-all" onClick={markAllRead}>
                                                Tout marquer lu
                                            </button>
                                        )}
                                    </div>
                                    <div className="notif-dropdown__list">
                                        {notifications.map(n => (
                                            <div
                                                key={n.id}
                                                className={`notif-item notif-item--${n.type} ${n.unread ? 'unread' : ''}`}
                                                onClick={() => setNotifications(prev =>
                                                    prev.map(x => x.id === n.id ? { ...x, unread: false } : x)
                                                )}
                                            >
                                                <div className="notif-item__dot" />
                                                <div className="notif-item__body">
                                                    <p>{n.text}</p>
                                                    <time>{n.time}</time>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="notif-dropdown__footer">
                                        <button onClick={() => { handleNavClick('history'); setNotifOpen(false); }}>
                                            Voir l'historique complet →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* ── Icône Profil ───────────────────────────── */}
                        <div className="topbar-action-wrap">
                            <button
                                id="profile-btn"
                                className={`topbar-profile-btn ${profileOpen ? 'active' : ''}`}
                                onClick={() => { setProfileOpen(v => !v); setNotifOpen(false); }}
                                title="Mon profil"
                            >
                                <div className="topbar-avatar">
                                    {user?.prenom?.[0]?.toUpperCase() || 'U'}
                                </div>
                                <div className="topbar-user-info">
                                    <span className="topbar-user-name">{user?.prenom} {user?.nom}</span>
                                    <span className="topbar-user-role">{user?.role}</span>
                                </div>
                                <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" opacity=".5"
                                    style={{ transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>
                                    <path d="M7 10l5 5 5-5H7z" />
                                </svg>
                            </button>

                            {/* Dropdown profil */}
                            {profileOpen && (
                                <div className="topbar-dropdown profile-dropdown">
                                    <div className="profile-dropdown__header">
                                        <div className="profile-dropdown__avatar">
                                            {user?.prenom?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <div>
                                            <strong>{user?.prenom} {user?.nom}</strong>
                                            <span>{user?.email || '—'}</span>
                                        </div>
                                    </div>
                                    <div className="profile-dropdown__role-badge">
                                        {user?.role === 'super_admin' && '👑 Super Administrateur'}
                                        {user?.role === 'admin' && '🏢 Administrateur Agence'}
                                        {user?.role === 'passager' && '🚌 Passager'}
                                    </div>
                                    <div className="profile-dropdown__divider" />
                                    <button className="profile-dropdown__item" onClick={() => setProfileOpen(false)}>
                                        <Icon name="user" /> Mon profil
                                    </button>
                                    <button className="profile-dropdown__item" onClick={() => { handleNavClick('alert'); setProfileOpen(false); }}>
                                        <Icon name="alert" /> Paramètres alertes
                                    </button>
                                    <div className="profile-dropdown__divider" />
                                    <button className="profile-dropdown__item profile-dropdown__item--danger" onClick={handleLogout}>
                                        <Icon name="logout" /> Se déconnecter
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* ── Contenu principal ──────────────────────────────── */}
                <main className="dashboard__main">
                    <SectionContent 
                        active={activeSection} 
                        role={user?.role} 
                        onNav={setActiveSection} 
                        vigilance={vigilanceScore}
                    />
                </main>
            </div>
        </div>
    );
}
