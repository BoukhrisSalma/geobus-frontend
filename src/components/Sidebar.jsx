import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    BarChart3,
    Bus,
    Map as MapIcon,
    Users,
    Bell,
    Settings,
    LogOut,
    ChevronRight,
    ShieldCheck,
    Cpu,
    History,
    MessageSquare,
    HelpCircle,
    Info,
    Calendar,
    LayoutDashboard,
    Lock
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const role = (user?.role || 'passager').toLowerCase();
    const isAR = i18n.language === 'ar';

    const getMenuContent = () => {
        switch (role) {
            case 'super_admin':
                return [
                    {
                        label: t('system_admin'),
                        items: [
                            { id: 'dashboard', label: t('dashboard_title'), icon: LayoutDashboard, path: '/dashboard' },
                            { id: 'super-admin', label: t('super_admin_panel'), icon: ShieldCheck, path: '/super-admin' },
                            { id: 'access', label: t('access_management'), icon: Lock, path: '/access-management' },
                            { id: 'admins', label: t('clients_agencies'), icon: Users, path: '/admin-management' },
                            { id: 'iot', label: t('iot_trackers'), icon: Cpu, path: '/iot-management' },
                        ]
                    }
                ];
            case 'admin':
                return [
                    {
                        label: t('live_ops'),
                        items: [
                            { id: 'track', label: t('live_tracking'), icon: MapIcon, path: '/dashboard' },
                            { id: 'fleet', label: t('fleet'), icon: Bus, path: '/fleet' },
                            { id: 'planning', label: t('planning'), icon: Calendar, path: '/planning' },
                        ]
                    },
                    {
                        label: t('analysis'),
                        items: [
                            { id: 'history', label: t('reports'), icon: History, path: '/history' },
                            { id: 'alerts', label: t('alerts'), icon: Bell, path: '/alerts' },
                        ]
                    }
                ];
            default: // passager
                return [
                    {
                        label: t('user'),
                        items: [
                            { id: 'my-tracking', label: t('live_tracking'), icon: MapIcon, path: '/dashboard' },
                            { id: 'favorites', label: t('favorites'), icon: History, path: '/favorites' },
                        ]
                    }
                ];
        }
    };

    const transversalLinks = [
        { label: t('chatbot'), icon: MessageSquare, path: '/chatbot' },
        { label: t('settings'), icon: Settings, path: '/settings' },
        { label: t('support'), icon: HelpCircle, path: '/help' },
        { label: t('about'), icon: Info, path: '/about' },
    ];

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <aside style={{
            position: 'fixed',
            left: isAR ? 'auto' : '20px',
            right: isAR ? '20px' : 'auto',
            top: '20px',
            bottom: '20px',
            width: '260px', padding: '24px', display: 'flex', flexDirection: 'column',
            zIndex: 100, borderRadius: '24px',
            backgroundColor: 'var(--bg-sidebar)',
            border: '1px solid var(--border-medium)',
            boxShadow: 'var(--shadow-md)',
            direction: isAR ? 'rtl' : 'ltr'
        }}>
            <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                    width: '40px', height: '40px', backgroundColor: 'var(--primary)',
                    borderRadius: '12px', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', color: 'white'
                }}>
                    <Bus size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>GeoBus</h2>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        {t(role)}
                    </span>
                </div>
            </div>

            <nav style={{ flex: 1, overflowY: 'auto', paddingRight: isAR ? '0' : '4px', paddingLeft: isAR ? '4px' : '0' }}>
                {getMenuContent().map((group, idx) => (group &&
                    <div key={idx} style={{ marginBottom: '24px' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', paddingRight: isAR ? '12px' : '0', paddingLeft: isAR ? '0' : '12px' }}>
                            {group.label}
                        </p>
                        {group.items.map((item) => (
                            <NavLink key={item.id} to={item.path} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} style={{ flexDirection: isAR ? 'row-reverse' : 'row' }}>
                                <item.icon size={18} />
                                <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
                            </NavLink>
                        ))}
                    </div>
                ))}

                <div style={{ marginBottom: '24px' }}>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', paddingRight: isAR ? '12px' : '0', paddingLeft: isAR ? '0' : '12px' }}>
                        {t('system')}
                    </p>
                    {transversalLinks.map((item) => (
                        <NavLink key={item.path} to={item.path} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} style={{ flexDirection: isAR ? 'row-reverse' : 'row' }}>
                            <item.icon size={18} />
                            <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                <button onClick={handleLogout} className="sidebar-link" style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', flexDirection: isAR ? 'row-reverse' : 'row' }}>
                    <LogOut size={18} />
                    <span style={{ fontSize: '0.9rem' }}>{t('logout')}</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
