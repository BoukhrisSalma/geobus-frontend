import React, { useState, useEffect, useRef } from 'react';
import { Bot, RefreshCcw, Send, Sparkles } from 'lucide-react';
import './Chatbot.css';

function renderMarkdown(text) {
    const lines = text.split('\n');
    return lines.map((line, i) => {
        // Bold: **text**
        const parts = line.split(/\*\*(.*?)\*\*/g);
        const rendered = parts.map((part, j) =>
            j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        );
        return <React.Fragment key={i}>{rendered}{i < lines.length - 1 && <br />}</React.Fragment>;
    });
}

const WELCOME_TEXT = "Bienvenue dans le centre de commandement GeoBus. Je suis GéoBot, votre assistant IA. Comment puis-je vous aider dans la supervision de votre flotte ?";

const SUGGESTIONS = [
    "Combien de bus sont actifs en ce moment ?",
    "Y a-t-il des alertes de vigilance récentes ?",
    "Quel est le statut de la Ligne 01 ?",
    "Comment configurer les règles de sécurité ?",
];

const Chatbot = () => {
    const [messages, setMessages] = useState([
        { id: 1, text: WELCOME_TEXT, sender: 'bot', time: new Date().toLocaleTimeString() }
    ]);
    const [conversationHistory, setConversationHistory] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const sendMessage = async (text) => {
        if (!text.trim() || isTyping) return;

        const userMsg = {
            id: Date.now(),
            text,
            sender: 'user',
            time: new Date().toLocaleTimeString(),
        };

        const newHistory = [...conversationHistory, { role: 'user', content: text }];
        setMessages(prev => [...prev, userMsg]);
        setConversationHistory(newHistory);
        setInput('');
        setIsTyping(true);

        try {
            const resp = await fetch('/api/v1/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: newHistory }),
            });
            const data = await resp.json();
            const reply = data?.data?.reply || "Je n'ai pas pu traiter votre demande. Veuillez réessayer.";

            setConversationHistory(prev => [...prev, { role: 'assistant', content: reply }]);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: reply,
                sender: 'bot',
                time: new Date().toLocaleTimeString(),
            }]);
        } catch {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: "Erreur de connexion au serveur. Vérifiez que le backend GeoBus est en ligne.",
                sender: 'bot',
                time: new Date().toLocaleTimeString(),
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleSend = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleReset = () => {
        setMessages([{ id: 1, text: WELCOME_TEXT, sender: 'bot', time: new Date().toLocaleTimeString() }]);
        setConversationHistory([]);
        setInput('');
    };

    const showSuggestions = messages.length === 1;

    return (
        <div className="chatbot-container">
            <div className="chatbot-header">
                <div className="chatbot-header__info">
                    <div className="bot-avatar">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h3>GéoBot Assistant</h3>
                        <span className="online-badge">Elite Monitoring Active</span>
                    </div>
                </div>
                <button className="reset-btn" onClick={handleReset}>
                    <RefreshCcw size={14} />
                    Réinitialiser
                </button>
            </div>

            <div className="chatbot-messages">
                {messages.map(msg => (
                    <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
                        <div className="message-bubble">
                            <p>{renderMarkdown(msg.text)}</p>
                            <span className="msg-time">{msg.time}</span>
                        </div>
                    </div>
                ))}

                {showSuggestions && (
                    <div className="suggestions-container">
                        {SUGGESTIONS.map((s, i) => (
                            <button
                                key={i}
                                className="suggestion-chip"
                                onClick={() => sendMessage(s)}
                                disabled={isTyping}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                )}

                {isTyping && (
                    <div className="message-wrapper bot">
                        <div className="message-bubble typing">
                            <span></span><span></span><span></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form className="chatbot-input" onSubmit={handleSend}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Sparkles size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)', opacity: 0.6 }} />
                    <input
                        type="text"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Posez une question à GéoBot..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isTyping}
                    />
                </div>
                <button type="submit" className="send-btn" disabled={isTyping || !input.trim()}>
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default Chatbot;
