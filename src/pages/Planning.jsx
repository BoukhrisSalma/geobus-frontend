import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Calendar as CalendarIcon,
    Clock,
    Bus,
    User,
    Plus,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    X,
    ArrowRight,
    CalendarDays,
    Loader2,
    Trash2
} from 'lucide-react';
import busService from '../services/bus.service';
import conducteurService from '../services/conducteur.service';
import planningService from '../services/planning.service';

const Planning = () => {
    const { t } = useTranslation();
    const { searchQuery = '' } = useOutletContext() || {};
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null });
    const [viewMode, setViewMode] = useState('semaine'); // 'semaine' | 'mois'
    const [currentDate, setCurrentDate] = useState(new Date()); // Date réelle dynamique

    const goToPrev = () => setCurrentDate(prev => {
        const d = new Date(prev);
        if (viewMode === 'semaine') d.setDate(d.getDate() - 7);
        else d.setMonth(d.getMonth() - 1);
        return d;
    });
    const goToNext = () => setCurrentDate(prev => {
        const d = new Date(prev);
        if (viewMode === 'semaine') d.setDate(d.getDate() + 7);
        else d.setMonth(d.getMonth() + 1);
        return d;
    });

    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const calendarTitle = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

    // Pour la vue Semaine : calcule les 7 jours de la semaine courante
    const getWeekDays = () => {
        const start = new Date(currentDate);
        const day = start.getDay() || 7; // 1=Lundi...7=Dimanche
        start.setDate(start.getDate() - day + 1); // Lundi de la semaine
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            return d;
        });
    };
    const weekDays = getWeekDays();

    const [assignments, setAssignments] = useState([]);
    const [buses, setBuses] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [linesList] = useState(['Ligne 12 (Marsa - Tunis)', 'Ligne 05 (Ariana - Centre)', 'Ligne 20 (Ezzahra - Tunis)', 'Ligne 07 (Bardo - Centre)']);

    const [formData, setFormData] = useState({
        bus: '',
        driver: '',
        line: '',
        startTime: '',
        endTime: '',
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [busList, driverList, trajetList] = await Promise.all([
                busService.getBuses(),
                conducteurService.getConducteurs(),
                planningService.getTrajets()
            ]);

            setBuses(busList.map(b => ({ id: b.id_bus, label: `Bus #${b.id_bus} (${b.immatriculation})` })));
            setDrivers(driverList.map(d => ({ id: d.id_conducteur, label: `${d.prenom} ${d.nom}` })));

            const demoAssignments = [
                {
                    id: 'demo-1',
                    bus: 'Bus 04',
                    driver: 'Conducteur Demo',
                    line: 'Ligne 1',
                    time: '08:00 → 10:00',
                    status: 'Planifié',
                    date: 4, // Monday May 4, 2026
                    month: 4,
                    year: 2026
                },
                {
                    id: 'demo-2',
                    bus: 'Bus 02',
                    driver: 'Conducteur Demo',
                    line: 'Ligne 3',
                    time: '14:00 → 16:30',
                    status: 'Planifié',
                    date: 6, // Wednesday May 6, 2026
                    month: 4,
                    year: 2026
                },
                {
                    id: 'demo-3',
                    bus: 'Bus 01',
                    driver: 'Ahmed Ben Ali',
                    line: 'Ligne 2',
                    time: '11:00 → 12:00',
                    status: 'Planifié',
                    date: 7, // Today Thursday May 7, 2026
                    month: 4,
                    year: 2026
                }
            ];

            const dbAssignments = trajetList.map(t => {
                const depDate = new Date(t.heure_depart_prevue);
                const arrDate = t.heure_arrivee_prevue ? new Date(t.heure_arrivee_prevue) : null;
                // Mappage des statuts pour la signalétique visuelle
                let labelStatus = 'Planifié';
                if (t.statut === 'en_attente') labelStatus = 'En attente';
                if (t.statut === 'urgent') labelStatus = 'Urgent';
                if (t.statut === 'en_cours') labelStatus = 'En cours';
                if (t.statut === 'termine') labelStatus = 'Terminé';

                return {
                    id: t.id_trajet,
                    bus: t.bus_plate || `Bus #${t.id_bus}`,
                    driver: `${t.driver_prenom || ''} ${t.driver_nom || ''}`.trim() || `Conducteur #${t.id_conducteur}`,
                    line: t.nom_ligne,
                    time: `${depDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}${arrDate ? ' → ' + arrDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}`,
                    status: labelStatus,
                    date: depDate.getDate(),
                    month: depDate.getMonth(),
                    year: depDate.getFullYear()
                };
            });

            setAssignments([...demoAssignments, ...dbAssignments]);
        } catch (error) {
            console.error("Error fetching planning data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredAssignments = assignments.filter(asg =>
        asg.bus.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asg.driver.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asg.line.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddAssignment = async (e) => {
        e.preventDefault();
        try {
            const trajetData = {
                nom_ligne: formData.line,
                id_bus: formData.bus,
                id_conducteur: formData.driver,
                heure_depart_prevue: formData.startTime.replace('T', ' '),
                heure_arrivee_prevue: formData.endTime.replace('T', ' '),
                statut: 'planifie'
            };

            await planningService.createTrajet(trajetData);
            fetchData();
            setShowModal(false);
            setFormData({ bus: '', driver: '', line: '', startTime: '', endTime: '' });
        } catch (error) {
            console.error("Error creating assignment:", error);
            alert("Erreur lors de la création.");
        }
    };

    const handleDelete = (id) => {
        setDeleteConfirm({ show: true, id });
    };

    const confirmDelete = async () => {
        try {
            await planningService.deleteTrajet(deleteConfirm.id);
            fetchData();
            setDeleteConfirm({ show: false, id: null });
        } catch (error) {
            console.error("Error deleting assignment:", error);
            setDeleteConfirm({ show: false, id: null });
        }
    };

    if (loading && assignments.length === 0) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', color: 'var(--primary)' }}>
                <Loader2 size={48} className="animate-spin" />
            </div>
        );
    }

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative' }}>

            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '4px' }}>Planification & Ordonnancement</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Coordination temps-réel des ressources et des itinéraires.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)} style={{ padding: '12px 24px', borderRadius: '14px' }}>
                    <Plus size={20} /> Nouvelle Affectation
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px' }}>

                {/* ────── MAIN CALENDAR VIEW ────── */}
                <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
                    <div style={{ padding: '24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <CalendarDays size={20} color="var(--primary)" />
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-title)' }}>{calendarTitle}</h3>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button className="btn" onClick={goToPrev} style={{ padding: '8px', background: 'var(--border-light)', borderRadius: '10px' }}><ChevronLeft size={18} /></button>
                                <button className="btn" onClick={goToNext} style={{ padding: '8px', background: 'var(--border-light)', borderRadius: '10px' }}><ChevronRight size={18} /></button>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', background: 'var(--border-light)', padding: '4px', borderRadius: '12px' }}>
                            <button className="btn" onClick={() => setViewMode('semaine')} style={{ padding: '6px 16px', background: viewMode === 'semaine' ? 'var(--primary)' : 'transparent', color: viewMode === 'semaine' ? 'white' : 'var(--text-muted)', fontSize: '0.8rem', borderRadius: '8px', border: 'none', transition: '0.2s' }}>Semaine</button>
                            <button className="btn" onClick={() => setViewMode('mois')} style={{ padding: '6px 16px', background: viewMode === 'mois' ? 'var(--primary)' : 'transparent', color: viewMode === 'mois' ? 'white' : 'var(--text-muted)', fontSize: '0.8rem', borderRadius: '8px', border: 'none', transition: '0.2s' }}>Mois</button>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', borderBottom: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.01)' }}>
                        {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map((day, idx) => {
                            const isWeekend = idx > 4;
                            return (
                                <div key={day} style={{ 
                                    padding: '14px 4px', 
                                    fontSize: '0.6rem', 
                                    fontWeight: 800, 
                                    color: isWeekend ? 'var(--primary)' : 'var(--text-main)', 
                                    textTransform: 'uppercase', 
                                    letterSpacing: '0.5px',
                                    background: isWeekend ? 'rgba(197, 160, 89, 0.05)' : 'transparent',
                                    borderRight: idx < 6 ? '1px solid var(--border-light)' : 'none',
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {day}
                                </div>
                            );
                        })}
                    </div>

                    {/* Calendar Grid — dynamique selon la vue */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridAutoRows: 'minmax(120px, auto)' }}>
                        {(viewMode === 'mois'
                            ? [...Array(daysInMonth)].map((_, i) => ({ dayNum: i + 1, date: new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1) }))
                            : weekDays.map(d => ({ dayNum: d.getDate(), date: d }))
                        ).map(({ dayNum, date }) => {
                            const dayAssignments = assignments.filter(a =>
                                a.date === date.getDate() &&
                                a.month === date.getMonth() &&
                                a.year === date.getFullYear()
                            );
                            const today = new Date();
                            const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();

                            return (
                                <div key={date.toISOString()} style={{
                                    padding: '12px',
                                    borderRight: '1px solid var(--border-light)',
                                    borderBottom: '1px solid var(--border-light)',
                                    position: 'relative',
                                    backgroundColor: isToday ? 'rgba(197, 160, 89, 0.08)' : (date.getDay() === 0 || date.getDay() === 6 ? 'rgba(0,0,0,0.02)' : 'transparent'),
                                    transition: '0.2s'
                                }}>
                                    <span style={{
                                        fontSize: '0.9rem',
                                        color: isToday ? 'var(--primary)' : 'var(--text-main)',
                                        fontWeight: isToday ? 800 : 500,
                                        display: 'block',
                                        marginBottom: '10px'
                                    }}>
                                        {dayNum}
                                        {isToday && <span style={{ marginLeft: '6px', fontSize: '0.6rem', background: 'var(--primary)', color: 'white', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>Aujourd'hui</span>}
                                    </span>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {dayAssignments.length > 0 ? dayAssignments.map(asg => {
                                            const statusColors = {
                                                'Planifié': { bg: 'rgba(34, 197, 94, 0.1)', text: '#166534', border: '#22c55e' },
                                                'En attente': { bg: 'rgba(197, 160, 89, 0.1)', text: '#854d0e', border: '#c5a059' },
                                                'Urgent': { bg: 'rgba(239, 68, 68, 0.1)', text: '#991b1b', border: '#ef4444' },
                                                'En cours': { bg: 'rgba(56, 189, 248, 0.1)', text: '#075985', border: '#38bdf8' },
                                                'Terminé': { bg: '#f8fafc', text: '#64748b', border: '#cbd5e1' }
                                            };
                                            const style = statusColors[asg.status] || statusColors['Planifié'];

                                            return (
                                                <div key={asg.id} style={{
                                                    padding: '8px 10px',
                                                    background: style.bg,
                                                    borderLeft: `3px solid ${style.border}`,
                                                    borderRadius: '10px',
                                                    fontSize: '0.68rem',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                                    border: '1px solid var(--border-light)',
                                                    position: 'relative',
                                                    animation: 'scaleIn 0.3s ease-out'
                                                }}>
                                                    <p style={{ fontWeight: 800, color: style.text, marginBottom: '6px', fontSize: '0.75rem' }}>{asg.time} • {asg.line.split(' (')[0]}</p>
                                                    
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                                                            <Bus size={10} color="var(--primary)" />
                                                            <span style={{ fontWeight: 600 }}>{asg.bus}</span>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                                                            <User size={10} color="var(--primary)" />
                                                            <span style={{ opacity: 0.8 }}>{asg.driver.split(' ')[0]}</span>
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleDelete(asg.id); }}
                                                        style={{ position: 'absolute', top: '6px', right: '6px', background: 'none', border: 'none', color: 'var(--danger)', opacity: 0.2, cursor: 'pointer', transition: '0.2s' }}
                                                        onMouseEnter={(e) => e.target.style.opacity = 1}
                                                        onMouseLeave={(e) => e.target.style.opacity = 0.2}
                                                    ><Trash2 size={12} /></button>
                                                </div>
                                            );
                                        }) : (
                                            <div style={{ textAlign: 'center', padding: '10px 0', opacity: 0.2 }}>
                                                <Clock size={16} style={{ margin: '0 auto 4px' }} />
                                                <p style={{ fontSize: '0.55rem', fontWeight: 700 }}>Libre</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ────── RIGHT SIDEBAR: DAILY FOCUS ────── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    <div className="glass-card" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '1px' }}>Agenda du Jour</h4>
                            <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>
                                {assignments.filter(a => 
                                    a.date === currentDate.getDate() && 
                                    a.month === currentDate.getMonth() && 
                                    a.year === currentDate.getFullYear()
                                ).length} Mission{assignments.filter(a => a.date === currentDate.getDate() && a.month === currentDate.getMonth() && a.year === currentDate.getFullYear()).length > 1 ? 's' : ''}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {assignments.filter(a => 
                                a.date === currentDate.getDate() && 
                                a.month === currentDate.getMonth() && 
                                a.year === currentDate.getFullYear()
                            ).sort((a, b) => a.time.localeCompare(b.time)).map(task => (
                                <div key={task.id} className="live-item-hover" style={{
                                    padding: '18px',
                                    borderRadius: '18px',
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border-medium)',
                                    transition: '0.3s'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Clock size={16} />
                                            </div>
                                            <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>{task.time}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem', padding: '4px 10px', borderRadius: '20px', background: task.status === 'En cours' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(34, 197, 94, 0.1)', color: task.status === 'En cours' ? 'var(--accent)' : 'var(--success)', fontWeight: 800 }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }}></div>
                                            {task.status}
                                        </div>
                                    </div>

                                    <p style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '10px', color: 'var(--text-main)' }}>{task.line}</p>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            <Bus size={14} color="var(--primary)" />
                                            <span>{task.bus}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            <User size={14} color="var(--primary)" />
                                            <span>{task.driver.split(' ')[0]}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {assignments.filter(a => 
                                a.date === currentDate.getDate() && 
                                a.month === currentDate.getMonth() && 
                                a.year === currentDate.getFullYear()
                            ).length === 0 && (
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>Aucune mission pour cette date.</p>
                            )}
                        </div>
                    </div>

                    {/* Stats / Availability Panel */}
                    <div className="glass-card" style={{
                        padding: '24px',
                        background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.1), rgba(56, 189, 248, 0.05))',
                        border: '1px solid rgba(20, 184, 166, 0.2)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <CheckCircle2 size={24} />
                            </div>
                            <div>
                                <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Capacité Opérationnelle</h4>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mise à jour en direct</p>
                            </div>
                        </div>

                        <div style={{ marginBottom: '14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.8rem' }}>
                                <span style={{ fontWeight: 600 }}>Taux d'affectation</span>
                                <span style={{ color: 'var(--primary)', fontWeight: 800 }}>80%</span>
                            </div>
                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `80%`, height: '100%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)' }}></div>
                            </div>
                        </div>

                        <p style={{ fontSize: '0.75rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                            Actuellement <strong>4 bus</strong> et <strong>5 conducteurs</strong> configurés. Taux = bus affectés / bus total.
                        </p>
                    </div>
                </div>
            </div>

            {/* ────── CUSTOM CONFIRM MODAL ────── */}
            {deleteConfirm.show && (
                <div style={{
                    position: 'fixed', inset: 0,
                    background: 'rgba(5, 8, 22, 0.4)', backdropFilter: 'blur(10px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 11000
                }}>
                    <div className="glass-card" style={{
                        width: '400px', padding: '32px', textAlign: 'center',
                        border: '1px solid var(--border-medium)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}>
                        <div style={{
                            width: '64px', height: '64px', borderRadius: '50%',
                            background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 20px'
                        }}>
                            <Trash2 size={32} />
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.4rem', marginBottom: '12px' }}>Supprimer ?</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '0.95rem', lineHeight: '1.5' }}>
                            Voulez-vous vraiment supprimer cette affectation ? Cette action est irréversible.
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                className="btn"
                                onClick={() => setDeleteConfirm({ show: false, id: null })}
                                style={{ flex: 1, background: 'var(--bg-sidebar)', color: 'var(--text-main)', border: '1px solid var(--border-light)' }}
                            >
                                Annuler
                            </button>
                            <button
                                className="btn"
                                onClick={confirmDelete}
                                style={{ flex: 1, background: 'var(--danger)', color: 'white' }}
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ────── AFFECTATION MODAL (OVERLAY) ────── */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(5, 8, 22, 0.85)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000
                }}>
                    <div className="glass-card fade-in-up" style={{ width: '500px', padding: '32px', position: 'relative', border: '1px solid var(--border-medium)' }}>
                        <button
                            onClick={() => setShowModal(false)}
                            style={{ position: 'absolute', top: '24px', right: '24px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                        >
                            <X size={24} />
                        </button>

                        <div style={{ marginBottom: '28px' }}>
                            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>Nouvelle Affectation</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configurez une nouvelle rotation de bus pour le réseau.</p>
                        </div>

                        <form onSubmit={handleAddAssignment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>Nom de Ligne</label>
                                <select
                                    className="input"
                                    required
                                    value={formData.line}
                                    onChange={(e) => setFormData({ ...formData, line: e.target.value })}
                                    style={{ background: 'var(--bg-main)', border: '1px solid var(--border-medium)' }}
                                >
                                    <option value="">Choisir un itinéraire...</option>
                                    {linesList.map(l => <option key={l} value={l}>{l}</option>)}
                                </select>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>Véhicule (Bus)</label>
                                    <select
                                        className="input"
                                        required
                                        value={formData.bus}
                                        onChange={(e) => setFormData({ ...formData, bus: e.target.value })}
                                        style={{ background: 'var(--bg-main)', border: '1px solid var(--border-medium)' }}
                                    >
                                        <option value="">Sélectionner...</option>
                                        {buses.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
                                    </select>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>Chauffeur</label>
                                    <select
                                        className="input"
                                        required
                                        value={formData.driver}
                                        onChange={(e) => setFormData({ ...formData, driver: e.target.value })}
                                        style={{ background: 'var(--bg-main)', border: '1px solid var(--border-medium)' }}
                                    >
                                        <option value="">Sélectionner...</option>
                                        {drivers.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>Heure de Départ</label>
                                    <div style={{ position: 'relative' }}>
                                        <Clock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input
                                            type="datetime-local"
                                            className="input"
                                            required
                                            value={formData.startTime}
                                            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                            style={{ paddingLeft: '44px', background: 'var(--bg-main)', border: '1px solid var(--border-medium)' }}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>Heure d'Arrivée Prévue *</label>
                                    <div style={{ position: 'relative' }}>
                                        <Clock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input
                                            type="datetime-local"
                                            className="input"
                                            required
                                            value={formData.endTime}
                                            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                            style={{ paddingLeft: '44px', background: 'var(--bg-main)', border: '1px solid var(--border-medium)' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>Statut</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontWeight: 800, fontSize: '0.85rem', background: 'rgba(34, 197, 94, 0.1)', padding: '8px 14px', borderRadius: '10px', width: 'fit-content' }}>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }}></div>
                                        Planifié
                                    </div>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '4px' }}>Défini automatiquement à la création.</span>
                                </div>
                            </div>

                            <div style={{ marginTop: '12px', padding: '16px', borderRadius: '12px', background: 'rgba(20, 184, 166, 0.05)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <CheckCircle2 size={20} color="var(--primary)" />
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                                    Le conducteur recevra un email de confirmation avec son planning (date, heure, ligne assignée).
                                </p>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn"
                                    style={{ flex: 1, padding: '14px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--border-medium)' }}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    style={{ flex: 1, padding: '14px', fontWeight: 700 }}
                                >
                                    Confirmer l'Affectation
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Planning;
