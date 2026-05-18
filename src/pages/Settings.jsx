import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Settings as SettingsIcon,
    Globe,
    Moon,
    Sun,
    BellRing,
    Radio,
    Building2,
    Save,
    RefreshCw,
    Database,
    Mail,
    DollarSign,
    Clock,
    Volume2
} from 'lucide-react';

const Settings = () => {
    const { t, i18n } = useTranslation();
    const isAR = i18n.language === 'ar';

    // ── Local states loaded from localStorage or defaults ──
    const [theme, setTheme] = useState(localStorage.getItem('geobus-theme') || 'light');
    const [language, setLanguage] = useState(i18n.language || 'fr');
    
    const [agencyConfig, setAgencyConfig] = useState({
        name: localStorage.getItem('cfg_agency_name') || 'EVCONSULT EVC',
        email: localStorage.getItem('cfg_agency_email') || 'contact@evconsult.tn',
        currency: localStorage.getItem('cfg_agency_currency') || 'DT',
        timezone: localStorage.getItem('cfg_agency_timezone') || 'Africa/Tunis'
    });

    const [iotConfig, setIotConfig] = useState({
        emailAlerts: localStorage.getItem('cfg_email_alerts') !== 'false',
        webhookUrl: localStorage.getItem('cfg_webhook_url') || 'https://api.evconsult.tn/v1/webhook',
        sirenSound: localStorage.getItem('cfg_siren_sound') !== 'false'
    });

    const [dbConfig, setDbConfig] = useState({
        backupFrequency: localStorage.getItem('cfg_backup_freq') || 'daily',
        compressLogs: localStorage.getItem('cfg_compress_logs') !== 'false'
    });

    const [toast, setToast] = useState({ show: false, message: '' });
    const [saving, setSaving] = useState(false);

    // ── Apply theme to document element and notify TopBar ──
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('geobus-theme', theme);
        // Broadcast custom event to notify TopBar immediately
        window.dispatchEvent(new Event('geobus-theme-change'));
    }, [theme]);

    // ── Change global translation language and direction (RTL/LTR) ──
    const handleLanguageChange = (lang) => {
        setLanguage(lang);
        i18n.changeLanguage(lang);
        localStorage.setItem('i18nextLng', lang);
        document.dir = lang === 'ar' ? 'rtl' : 'ltr';
    };

    // ── Save configurations to localStorage ──
    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            // Save agency
            localStorage.setItem('cfg_agency_name', agencyConfig.name);
            localStorage.setItem('cfg_agency_email', agencyConfig.email);
            localStorage.setItem('cfg_agency_currency', agencyConfig.currency);
            localStorage.setItem('cfg_agency_timezone', agencyConfig.timezone);

            // Save telemetry
            localStorage.setItem('cfg_email_alerts', iotConfig.emailAlerts);
            localStorage.setItem('cfg_webhook_url', iotConfig.webhookUrl);
            localStorage.setItem('cfg_siren_sound', iotConfig.sirenSound);

            // Save Database
            localStorage.setItem('cfg_backup_freq', dbConfig.backupFrequency);
            localStorage.setItem('cfg_compress_logs', dbConfig.compressLogs);

            setSaving(false);
            setToast({ show: true, message: language === 'ar' ? 'تم حفظ الإعدادات بنجاح! 💾' : 'Paramètres sauvegardés avec succès ! 💾' });
            setTimeout(() => setToast({ show: false, message: '' }), 4000);
        }, 800);
    };

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px', minHeight: '80vh', position: 'relative' }}>
            
            {/* Toast Notification */}
            {toast.show && (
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
                    {toast.message}
                </div>
            )}

            {/* Header Title */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <SettingsIcon size={28} color="var(--primary)" />
                        {t('settings')}
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        {language === 'ar' ? 'إعدادات النظام والشركة وتنبيهات الأمان.' : 'Paramètres du système, de la marque entreprise et des alertes de sécurité.'}
                    </p>
                </div>
                <button 
                    onClick={handleSave} 
                    disabled={saving}
                    className="btn btn-primary" 
                    style={{ padding: '14px 28px', fontWeight: 800, borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                    {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
                    {language === 'ar' ? 'حفظ التعديلات' : 'Enregistrer'}
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' }}>
                
                {/* ── SECTION 1: INTERFACE & PREFERENCES ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                    
                    <div className="glass-card" style={{ padding: '28px', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', color: 'var(--text-main)' }}>
                            <Globe size={20} color="var(--primary)" />
                            {language === 'ar' ? 'المظهر واللغة' : 'Interface & Préférences'}
                        </h3>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {/* Langue */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>{language === 'ar' ? 'لغة النظام' : 'Langue du Système'}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{language === 'ar' ? 'تعديل لغة واجهة لوحة القيادة بالكامل.' : 'Définir la langue principale de l\'application.'}</p>
                                </div>
                                <select 
                                    value={language} 
                                    onChange={(e) => handleLanguageChange(e.target.value)}
                                    style={{ padding: '10px 14px', borderRadius: '12px', background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-medium)', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    <option value="fr">Français</option>
                                    <option value="en">English</option>
                                    <option value="ar">العربية</option>
                                </select>
                            </div>

                            {/* Mode Sombre */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>{language === 'ar' ? 'المظهر العام' : 'Thème de l\'interface'}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{language === 'ar' ? 'التبديل بين الوضع المظلم والوضع المضيء.' : 'Changer l\'apparence générale de l\'application.'}</p>
                                </div>
                                <div style={{ display: 'flex', background: 'var(--bg-main)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-medium)' }}>
                                    <button 
                                        onClick={() => setTheme('dark')} 
                                        style={{ 
                                            background: theme === 'dark' ? 'var(--primary)' : 'transparent',
                                            color: theme === 'dark' ? 'white' : 'var(--text-muted)',
                                            border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700
                                        }}
                                    >
                                        <Moon size={14} />
                                        Dark
                                    </button>
                                    <button 
                                        onClick={() => setTheme('light')} 
                                        style={{ 
                                            background: theme === 'light' ? 'var(--primary)' : 'transparent',
                                            color: theme === 'light' ? 'white' : 'var(--text-muted)',
                                            border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700
                                        }}
                                    >
                                        <Sun size={14} />
                                        Light
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── SECTION 2: BRANDING ENTERPRISE ── */}
                    <div className="glass-card" style={{ padding: '28px', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', color: 'var(--text-main)' }}>
                            <Building2 size={20} color="var(--primary)" />
                            {language === 'ar' ? 'هوية الشركة والإعدادات الإقليمية' : 'Identité Entreprise & Régional'}
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {/* Nom agence */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>{language === 'ar' ? 'اسم الشركة' : 'NOM DE LA SOCIÉTÉ / ENTREPRISE'}</label>
                                <input 
                                    type="text" 
                                    value={agencyConfig.name} 
                                    onChange={(e) => setAgencyConfig({ ...agencyConfig, name: e.target.value })}
                                    className="input" 
                                    style={{ borderRadius: '12px', padding: '12px 16px', fontSize: '0.9rem', fontWeight: 700 }}
                                />
                            </div>

                            {/* Contact Ops */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>{language === 'ar' ? 'البريد الإلكتروني للعمليات' : 'EMAIL DES OPÉRATIONS'}</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                    <input 
                                        type="email" 
                                        value={agencyConfig.email} 
                                        onChange={(e) => setAgencyConfig({ ...agencyConfig, email: e.target.value })}
                                        className="input" 
                                        style={{ borderRadius: '12px', padding: '12px 16px 12px 48px', fontSize: '0.9rem', fontWeight: 700 }}
                                    />
                                </div>
                            </div>

                            {/* Timezone & Currency */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>{language === 'ar' ? 'العملة الإفتراضية' : 'DEVISE MONÉTAIRE'}</label>
                                    <div style={{ position: 'relative' }}>
                                        <DollarSign size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                        <select 
                                            value={agencyConfig.currency}
                                            onChange={(e) => setAgencyConfig({ ...agencyConfig, currency: e.target.value })}
                                            style={{ width: '100%', padding: '12px 16px 12px 44px', borderRadius: '12px', background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-medium)', fontSize: '0.9rem', fontWeight: 700 }}
                                        >
                                            <option value="DT">Dinar Tunisien (DT)</option>
                                            <option value="USD">Dollar Américain ($)</option>
                                            <option value="EUR">Euro (€)</option>
                                        </select>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>{language === 'ar' ? 'التوقيت المحلي' : 'FUSEAU HORAIRE'}</label>
                                    <div style={{ position: 'relative' }}>
                                        <Clock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                        <select 
                                            value={agencyConfig.timezone}
                                            onChange={(e) => setAgencyConfig({ ...agencyConfig, timezone: e.target.value })}
                                            style={{ width: '100%', padding: '12px 16px 12px 44px', borderRadius: '12px', background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-medium)', fontSize: '0.9rem', fontWeight: 700 }}
                                        >
                                            <option value="Africa/Tunis">UTC+01 (Tunis)</option>
                                            <option value="Europe/Paris">UTC+02 (Paris)</option>
                                            <option value="UTC">UTC (GMT)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── SECTION 3: NETWORKING & SAFETY TRANSMISSIONS ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                    
                    <div className="glass-card" style={{ padding: '28px', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', color: 'var(--text-main)' }}>
                            <Radio size={20} color="var(--primary)" />
                            {language === 'ar' ? 'الشبكة وتنبيهات الأمان' : 'Réseau & Alertes'}
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {/* Email Alerts */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>
                                        {language === 'ar' ? 'تنبيهات البريد الإلكتروني المباشرة' : 'Alertes Email Directes'}
                                    </h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                                        {language === 'ar' 
                                            ? 'إرسال بريد إلكتروني تلقائي إلى المسؤول عند حدوث طارئ.' 
                                            : 'Envoyer un email automatique au responsable lors d\'un incident.'}
                                    </p>
                                </div>
                                <div
                                    onClick={() => setIotConfig({ ...iotConfig, emailAlerts: !iotConfig.emailAlerts })}
                                    style={{ width: '44px', height: '24px', borderRadius: '50px', background: iotConfig.emailAlerts ? 'var(--primary)' : 'var(--border-medium)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}
                                >
                                    <div style={{ position: 'absolute', top: '3px', left: iotConfig.emailAlerts ? '23px' : '3px', width: '18px', height: '18px', borderRadius: '50%', background: 'white', transition: '0.3s' }} />
                                </div>
                            </div>

                            {/* Sirene Sound */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>
                                        <Volume2 size={16} style={{ marginRight: '6px', verticalAlign: 'middle', display: 'inline-block' }} />
                                        {language === 'ar' ? 'صفارات الإنذار باللوحة' : 'Alarme Sonore Dashboard'}
                                    </h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{language === 'ar' ? 'تشغيل صفارة إنذار حمراء عند الخطر.' : 'Activer le haut-parleur du cockpit pour les alertes critiques.'}</p>
                                </div>
                                <div
                                    onClick={() => setIotConfig({ ...iotConfig, sirenSound: !iotConfig.sirenSound })}
                                    style={{ width: '44px', height: '24px', borderRadius: '50px', background: iotConfig.sirenSound ? 'var(--primary)' : 'var(--border-medium)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}
                                >
                                    <div style={{ position: 'absolute', top: '3px', left: iotConfig.sirenSound ? '23px' : '3px', width: '18px', height: '18px', borderRadius: '50%', background: 'white', transition: '0.3s' }} />
                                </div>
                            </div>

                            {/* Webhook Endpoint */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>{language === 'ar' ? 'رابط Webhook الخارجي للمطورين' : 'ENDPOINT WEBHOOK DISPATCH (API)'}</label>
                                <input 
                                    type="text" 
                                    value={iotConfig.webhookUrl} 
                                    onChange={(e) => setIotConfig({ ...iotConfig, webhookUrl: e.target.value })}
                                    className="input" 
                                    style={{ borderRadius: '12px', padding: '12px 16px', fontSize: '0.85rem', fontWeight: 600, fontFamily: 'monospace' }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── SECTION 4: SYSTEM BACKUPS ── */}
                    <div className="glass-card" style={{ padding: '28px', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', color: 'var(--text-main)' }}>
                            <Database size={20} color="var(--primary)" />
                            {language === 'ar' ? 'قاعدة البيانات والنسخ الاحتياطي' : 'Sauvegardes & Base de Données'}
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {/* Frequence de sauvegarde */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>{language === 'ar' ? 'النسخ الاحتياطي التلقائي' : 'Sauvegarde Automatique'}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{language === 'ar' ? 'تحديد فترة أخذ نسخ من البيانات.' : 'Planifier la fréquence de backup de la BDD.'}</p>
                                </div>
                                <select 
                                    value={dbConfig.backupFrequency}
                                    onChange={(e) => setDbConfig({ ...dbConfig, backupFrequency: e.target.value })}
                                    style={{ padding: '10px 14px', borderRadius: '12px', background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-medium)', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    <option value="daily">Chaque jour à minuit</option>
                                    <option value="weekly">Chaque dimanche</option>
                                    <option value="monthly">Chaque 1er du mois</option>
                                </select>
                            </div>

                            {/* Compression des logs */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>{language === 'ar' ? 'ضغط الأرشيف التاريخي' : 'Compression des Logs'}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{language === 'ar' ? 'ضغط السجلات القديمة لتوفير مساحة الاستضافة.' : 'Compresser les trajets de plus de 6 mois.'}</p>
                                </div>
                                <div
                                    onClick={() => setDbConfig({ ...dbConfig, compressLogs: !dbConfig.compressLogs })}
                                    style={{ width: '44px', height: '24px', borderRadius: '50px', background: dbConfig.compressLogs ? 'var(--primary)' : 'var(--border-medium)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}
                                >
                                    <div style={{ position: 'absolute', top: '3px', left: dbConfig.compressLogs ? '23px' : '3px', width: '18px', height: '18px', borderRadius: '50%', background: 'white', transition: '0.3s' }} />
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default Settings;
