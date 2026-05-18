import React, { useState, useEffect } from 'react';
import {
    Search,
    Bell,
    Moon,
    Sun,
    ChevronDown,
    Globe,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const API = 'http://localhost:5173/api/v1';

const relativeTime = (dateStr) => {
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 60000);
    if (diff < 1) return 'À l\'instant';
    if (diff < 60) return `Il y a ${diff} min`;
    return `Il y a ${Math.floor(diff / 60)}h`;
};

const TopBar = ({ title, searchQuery, setSearchQuery }) => {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const [isDark, setIsDark] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notifOpen, setNotifOpen] = useState(false);
    const [langDropdown, setLangDropdown] = useState(false);
    const [profileData, setProfileData] = useState(null);

    useEffect(() => {
        const savedTheme = localStorage.getItem('geobus-theme') || 'light';
        setIsDark(savedTheme === 'dark');
        document.documentElement.setAttribute('data-theme', savedTheme);

        const handleThemeChange = () => {
            const current = localStorage.getItem('geobus-theme') || 'light';
            setIsDark(current === 'dark');
        };
        window.addEventListener('geobus-theme-change', handleThemeChange);
        return () => window.removeEventListener('geobus-theme-change', handleThemeChange);
    }, []);

    /* ── Profil ── */
    useEffect(() => {
        if (!token) return;
        fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(d => { if (d.success && d.data) setProfileData(d.data); })
            .catch(() => {});
    }, [token]);

    /* ── Notifications réelles ── */
    useEffect(() => {
        if (!token) return;
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch(`${API}/stats/recent-delays`, { headers }).then(r => r.json()).catch(() => ({ data: [] })),
            fetch(`${API}/alerts`, { headers }).then(r => r.json()).catch(() => ({ data: [] }))
        ]).then(([delaysRes, alertsRes]) => {
            const notifs = [];

            // 1. Most recent delayed trip
            const delays = delaysRes.data || [];
            if (delays.length > 0) {
                const d = delays[0];
                notifs.push({
                    id: `delay-0`,
                    text: `${d.immatriculation} en retard (${d.retard} min)`,
                    time: relativeTime(d.heure_reelle),
                    unread: true
                });
            }

            // 2. Static support message
            notifs.push({ id: 'support', text: 'Nouveau message du support', time: 'Il y a 5 min', unread: true });

            // 3. Most recent non-vigilance alert (maintenance / speed / autre)
            const alerts = alertsRes.data || [];
            const otherAlert = alerts.find(a => !['vigilance', 'drowsy', 'distracted'].includes(a.type_alerte))
                ?? alerts[0];
            if (otherAlert) {
                const immat = otherAlert.immatriculation || `Bus #${otherAlert.id_bus}`;
                const typeLabel = otherAlert.type_alerte === 'maintenance' ? 'Alerte maintenance'
                    : otherAlert.type_alerte === 'speed' ? 'Vitesse excessive'
                    : `Alerte ${otherAlert.gravite === 'elevee' ? 'critique' : 'système'}`;
                notifs.push({
                    id: otherAlert.id_alerte,
                    text: `${typeLabel} — ${immat}`,
                    time: relativeTime(otherAlert.date_heure),
                    unread: otherAlert.statut === 'active'
                });
            }

            setNotifications(notifs.slice(0, 3));
        });
    }, [token]);

    const toggleTheme = () => {
        const newTheme = isDark ? 'light' : 'dark';
        setIsDark(!isDark);
        localStorage.setItem('geobus-theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        setLangDropdown(false);
        document.dir = lng === 'ar' ? 'rtl' : 'ltr';
    };

    const getTodayDate = () => {
        return new Intl.DateTimeFormat(i18n.language === 'ar' ? 'ar-TN' : 'fr-FR', {
            weekday: 'long', day: 'numeric', month: 'long'
        }).format(new Date());
    };

    const initials = profileData
        ? `${profileData.prenom?.charAt(0) || ''}${profileData.nom?.charAt(0) || ''}`.toUpperCase()
        : (user?.role === 'super_admin' ? 'SA' : '?');

    const unreadCount = notifications.filter(n => n.unread).length;

    return (
        <header className="glass-effect" style={{
            height: '65px',
            width: 'calc(100% - 320px)',
            position: 'fixed',
            top: '20px',
            right: i18n.language === 'ar' ? 'auto' : '20px',
            left: i18n.language === 'ar' ? '20px' : 'auto',
            zIndex: 100,
            borderRadius: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            backgroundColor: 'var(--bg-glass)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-medium)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.08)'
        }}>
            {/* Left: Title & Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--text-main)', letterSpacing: '-0.3px' }}>{t(title)}</h1>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{getTodayDate()}</p>
                </div>

                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    <input
                        type="text"
                        placeholder={t('search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-medium)',
                            padding: '8px 12px 8px 40px',
                            borderRadius: '10px',
                            width: '220px',
                            color: 'var(--text-main)',
                            fontSize: '0.8rem',
                            outline: 'none',
                            transition: 'all 0.2s'
                        }}
                    />
                </div>
            </div>

            {/* Right: Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    style={{
                        width: '36px', height: '36px', borderRadius: '10px', border: '1px solid var(--border-medium)',
                        backgroundColor: 'var(--bg-card)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--primary)', transition: 'all 0.2s'
                    }}
                >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {/* Language Switcher */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => { setLangDropdown(!langDropdown); setNotifOpen(false); }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px', padding: '0 10px',
                            height: '36px', borderRadius: '10px', border: '1px solid var(--border-medium)',
                            backgroundColor: 'var(--bg-card)', cursor: 'pointer', color: 'var(--text-main)'
                        }}
                    >
                        <Globe size={16} color="var(--primary)" />
                        <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{i18n.language.toUpperCase()}</span>
                        <ChevronDown size={12} />
                    </button>

                    {langDropdown && (
                        <div className="glass-card" style={{
                            position: 'absolute', top: '45px', right: 0, width: '140px',
                            padding: '8px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '4px',
                            border: '1px solid var(--border-medium)', boxShadow: 'var(--shadow-md)'
                        }}>
                            {['fr', 'en', 'ar'].map(lng => (
                                <button key={lng} onClick={() => changeLanguage(lng)}
                                    style={{ border: 'none', background: i18n.language === lng ? 'var(--primary-soft)' : 'none', padding: '6px 10px', textAlign: 'left', cursor: 'pointer', color: 'var(--text-main)', borderRadius: '6px', fontSize: '0.8rem' }}>
                                    {lng === 'fr' ? 'Français' : lng === 'en' ? 'English' : 'العربية'}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Notifications */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => { setNotifOpen(!notifOpen); setLangDropdown(false); }}
                        style={{
                            width: '36px', height: '36px', borderRadius: '10px', border: '1px solid var(--border-medium)',
                            backgroundColor: 'var(--bg-card)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)'
                        }}
                    >
                        <Bell size={18} />
                    </button>
                    {unreadCount > 0 && <span className="topbar-badge">{unreadCount}</span>}

                    {notifOpen && (
                        <div className="glass-card" style={{
                            position: 'absolute', top: '45px', right: 0, width: '280px',
                            padding: '12px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '8px',
                            border: '1px solid var(--border-medium)', boxShadow: 'var(--shadow-md)',
                            maxHeight: '350px', overflowY: 'auto'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <h4 style={{ margin: 0, fontSize: '0.85rem' }}>{t('alerts')}</h4>
                                <button style={{ border: 'none', background: 'none', fontSize: '0.65rem', color: 'var(--primary)', cursor: 'pointer' }}
                                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, unread: false })))}>
                                    Tout lire
                                </button>
                            </div>
                            {notifications.length === 0 && (
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
                                    Aucune notification
                                </p>
                            )}
                            {notifications.map(n => (
                                <div key={n.id} style={{ padding: '8px', borderRadius: '8px', background: n.unread ? 'var(--bg-sidebar)' : 'transparent', border: '1px solid var(--border-light)', fontSize: '0.75rem' }}>
                                    <p style={{ margin: 0, color: 'var(--text-main)' }}>{n.text}</p>
                                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{n.time}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Profile Avatar */}
                <div
                    onClick={() => navigate('/profile')}
                    title={profileData ? `${profileData.prenom} ${profileData.nom}` : 'Mon Profil'}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                        padding: '4px', borderRadius: '12px', transition: 'background 0.2s',
                        border: '1px solid var(--border-light)'
                    }}
                >
                    <div style={{
                        width: '34px', height: '34px', borderRadius: '8px',
                        background: 'linear-gradient(135deg, var(--primary), #d4a743)',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.5px'
                    }}>
                        {initials}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopBar;
