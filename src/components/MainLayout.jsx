import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { MessageSquare, Bot, X, Send, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getGeminiResponse } from '../services/ai';

const MainLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const [showChat, setShowChat] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [messages, setMessages] = useState([
        { id: 1, role: 'ai', text: "Bonjour ! Je suis l'IA GeoBus. Posez-moi vos questions sur les lignes ou les retards." }
    ]);
    const [isAiThinking, setIsAiThinking] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const isAR = i18n.language === 'ar';

    const titles = {
        '/dashboard': 'dashboard_title',
        '/admin-management': 'clients_agencies',
        '/iot-management': 'iot_trackers',
        '/super-admin': 'super_admin_panel',
        '/access-management': 'access_management',
        '/fleet': 'fleet',
        '/planning': 'planning',
        '/history': 'history',
        '/alerts': 'alerts',
        '/favorites': 'favorites',
        '/chatbot': 'chatbot',
        '/help': 'support',
        '/about': 'about',
        '/profile': 'profile',
        '/settings': 'settings'
    };

    const currentTitleKey = titles[location.pathname] || 'dashboard_title';

    useEffect(() => {
        document.title = `GeoBus — ${t(currentTitleKey)}`;
    }, [currentTitleKey, t]);

    const handleSendMessage = async () => {
        if (!chatInput.trim() || isAiThinking) return;

        const userMsg = { id: Date.now(), role: 'user', text: chatInput };
        setMessages(prev => [...prev, userMsg]);
        setChatInput('');
        setIsAiThinking(true);

        try {
            const aiText = await getGeminiResponse(chatInput);
            setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: aiText }]);
        } catch (err) {
            console.error("Chat error:", err);
        } finally {
            setIsAiThinking(false);
        }
    };

    return (
        <div className="dashboard-layout" style={{ direction: isAR ? 'rtl' : 'ltr' }}>
            <Sidebar />

            <div className="main-viewport" style={{
                paddingLeft: isAR ? '40px' : '300px',
                paddingRight: isAR ? '300px' : '40px',
                transition: 'all 0.3s ease'
            }}>
                <TopBar
                    title={currentTitleKey}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                />

                <main style={{
                    width: '100%',
                    maxWidth: '1400px',
                    margin: '0',
                    paddingTop: '120px',
                    position: 'relative'
                }}>
                    <Outlet context={{ searchQuery }} />
                </main>
            </div>

            {/* FLOATING CHATBOT ASSISTANT */}
            <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '16px' }}>

                {showChat && (
                    <div className="glass-card" style={{
                        width: '350px', height: '450px', display: 'flex', flexDirection: 'column',
                        padding: 0, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                        animation: 'fadeUp 0.3s ease', border: '1px solid var(--primary-soft)'
                    }}>
                        <div style={{ padding: '16px', background: 'var(--primary)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Bot size={20} />
                                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>GéoAssistant IA</span>
                            </div>
                            <button onClick={() => setShowChat(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={18} /></button>
                        </div>

                        <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--bg-main)' }}>
                            {messages.map(msg => (
                                <div key={msg.id} style={{
                                    alignSelf: msg.role === 'ai' ? 'flex-start' : 'flex-end',
                                    background: msg.role === 'ai' ? 'var(--border-light)' : 'var(--primary)',
                                    color: msg.role === 'ai' ? 'var(--text-main)' : 'white',
                                    padding: '10px 14px', borderRadius: '14px', fontSize: '0.85rem', maxWidth: '80%'
                                }}>
                                    {msg.text}
                                </div>
                            ))}
                            {isAiThinking && (
                                <div style={{ alignSelf: 'flex-start', background: 'var(--border-light)', padding: '10px 14px', borderRadius: '14px', fontSize: '0.85rem' }}>
                                    <Loader2 size={16} className="animate-spin" />
                                </div>
                            )}
                        </div>

                        <div style={{ padding: '12px', borderTop: '1px solid var(--border-light)', display: 'flex', gap: '8px', background: 'var(--bg-main)' }}>
                            <input
                                type="text" className="input" placeholder="Écrire..."
                                style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                                value={chatInput} onChange={e => setChatInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                                disabled={isAiThinking}
                            />
                            <button 
                                className="btn btn-primary" 
                                onClick={handleSendMessage}
                                disabled={isAiThinking}
                                style={{ width: '40px', height: '40px', padding: 0, justifyContent: 'center' }}
                            >
                                <Send size={16} />
                            </button>
                        </div>
                        <button
                            onClick={() => { setShowChat(false); navigate('/chatbot'); }}
                            style={{ padding: '8px', background: 'var(--border-light)', border: 'none', fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 800, cursor: 'pointer' }}
                        >
                            OUVRIR EN PLEIN ÉCRAN
                        </button>
                    </div>
                )}

                <button
                    onClick={() => setShowChat(!showChat)}
                    className="bus-marker"
                    style={{
                        width: '60px', height: '60px', borderRadius: '20px',
                        backgroundColor: 'var(--primary)', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', border: 'none', boxShadow: '0 10px 25px var(--primary-soft)',
                        transition: 'transform 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    {showChat ? <X size={28} /> : <Bot size={28} />}
                </button>
            </div>
        </div>
    );
};

export default MainLayout;
