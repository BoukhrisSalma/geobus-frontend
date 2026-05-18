import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
    CreditCard, 
    Calendar, 
    User, 
    Lock, 
    CheckCircle2, 
    ArrowLeft, 
    Sparkles, 
    ShieldCheck, 
    Zap 
} from 'lucide-react';

/* ─── Logo GeoBus SVG inline ─────────────────────────────────────────────── */
function GeoBusLogo({ size = 36 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="pay-grad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#F7D08A" />
                </linearGradient>
                <linearGradient id="pay-grad2" x1="0" y1="0" x2="60" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C5A059" />
                    <stop offset="100%" stopColor="#A68446" />
                </linearGradient>
            </defs>
            <path d="M38 8 C24 8 14 18 14 32 C14 50 38 72 38 72 C38 72 62 50 62 32 C62 18 52 8 38 8 Z" fill="url(#pay-grad2)" />
            <circle cx="38" cy="32" r="13" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <circle cx="38" cy="29" r="2.5" fill="white" />
            <circle cx="31" cy="36" r="2" fill="white" opacity="0.9" />
            <circle cx="45" cy="36" r="2" fill="white" opacity="0.9" />
            <rect x="52" y="44" width="62" height="36" rx="6" fill="url(#pay-grad)" />
            <rect x="56" y="34" width="52" height="16" rx="5" fill="url(#pay-grad)" opacity="0.85" />
            <circle cx="68" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="68" cy="82" r="4" fill="#C5A059" />
            <circle cx="100" cy="82" r="8" fill="#1A1A1A" stroke="rgba(197, 160, 89, 0.6)" strokeWidth="2" />
            <circle cx="100" cy="82" r="4" fill="#C5A059" />
        </svg>
    );
}

