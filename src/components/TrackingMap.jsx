import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import {
    Bus,
    MapPin,
    Map as MapIcon,
    Navigation,
    Info,
    AlertTriangle,
    CheckCircle2,
    Users,
    Cpu,
    TrendingDown,
    ChevronRight,
    Activity,
    RefreshCcw
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import 'leaflet/dist/leaflet.css';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { io } from 'socket.io-client';
import apiClient from '../services/api.client';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const busIcon = new L.DivIcon({
    html: `<div style="background-color: #C5A059; color: white; border-radius: 50%; padding: 8px; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.2);"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7h2m14 0c0 1.1-.9 2-2 2s-2-.9-2-2m4 0h-4m-4 0c0 1.1-.9 2-2 2s-2-.9-2-2m4 0H9"/></svg></div>`,
    className: 'custom-bus-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
});

// ── KPI card with loading skeleton and error state ───────────────────────────
function KpiCard({ label, value, loading, error, icon: Icon, color }) {
    return (
        <div className="glass-card kpi-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: `3px solid ${color}` }}>
            <style>{`@keyframes kpi-pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: `${color}15`, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={20} />
            </div>
            <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', margin: 0 }}>{label}</p>
                {loading ? (
                    <div style={{ width: '64px', height: '22px', marginTop: '4px', borderRadius: '6px', background: 'var(--border-medium)', animation: 'kpi-pulse 1.5s ease-in-out infinite' }} />
                ) : error ? (
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-muted)', margin: 0, cursor: 'help' }} title="Données non disponibles">N/A</h3>
                ) : (
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>{value}</h3>
                )}
            </div>
        </div>
    );
}

const TrackingMap = () => {
    const { user } = useAuth();
    const { searchQuery } = useOutletContext();
    const { t } = useTranslation();
    const role = user?.role || 'passager';

    // ── Dynamic KPIs (admin & super_admin) ───────────────────────────────────
    const [busActifs,   setBusActifs]   = React.useState({ value: null, loading: true, error: false });
    const [busRetard,   setBusRetard]   = React.useState({ value: null, loading: true, error: false });
    const [vitesseMoy,  setVitesseMoy]  = React.useState({ value: null, loading: true, error: false });

    // ── Super Admin Stats ────────────────────────────────────────────────────
    const [agenceActives, setAgenceActives] = React.useState({ value: null, loading: true, error: false });
    const [boitiersGps,   setBoitiersGps]   = React.useState({ value: null, loading: true, error: false });
    const [disponibilite, setDisponibilite] = React.useState({ value: null, loading: true, error: false });
    const [lastUpdated,   setLastUpdated]   = React.useState(0);

    // Tracks recent GPS pings per bus — updated live by socket, no re-render
    const liveGpsData = React.useRef(new Map()); // bus_id → { speed, ts }

    // Recomputes busActifs + vitesseMoy from the live GPS ref (called on every gps-update)
    const recomputeLiveKpis = React.useCallback(() => {
        const now = Date.now();
        const WINDOW = 5 * 60 * 1000; // 5-min activity window
        const recent = [...liveGpsData.current.values()].filter(e => now - e.ts < WINDOW);
        setBusActifs({ value: recent.length, loading: false, error: false });
        const avg = recent.length > 0
            ? Math.round(recent.reduce((s, e) => s + e.speed, 0) / recent.length)
            : null;
        setVitesseMoy({ value: avg, loading: false, error: avg === null });
    }, []);

    // Initial load and periodic refresh
    React.useEffect(() => {
        const fetchAllStats = async () => {
            // Update timestamp for "Actualisé il y a..."
            setLastUpdated(0);

            if (role === 'admin') {
                try {
                    const r = await apiClient.get('/bus/actifs');
                    setBusActifs({ value: r.data?.data?.count ?? 0, loading: false, error: false });
                } catch { setBusActifs({ value: null, loading: false, error: true }); }

                try {
                    const r = await apiClient.get('/gps/vitesse-moyenne');
                    setVitesseMoy({ value: r.data?.data?.vitesse_moyenne, loading: false, error: false });
                } catch { setVitesseMoy({ value: null, loading: false, error: true }); }

                try {
                    const r = await apiClient.get('/trajets/retards');
                    setBusRetard({ value: r.data?.data?.count ?? 0, loading: false, error: false });
                } catch { setBusRetard({ value: null, loading: false, error: true }); }
            }

            if (role === 'super_admin') {
                // Requirement 1: Agences actives
                try {
                    const r = await apiClient.get('/stats/agences/count?statut=active');
                    setAgenceActives({ value: r.data?.data?.count ?? 0, loading: false, error: false });
                } catch { setAgenceActives({ value: null, loading: false, error: true }); }

                // Requirement 2: Boitiers GPS
                try {
                    const r = await apiClient.get('/stats/boitiers/count');
                    setBoitiersGps({ value: r.data?.data?.count ?? 0, loading: false, error: false });
                } catch { setBoitiersGps({ value: null, loading: false, error: true }); }

                // Requirement 3: Disponibilité
                try {
                    const r = await apiClient.get('/stats/bus/availability');
                    setDisponibilite({ value: `${r.data?.data?.percentage}%`, loading: false, error: false });
                } catch { setDisponibilite({ value: null, loading: false, error: true }); }
            }

            // Requirement 4: Real buses
            try {
                const r = await apiClient.get('/bus/active');
                if (r.data?.success) {
                    setBuses(r.data.data.map(b => ({
                        id: b.id_bus,
                        name: b.immatriculation,
                        line: b.nom_ligne || 'Ligne Inconnue',
                        lat: 36.8065, // Placeholder if no GPS yet
                        lng: 10.1815,
                        status: 'Actif',
                        speed: '0 km/h',
                        fill: '0%'
                    })));
                }
            } catch (err) {
                console.error("Failed to fetch active buses", err);
            }
        };

        fetchAllStats();
        // Requirement 5: 30s auto-refresh
        const timer = setInterval(fetchAllStats, 30000);
        
        // Timer for the "Actualisé il y a..." text
        const updateTimer = setInterval(() => setLastUpdated(prev => prev + 1), 1000);

        return () => {
            clearInterval(timer);
            clearInterval(updateTimer);
        };
    }, [role]);

    const [buses, setBuses] = React.useState([]);

    // Écoute du flux GPS Temps Réel via Socket.io
    React.useEffect(() => {
        console.log('📡 [SOCKET] Tentative de connexion au flux GeoBus...');
        const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
        const socket = io(socketUrl, {
            withCredentials: true,
            transports: ['websocket', 'polling']
        });

        socket.on('connect', () => {
            console.log('✅ [SOCKET] Connecté au serveur de flux ! ID:', socket.id);
        });

        socket.on('connect_error', (err) => {
            console.error('❌ [SOCKET] Erreur de connexion:', err.message);
        });

        socket.on('gps-update', (data) => {
            console.log('📍 [SOCKET] Update reçue pour bus:', data.bus_id, data);
            // Update live KPI tracking ref and recompute immediately
            liveGpsData.current.set(data.bus_id, {
                speed: parseFloat(data.speed) || 0,
                ts: Date.now(),
            });
            recomputeLiveKpis();

            // Update bus position on map
            setBuses(prevBuses => {
                const index = prevBuses.findIndex(b => b.id === data.bus_id);
                if (index !== -1) {
                    const updatedBuses = [...prevBuses];
                    updatedBuses[index] = {
                        ...updatedBuses[index],
                        lat: data.lat,
                        lng: data.lng,
                        speed: `${Math.round(data.speed)} km/h`,
                        status: data.status
                    };
                    return updatedBuses;
                } else {
                    console.log('🆕 [SOCKET] Nouveau bus détecté via flux:', data.bus_id);
                    return [...prevBuses, {
                        id: data.bus_id,
                        name: data.immatriculation || `Bus #${data.bus_id}`,
                        line: 'Flux Live',
                        lat: data.lat,
                        lng: data.lng,
                        speed: `${Math.round(data.speed)} km/h`,
                        status: data.status,
                        driver: 'En service',
                        nextStop: '...',
                        fill: 'N/A'
                    }];
                }
            });
        });

        return () => {
            console.log('🔌 [SOCKET] Déconnexion du flux.');
            socket.disconnect();
        };
    }, [recomputeLiveKpis]);

    const [map, setMap] = useState(null);
    const [stops] = useState([
        { id: 1, name: 'Arrêt Tunis Marine', lat: 36.8025, lng: 10.1855 },
        { id: 2, name: 'Arrêt La Goulette', lat: 36.8125, lng: 10.1655 },
    ]);

    const [activeLines, setActiveLines] = useState(['Ligne 12', 'Ligne 05', 'Ligne 20', 'Ligne Dynamique']);
    const center = [36.8065, 10.1815];

    const filteredBuses = buses.filter(bus => {
        const matchesSearch = !searchQuery || 
            bus.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            bus.line.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesLine = activeLines.length === 0 || 
            activeLines.some(al => bus.line.toLowerCase().includes(al.toLowerCase())) ||
            bus.line === 'Flux Live';
            
        return matchesSearch && matchesLine;
    });

    const centerOnBus = (lat, lng) => {
        if (map) {
            map.setView([lat, lng], 16);
        }
    };

    // Stats for super_admin and passager (static)
    const getStaticStats = () => {
        if (role === 'super_admin') return [
            { label: t('active_agencies'), value: '12', icon: Users, color: '#14B8A6' },
            { label: t('iot_trackers'), value: '458', icon: Cpu, color: '#38BDF8' },
            { label: t('availability'), value: '99.9%', icon: CheckCircle2, color: '#10B981' },
        ];
        return [
            { label: t('next_bus'), value: '4 min', icon: Navigation, color: '#14B8A6' },
            { label: t('my_lines'), value: 'Ligne 12', icon: MapIcon, color: '#38BDF8' },
        ];
    };

    const retardColor = !busRetard.loading && !busRetard.error && busRetard.value === 0
        ? '#10B981' : '#EF4444';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Stats Summary Row */}
            {role === 'admin' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                    <KpiCard
                        label={t('bus_active')}
                        value={busActifs.value}
                        loading={busActifs.loading}
                        error={busActifs.error}
                        icon={Bus}
                        color="#C5A059"
                    />
                    <KpiCard
                        label={t('bus_delayed')}
                        value={busRetard.value}
                        loading={busRetard.loading}
                        error={busRetard.error}
                        icon={AlertTriangle}
                        color={retardColor}
                    />
                    <KpiCard
                        label={t('average_speed')}
                        value={vitesseMoy.value !== null ? `${vitesseMoy.value} km/h` : null}
                        loading={vitesseMoy.loading}
                        error={vitesseMoy.error || (!vitesseMoy.loading && vitesseMoy.value === null)}
                        icon={Navigation}
                        color="#10B981"
                    />
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <KpiCard
                        label={t('active_agencies')}
                        value={agenceActives.value}
                        loading={agenceActives.loading}
                        error={agenceActives.error}
                        icon={Users}
                        color="#14B8A6"
                    />
                    <KpiCard
                        label={t('iot_trackers')}
                        value={boitiersGps.value}
                        loading={boitiersGps.loading}
                        error={boitiersGps.error}
                        icon={Cpu}
                        color="#38BDF8"
                    />
                    <KpiCard
                        label={t('availability')}
                        value={disponibilite.value}
                        loading={disponibilite.loading}
                        error={disponibilite.error}
                        icon={CheckCircle2}
                        color="#10B981"
                    />
                </div>
            )}

            {/* Requirement 5: Auto-refresh indicator */}
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '-12px' }}>
                <RefreshCcw size={12} className={lastUpdated === 0 ? 'animate-spin' : ''} />
                Actualisé il y a {lastUpdated}s
            </div>

            {/* Map Container */}
            <div style={{
                height: '450px',
                width: '100%',
                borderRadius: '30px',
                overflow: 'hidden',
                position: 'relative',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-medium)'
            }}>
                <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl={false} ref={setMap}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                        url="https://cartodb-basemaps-{s}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png"
                        subdomains={['a', 'b', 'c', 'd']}
                    />
                    <ZoomControl position="bottomright" />

                    {/* Markers logic... */}
                    {filteredBuses.map((bus) => (
                        <Marker key={bus.id} position={[bus.lat, bus.lng]} icon={busIcon}>
                            <Popup className="custom-popup">
                                <strong>{bus.name}</strong><br />
                                {bus.line} • {bus.speed}
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>

                {/* Floating Fleet Panel */}
                {role !== 'passager' && (
                    <div className="glass-card" style={{
                        position: 'absolute', top: '24px', left: '24px',
                        width: '280px', padding: '24px', zIndex: 1000,
                        backgroundColor: 'var(--bg-glass)',
                        border: '1px solid var(--border-medium)'
                    }}>
                        <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
                            <Activity size={18} color="var(--primary)" /> {t('live_tracking')}
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                            {filteredBuses.map(bus => (
                                <div
                                    key={bus.id}
                                    className="live-item-hover"
                                    onClick={() => centerOnBus(bus.lat, bus.lng)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 12,
                                        padding: '12px', borderRadius: '16px',
                                        background: 'var(--bg-card)',
                                        cursor: 'pointer', border: '1px solid var(--border-light)',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: bus.status === 'En retard' ? 'var(--danger)' : 'var(--success)' }} />
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>{bus.name}</p>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>{bus.line} • {bus.fill}</p>
                                    </div>
                                    <ChevronRight size={14} color="var(--text-muted)" />
                                </div>
                            ))}
                            {filteredBuses.length === 0 && (
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>Aucun bus trouvé</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


export default TrackingMap;