export default function Payment() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const planParam = searchParams.get('plan') || 'starter';

    // States for card form
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [isFlipped, setIsFlipped] = useState(false);
    
    // States for custom form validation errors
    const [errors, setErrors] = useState({});
    
    // States for action
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [progress, setProgress] = useState(0);

    // Dynamic Plan configurations
    const plansInfo = {
        starter: {
            name: "Elite Starter",
            price: "599",
            currency: "DT",
            period: "mois",
            desc: "Idéal pour les flottes locales et les petites municipalités.",
            features: ["Jusqu'à 10 Bus", "Suivi Temps Réel standard", "Rapports PDF basiques", "Support Email 24/5"]
        },
        professional: {
            name: "Elite Professional",
            price: "1 499",
            currency: "DT",
            period: "mois",
            desc: "La puissance totale pour les réseaux urbains en pleine croissance.",
            features: ["Jusqu'à 50 Bus", "Précision GPS 1 seconde", "IA Prédictive Planning", "Exports Excel/CSV illimités", "Support Prioritaire 24/7"]
        },
        enterprise: {
            name: "Enterprise Custom",
            price: "4 999",
            currency: "DT",
            period: "mois",
            desc: "Solutions hautes performances pour les opérateurs nationaux.",
            features: ["Bus Illimités", "Instance Serveur Dédiée", "Branding Marque Blanche", "API Access illimités", "Conseiller Stratégique Dédié"]
        }
    };

    const currentPlan = plansInfo[planParam] || plansInfo.starter;

    // Format credit card number with spaces (1234 5678 1234 5678)
    const handleCardNumberChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 16) value = value.slice(0, 16);
        const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
        setCardNumber(formattedValue);
        
        if (errors.cardNumber) {
            setErrors(prev => ({ ...prev, cardNumber: null }));
        }
    };

    // Format Expiry date (MM/YY)
    const handleExpiryChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 4) value = value.slice(0, 4);
        if (value.length > 2) {
            value = `${value.slice(0, 2)}/${value.slice(2)}`;
        }
        setExpiry(value);
        
        if (errors.expiry) {
            setErrors(prev => ({ ...prev, expiry: null }));
        }
    };

    // Handle CVV input
    const handleCvvChange = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length > 4) return;
        setCvv(value);
        
        if (errors.cvv) {
            setErrors(prev => ({ ...prev, cvv: null }));
        }
    };

    // Card Type Detector (Visa / MasterCard / generic)
    const getCardType = () => {
        const cleanNumber = cardNumber.replace(/\s?/g, '');
        if (cleanNumber.startsWith('4')) return 'visa';
        if (cleanNumber.startsWith('5')) return 'mastercard';
        return 'generic';
    };

    // Handle custom form validation and submit simulation
    const handleSubmit = (e) => {
        e.preventDefault();
        
        const newErrors = {};

        // Cardholder validation
        if (!cardHolder.trim()) {
            newErrors.cardHolder = "Veuillez entrer le nom du titulaire de la carte.";
        }

        // Card number length validation
        const cleanNumber = cardNumber.replace(/\s/g, '');
        if (cleanNumber.length < 16) {
            newErrors.cardNumber = "Veuillez entrer un numéro de carte valide à 16 chiffres.";
        }

        // Expiry validation
        if (!expiry) {
            newErrors.expiry = "Veuillez entrer la date d'expiration (MM/AA).";
        } else {
            const parts = expiry.split('/');
            if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) {
                newErrors.expiry = "Veuillez respecter le format MM/AA.";
            } else {
                const month = parseInt(parts[0], 10);
                if (month < 1 || month > 12) {
                    newErrors.expiry = "Mois invalide (entre 01 et 12).";
                }
            }
        }

        // CVV validation
        if (cvv.length < 3) {
            newErrors.cvv = "Le code CVV doit contenir 3 ou 4 chiffres.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            
            // Scroll slightly if card is out of view
            window.scrollTo({ top: 120, behavior: 'smooth' });
            return;
        }

        setErrors({});
        setIsSubmitting(true);
    };

    // Simulate payment submission loader
    useEffect(() => {
        let interval;
        if (isSubmitting) {
            interval = setInterval(() => {
                setProgress((oldProgress) => {
                    if (oldProgress >= 100) {
                        clearInterval(interval);
                        setTimeout(() => {
                            setIsSubmitting(false);
                            setIsSuccess(true);
                        }, 500);
                        return 100;
                    }
                    return oldProgress + 20;
                });
            }, 300);
        }
        return () => clearInterval(interval);
    }, [isSubmitting]);

    return (
        <div style={{ 
            backgroundColor: '#FDFCF9', 
            minHeight: '100vh', 
            fontFamily: "'Inter', sans-serif", 
            color: '#1A1A1A',
            backgroundImage: 'radial-gradient(at 100% 0%, rgba(247, 208, 138, 0.06) 0px, transparent 50%), radial-gradient(at 0% 100%, rgba(197, 160, 89, 0.04) 0px, transparent 50%)',
            paddingBottom: '80px'
        }}>
            {/* Header */}
            <header style={{
                height: '80px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 5%',
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(0,0,0,0.06)',
                position: 'sticky',
                top: 0,
                zIndex: 10
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <GeoBusLogo size={36} />
                    <span style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: '1.5rem',
                        fontWeight: 800,
                        color: '#C5A059',
                    }}>GeoBus</span>
                </div>
                
                <Link to="/" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px', 
                    color: '#6B7280', 
                    textDecoration: 'none', 
                    fontSize: '0.9rem', 
                    fontWeight: 600,
                    transition: 'color 0.2s',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid rgba(0,0,0,0.06)',
                    background: 'white'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#C5A059'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#6B7280'}
                >
                    <ArrowLeft size={16} /> Retour à l'accueil
                </Link>
            </header>

            <main style={{
                maxWidth: '1200px',
                margin: '60px auto 0',
                padding: '0 24px',
                display: 'grid',
                gridTemplateColumns: '1fr 1.2fr',
                gap: '48px',
                alignItems: 'start',
                position: 'relative'
            }}>
                
                {/* SUCCESS SCREEN OVERLAY */}
                {isSuccess && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(253, 252, 249, 0.98)',
                        zIndex: 100,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        padding: '40px',
                        borderRadius: '24px',
                        boxShadow: '0 20px 80px rgba(197, 160, 89, 0.15)',
                        animation: 'fadeUp 0.6s ease'
                    }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            backgroundColor: 'rgba(53, 94, 59, 0.1)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#355E3B',
                            marginBottom: '32px',
                            boxShadow: '0 0 30px rgba(53, 94, 59, 0.2)'
                        }}>
                            <CheckCircle2 size={56} />
                        </div>
                        
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 16px',
                            backgroundColor: '#F7D08A',
                            color: '#1A1A1A',
                            borderRadius: '50px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            letterSpacing: '1px',
                            marginBottom: '16px',
                            textTransform: 'uppercase'
                        }}>
                            <Sparkles size={14} />
                            <span>Abonnement Elite Activé</span>
                        </div>

                        <h2 style={{ 
                            fontFamily: "'Playfair Display', serif", 
                            fontSize: '2.5rem', 
                            color: '#1A1A1A', 
                            marginBottom: '16px' 
                        }}>
                            Merci pour votre confiance !
                        </h2>
                        
                        <p style={{ 
                            color: '#4B5563', 
                            fontSize: '1.1rem', 
                            maxWidth: '550px', 
                            lineHeight: 1.6,
                            marginBottom: '40px' 
                        }}>
                            Votre paiement pour l'offre <strong>{currentPlan.name}</strong> a été traité avec succès. 
                            Un email de confirmation contenant votre facture a été envoyé à votre adresse de messagerie.
                        </p>

                        <div style={{ display: 'flex', gap: '16px' }}>
                            <button onClick={() => navigate('/dashboard')} style={{
                                background: 'linear-gradient(135deg, #C5A059, #F7D08A)',
                                color: 'white',
                                padding: '16px 36px',
                                border: 'none',
                                borderRadius: '12px',
                                fontWeight: 700,
                                fontSize: '0.95rem',
                                textTransform: 'uppercase',
                                cursor: 'pointer',
                                boxShadow: '0 8px 25px rgba(197,160,89,0.3)',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                Accéder au Tableau de Bord
                            </button>
                            
                            <Link to="/" style={{
                                border: '1px solid #C5A059',
                                color: '#C5A059',
                                background: 'white',
                                padding: '16px 36px',
                                textDecoration: 'none',
                                borderRadius: '12px',
                                fontWeight: 700,
                                fontSize: '0.95rem',
                                textTransform: 'uppercase',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(197, 160, 89, 0.05)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                            >
                                Page d'accueil
                            </Link>
                        </div>
                    </div>
                )}

                {/* LEFT SIDE: PLAN SUMMARY */}
                <div style={{
                    backgroundColor: 'white',
                    border: '1px solid rgba(0,0,0,0.06)',
                    borderRadius: '24px',
                    padding: '40px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '32px'
                }}>
                    <div>
                        <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 700, 
                            color: '#C5A059', 
                            textTransform: 'uppercase', 
                            letterSpacing: '1.5px',
                            display: 'block',
                            marginBottom: '8px'
                        }}>Votre Sélection</span>
                        <h2 style={{ 
                            fontFamily: "'Playfair Display', serif", 
                            fontSize: '2rem', 
                            margin: 0,
                            color: '#1A1A1A'
                        }}>{currentPlan.name}</h2>
                        <p style={{ color: '#6B7280', fontSize: '0.9rem', marginTop: '8px', lineHeight: 1.5 }}>
                            {currentPlan.desc}
                        </p>
                    </div>

                    <div style={{
                        padding: '24px',
                        backgroundColor: '#FDFCF9',
                        borderRadius: '16px',
                        border: '1px dashed #C5A059',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: '#6B7280', fontWeight: 600 }}>Total à payer</span>
                            <span style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>Facturation récurrente mensuelle</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                            <span style={{ fontSize: '2.2rem', fontWeight: 900, color: '#1A1A1A' }}>{currentPlan.price}</span>
                            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#C5A059' }}>{currentPlan.currency}</span>
                            <span style={{ fontSize: '0.85rem', color: '#6B7280', marginLeft: '2px' }}>/{currentPlan.period}</span>
                        </div>
                    </div>

                    <div>
                        <h4 style={{ 
                            fontWeight: 700, 
                            fontSize: '0.85rem', 
                            textTransform: 'uppercase', 
                            letterSpacing: '1px', 
                            color: '#4B5563',
                            marginBottom: '16px' 
                        }}>Fonctionnalités incluses</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {currentPlan.features.map(feat => (
                                <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.9rem', color: '#4B5563' }}>
                                    <CheckCircle2 size={16} color="#355E3B" style={{ flexShrink: 0 }} /> 
                                    <span>{feat}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <hr style={{ border: 0, borderTop: '1px solid rgba(0,0,0,0.06)', margin: '8px 0' }} />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(53, 94, 59, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#355E3B', flexShrink: 0 }}>
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>Sécurité SSL Certifiée</h5>
                                <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#6B7280' }}>Vos transactions sont cryptées et sécurisées à 100%.</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(197, 160, 89, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C5A059', flexShrink: 0 }}>
                                <Zap size={20} />
                            </div>
                            <div>
                                <h5 style={{ margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>Activation Immédiate</h5>
                                <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#6B7280' }}>Votre flotte est déployée et active dès validation.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE: PAYMENT METHOD & FORM */}
                <div style={{
                    backgroundColor: 'white',
                    border: '1px solid rgba(0,0,0,0.06)',
                    borderRadius: '24px',
                    padding: '40px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '40px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    
                    {/* Form Submission overlay spinner */}
                    {isSubmitting && (
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            zIndex: 10,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '20px'
                        }}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                border: '4px solid rgba(197, 160, 89, 0.1)',
                                borderTop: '4px solid #C5A059',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite'
                            }} />
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#C5A059', letterSpacing: '0.5px' }}>
                                Traitement sécurisé du paiement... {progress}%
                            </div>
                            <style>{`
                                @keyframes spin {
                                    0% { transform: rotate(0deg); }
                                    100% { transform: rotate(360deg); }
                                }
                            `}</style>
                        </div>
                    )}

                    {/* INTERACTIVE CREDIT CARD DISPLAY */}
                    <div style={{
                        perspective: '1000px',
                        width: '100%',
                        height: '210px',
                        display: 'flex',
                        justifyContent: 'center'
                    }}>
                        <div style={{
                            width: '100%',
                            maxWidth: '350px',
                            height: '100%',
                            position: 'relative',
                            transformStyle: 'preserve-3d',
                            transition: 'transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            transform: isFlipped ? 'rotateY(180deg)' : 'none',
                            cursor: 'pointer'
                        }}
                        onClick={() => setIsFlipped(!isFlipped)}
                        >
                            {/* FRONT SIDE */}
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                backfaceVisibility: 'hidden',
                                background: 'linear-gradient(135deg, #1A1A1A 0%, #3A3A3A 100%)',
                                borderRadius: '16px',
                                padding: '24px',
                                color: 'white',
                                boxShadow: '0 15px 35px rgba(0,0,0,0.25)',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                border: '1px solid rgba(255,255,255,0.1)'
                            }}>
                                {/* Gold Foil Chip & Logo */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{
                                        width: '44px',
                                        height: '34px',
                                        background: 'linear-gradient(135deg, #C5A059 0%, #F7D08A 100%)',
                                        borderRadius: '6px',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4)'
                                    }}>
                                        <div style={{ position: 'absolute', width: '100%', height: '1px', background: 'rgba(0,0,0,0.15)', top: '30%' }}></div>
                                        <div style={{ position: 'absolute', width: '100%', height: '1px', background: 'rgba(0,0,0,0.15)', top: '60%' }}></div>
                                        <div style={{ position: 'absolute', height: '100%', width: '1px', background: 'rgba(0,0,0,0.15)', left: '33%' }}></div>
                                        <div style={{ position: 'absolute', height: '100%', width: '1px', background: 'rgba(0,0,0,0.15)', left: '66%' }}></div>
                                    </div>
                                    
                                    {getCardType() === 'visa' && (
                                        <span style={{ fontSize: '1.5rem', fontWeight: '900', fontStyle: 'italic', color: '#fff' }}>VISA</span>
                                    )}
                                    {getCardType() === 'mastercard' && (
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <div style={{ width: '22px', height: '22px', backgroundColor: '#EB001B', borderRadius: '50%', marginRight: '-8px' }}></div>
                                            <div style={{ width: '22px', height: '22px', backgroundColor: '#F79E1B', borderRadius: '50%', opacity: 0.85 }}></div>
                                        </div>
                                    )}
                                    {getCardType() === 'generic' && (
                                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>Carte Bancaire</span>
                                    )}
                                </div>

                                {/* Card Number */}
                                <div style={{
                                    fontSize: '1.3rem',
                                    fontWeight: 600,
                                    letterSpacing: '2.5px',
                                    textAlign: 'center',
                                    margin: '18px 0 10px',
                                    fontFamily: 'monospace',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                                }}>
                                    {cardNumber || '•••• •••• •••• ••••'}
                                </div>

                                {/* Holder name & Expiry */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                    <div style={{ textAlign: 'left' }}>
                                        <span style={{ display: 'block', fontSize: '0.65rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px' }}>Titulaire</span>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', display: 'block', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {cardHolder || 'Prénom Nom'}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{ display: 'block', fontSize: '0.65rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px' }}>Expire</span>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 600, fontFamily: 'monospace' }}>
                                            {expiry || 'MM/AA'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* BACK SIDE */}
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                backfaceVisibility: 'hidden',
                                background: 'linear-gradient(135deg, #2A2A2A 0%, #151515 100%)',
                                borderRadius: '16px',
                                padding: '24px 0',
                                color: 'white',
                                boxShadow: '0 15px 35px rgba(0,0,0,0.25)',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                transform: 'rotateY(180deg)',
                                border: '1px solid rgba(255,255,255,0.1)'
                            }}>
                                {/* Black Magnetic Strip */}
                                <div style={{
                                    width: '100%',
                                    height: '40px',
                                    backgroundColor: '#000',
                                    marginTop: '8px'
                                }}></div>

                                {/* Signature bar & CVV */}
                                <div style={{ padding: '0 24px', textAlign: 'right' }}>
                                    <span style={{ display: 'block', fontSize: '0.65rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>CVV / CVC</span>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        gap: '10px'
                                    }}>
                                        <div style={{
                                            width: '140px',
                                            height: '32px',
                                            backgroundColor: 'rgba(255,255,255,0.85)',
                                            borderRadius: '4px',
                                            backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 2px, transparent 2px, transparent 10px)'
                                        }}></div>
                                        <div style={{
                                            height: '32px',
                                            width: '50px',
                                            backgroundColor: '#C5A059',
                                            color: 'white',
                                            borderRadius: '4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700,
                                            fontFamily: 'monospace',
                                            fontSize: '1rem',
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                                        }}>
                                            {cvv || '•••'}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ padding: '0 24px', fontSize: '0.55rem', color: '#9CA3AF', textAlign: 'left', lineHeight: 1.4 }}>
                                    Cette carte est nominative. L'utilisation frauduleuse de cette carte est passible de sanctions conformément aux conditions d'utilisation de GeoBus Elite.
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PAYMENT DETAILS FORM */}
                    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        {/* Card Holder Input */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Nom du titulaire de la carte
                            </label>
                            <div style={{ position: 'relative' }}>
                                <User size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                <input
                                    type="text"
                                    placeholder="Ex. Mohamed Ben Ali"
                                    value={cardHolder}
                                    onChange={(e) => {
                                        setCardHolder(e.target.value);
                                        if (errors.cardHolder) {
                                            setErrors(prev => ({ ...prev, cardHolder: null }));
                                        }
                                    }}
                                    onFocus={() => setIsFlipped(false)}
                                    style={{
                                        width: '100%',
                                        padding: '14px 14px 14px 44px',
                                        borderRadius: '10px',
                                        border: errors.cardHolder ? '1.5px solid #9B2226' : '1px solid rgba(0,0,0,0.12)',
                                        outline: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.2s',
                                        backgroundColor: '#FCFAF7'
                                    }}
                                    onFocusCapture={(e) => {
                                        if (!errors.cardHolder) {
                                            e.currentTarget.style.border = '1px solid #C5A059';
                                        }
                                        e.currentTarget.style.boxShadow = '0 0 10px rgba(197,160,89,0.15)';
                                        e.currentTarget.style.backgroundColor = 'white';
                                    }}
                                    onBlurCapture={(e) => {
                                        if (!errors.cardHolder) {
                                            e.currentTarget.style.border = '1px solid rgba(0,0,0,0.12)';
                                        }
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.backgroundColor = '#FCFAF7';
                                    }}
                                />
                            </div>
                            {errors.cardHolder && (
                                <span style={{ color: '#9B2226', fontSize: '0.75rem', fontWeight: 600, marginTop: '2px', display: 'block' }}>
                                    ⚠️ {errors.cardHolder}
                                </span>
                            )}
                        </div>

                        {/* Card Number Input */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Numéro de carte bancaire
                            </label>
                            <div style={{ position: 'relative' }}>
                                <CreditCard size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                <input
                                    type="text"
                                    placeholder="0000 0000 0000 0000"
                                    value={cardNumber}
                                    onChange={handleCardNumberChange}
                                    onFocus={() => setIsFlipped(false)}
                                    style={{
                                        width: '100%',
                                        padding: '14px 14px 14px 44px',
                                        borderRadius: '10px',
                                        border: errors.cardNumber ? '1.5px solid #9B2226' : '1px solid rgba(0,0,0,0.12)',
                                        outline: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.2s',
                                        backgroundColor: '#FCFAF7',
                                        fontFamily: 'monospace',
                                        letterSpacing: '1px'
                                    }}
                                    onFocusCapture={(e) => {
                                        if (!errors.cardNumber) {
                                            e.currentTarget.style.border = '1px solid #C5A059';
                                        }
                                        e.currentTarget.style.boxShadow = '0 0 10px rgba(197,160,89,0.15)';
                                        e.currentTarget.style.backgroundColor = 'white';
                                    }}
                                    onBlurCapture={(e) => {
                                        if (!errors.cardNumber) {
                                            e.currentTarget.style.border = '1px solid rgba(0,0,0,0.12)';
                                        }
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.backgroundColor = '#FCFAF7';
                                    }}
                                />
                            </div>
                            {errors.cardNumber && (
                                <span style={{ color: '#9B2226', fontSize: '0.75rem', fontWeight: 600, marginTop: '2px', display: 'block' }}>
                                    ⚠️ {errors.cardNumber}
                                </span>
                            )}
                        </div>

                        {/* Expiry and CVV (Grid) */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {/* Expiry Date */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Expiration (MM/AA)
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <Calendar size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                    <input
                                        type="text"
                                        placeholder="MM/AA"
                                        value={expiry}
                                        onChange={handleExpiryChange}
                                        onFocus={() => setIsFlipped(false)}
                                        style={{
                                            width: '100%',
                                            padding: '14px 14px 14px 44px',
                                            borderRadius: '10px',
                                            border: errors.expiry ? '1.5px solid #9B2226' : '1px solid rgba(0,0,0,0.12)',
                                            outline: 'none',
                                            fontSize: '0.95rem',
                                            transition: 'all 0.2s',
                                            backgroundColor: '#FCFAF7',
                                            fontFamily: 'monospace'
                                        }}
                                        onFocusCapture={(e) => {
                                            if (!errors.expiry) {
                                                e.currentTarget.style.border = '1px solid #C5A059';
                                            }
                                            e.currentTarget.style.boxShadow = '0 0 10px rgba(197,160,89,0.15)';
                                            e.currentTarget.style.backgroundColor = 'white';
                                        }}
                                        onBlurCapture={(e) => {
                                            if (!errors.expiry) {
                                                e.currentTarget.style.border = '1px solid rgba(0,0,0,0.12)';
                                            }
                                            e.currentTarget.style.boxShadow = 'none';
                                            e.currentTarget.style.backgroundColor = '#FCFAF7';
                                        }}
                                    />
                                </div>
                                {errors.expiry && (
                                    <span style={{ color: '#9B2226', fontSize: '0.75rem', fontWeight: 600, marginTop: '2px', display: 'block' }}>
                                        ⚠️ {errors.expiry}
                                    </span>
                                )}
                            </div>

                            {/* CVV */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Code CVV / CVC
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                    <input
                                        type="password"
                                        placeholder="123"
                                        value={cvv}
                                        onChange={handleCvvChange}
                                        onFocus={() => setIsFlipped(true)}
                                        style={{
                                            width: '100%',
                                            padding: '14px 14px 14px 44px',
                                            borderRadius: '10px',
                                            border: errors.cvv ? '1.5px solid #9B2226' : '1px solid rgba(0,0,0,0.12)',
                                            outline: 'none',
                                            fontSize: '0.95rem',
                                            transition: 'all 0.2s',
                                            backgroundColor: '#FCFAF7',
                                            fontFamily: 'monospace'
                                        }}
                                        onFocusCapture={(e) => {
                                            if (!errors.cvv) {
                                                e.currentTarget.style.border = '1px solid #C5A059';
                                            }
                                            e.currentTarget.style.boxShadow = '0 0 10px rgba(197,160,89,0.15)';
                                            e.currentTarget.style.backgroundColor = 'white';
                                        }}
                                        onBlurCapture={(e) => {
                                            if (!errors.cvv) {
                                                e.currentTarget.style.border = '1px solid rgba(0,0,0,0.12)';
                                            }
                                            e.currentTarget.style.boxShadow = 'none';
                                            e.currentTarget.style.backgroundColor = '#FCFAF7';
                                        }}
                                    />
                                </div>
                                {errors.cvv && (
                                    <span style={{ color: '#9B2226', fontSize: '0.75rem', fontWeight: 600, marginTop: '2px', display: 'block' }}>
                                        ⚠️ {errors.cvv}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            style={{
                                background: 'linear-gradient(135deg, #1A1A1A 0%, #3A3A3A 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '16px',
                                borderRadius: '12px',
                                fontSize: '0.95rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '10px',
                                marginTop: '12px',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 12px 25px rgba(0,0,0,0.18)';
                                e.currentTarget.style.background = 'linear-gradient(135deg, #C5A059 0%, #F7D08A 100%)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)';
                                e.currentTarget.style.background = 'linear-gradient(135deg, #1A1A1A 0%, #3A3A3A 100%)';
                            }}
                        >
                            <Lock size={18} /> Confirmer le Paiement ({currentPlan.price} DT)
                        </button>
                    </form>

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: '#9CA3AF', fontSize: '0.8rem' }}>
                        <Lock size={14} /> Transactions cryptées 256-bit AES
                    </div>
                </div>

            </main>
        </div>
    );
}
