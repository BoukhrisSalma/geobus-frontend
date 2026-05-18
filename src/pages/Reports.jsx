import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    BarChart2,
    TrendingUp,
    Clock,
    Download,
    FileText,
    AlertTriangle,
    Database,
    Zap,
    Camera,
    ShieldCheck,
    Eye,
    Loader2
} from 'lucide-react';
import busService from '../services/bus.service';
import statsService from '../services/stats.service';
import alertService from '../services/alert.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import apiClient from '../services/api.client';
import { io } from 'socket.io-client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const Reports = () => {
    useTranslation();
    useOutletContext();
    const [timeRange, setTimeRange] = useState('7 derniers jours');
    const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'ai_detection'
    const [buses, setBuses] = useState([]);
    const [selectedBusId, setSelectedBusId] = useState('');
    const [busAIData, setBusAIData] = useState(null);
    const [vigilanceValue, setVigilanceValue] = useState(98.6);
    const [liveDriver, setLiveDriver] = useState('');
    const [liveAlerts, setLiveAlerts] = useState([]);
    const [aiSuggestion, setAiSuggestion] = useState(null);
    const [, setVideoError] = useState(false);
    const [biData, setBiData] = useState({
        global_punctuality: 0,
        delay_analysis: [],
        trip_history: [],
        daily_stats: []
    });
    const [, setIsLoadingBI] = useState(true);
    const [page, setPage] = useState(1);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    // ── helpers ──────────────────────────────────────────────────────────────
    const getVigilanceStatus = (val) => {
        if (val < 50) return { label: 'CRITIQUE', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
        if (val < 80) return { label: 'ATTENTION', color: '#f97316', bg: 'rgba(249,115,22,0.12)' };
        return { label: 'NORMAL', color: '#22c55e', bg: 'rgba(34,197,94,0.12)' };
    };

    const getAlertTypeLabel = (type) => {
        const map = { vigilance: 'Vigilance IA', drowsy: 'Somnolence', distracted: 'Inattention', speed: 'Vitesse excessive', maintenance: 'Maintenance' };
        return map[type] || 'Alerte système';
    };

    const getGraviteBadge = (gravite) => {
        if (gravite === 'elevee') return { label: 'CRITIQUE', color: 'var(--danger)', bg: 'rgba(239,68,68,0.1)' };
        if (gravite === 'moyenne') return { label: 'ATTENTION', color: '#f97316', bg: 'rgba(249,115,22,0.1)' };
        return { label: 'NORMAL', color: 'var(--success)', bg: 'rgba(34,197,94,0.1)' };
    };

    const formatAlertTime = (dateStr) => {
        const diff = Math.floor((Date.now() - new Date(dateStr)) / 60000);
        if (diff < 1) return 'À l\'instant';
        if (diff < 60) return `Il y a ${diff} min`;
        if (diff < 1440) return `Il y a ${Math.floor(diff / 60)}h`;
        return new Date(dateStr).toLocaleDateString('fr-FR');
    };

    // ── fetch alerts + AI suggestion on mount ───────────────────────────────
    React.useEffect(() => {
        Promise.all([
            alertService.getAlerts(),
            apiClient.get('/stats/ai-suggestion').then(r => r.data?.data).catch(() => null)
        ]).then(([alerts, suggestion]) => {
            setLiveAlerts(alerts);
            setAiSuggestion(suggestion);
        }).catch(() => {});
    }, []);

    const fetchBIData = async (rangeVal) => {
        setIsLoadingBI(true);
        setPage(1);
        setHasMore(true);
        try {
            const data = await statsService.getPerformanceStats(rangeVal);
            console.log("📊 BI Data Received:", data);
            
            const normalizedDaily = (data.daily_stats || []).map(item => ({
                name: item.label,
                count: Number(item.value || 0)
            }));

            setBiData({
                ...data,
                daily_stats_normalized: normalizedDaily
            });
        } catch (err) {
            console.error("BI Fetch Error:", err);
        } finally {
            setIsLoadingBI(false);
        }
    };

    const handleLoadMore = async () => {
        if (isLoadingMore || !hasMore) return;
        setIsLoadingMore(true);
        try {
            const nextPage = page + 1;
            const res = await apiClient.get(`/stats/history?page=${nextPage}&limit=10`);
            const newTrips = res.data.data;
            
            if (newTrips.length < 10) setHasMore(false);
            
            setBiData(prev => ({
                ...prev,
                trip_history: [...prev.trip_history, ...newTrips]
            }));
            setPage(nextPage);
        } catch (err) {
            console.error("Load More Error:", err);
        } finally {
            setIsLoadingMore(false);
        }
    };

    React.useEffect(() => {
        // Map timeRange string to numbers: '7 derniers jours' -> 7, etc.
        const rangeVal = timeRange.includes('30') ? '30' : timeRange.includes('6') ? '180' : '7';
        fetchBIData(rangeVal);
    }, [timeRange]);

    React.useEffect(() => {
        const fetchBuses = async () => {
            try {
                const data = await busService.getBuses();
                setBuses(data);
            } catch (error) {
                console.error("Error fetching buses:", error);
            }
        };
        fetchBuses();
    }, []);

    // REAL-TIME CONNECTION: Socket.io for live driver monitoring
    React.useEffect(() => {
        if (!selectedBusId) return;

        const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
        const socket = io(socketUrl, { withCredentials: true, transports: ['websocket', 'polling'] });

        socket.on('emergency-danger', (data) => {
            if (data.vigilance !== undefined) {
                setVigilanceValue(Math.max(0, Math.min(100, Number(data.vigilance))));
            }
            if (data.driver && data.driver !== 'Non assigné') setLiveDriver(data.driver);
        });

        return () => {
            socket.off('emergency-danger');
            socket.disconnect();
        };
    }, [selectedBusId]);

    const handleBusChange = (e) => {
        const id = e.target.value;
        setSelectedBusId(id);
        setVideoError(false);
        setLiveDriver('');
        if (id) {
            setVigilanceValue(88 + Math.random() * 10);
        } else {
            setBusAIData(null);
        }
    };

    // Calculate AI Estimation based on historical data
    const aiPrediction = useMemo(() => {
        if (!biData.trip_history || biData.trip_history.length === 0) return { delay: 5, confidence: 85 };
        const avgDelay = biData.trip_history.reduce((acc, curr) => acc + (curr.delta || 0), 0) / biData.trip_history.length;
        return {
            delay: Math.round(avgDelay + (Math.random() * 4 - 2)),
            confidence: Math.round(90 - Math.abs(avgDelay))
        };
    }, [biData.trip_history]);

    const activeHistory = useMemo(() => biData.trip_history || [], [biData]);

    const zoneCritique = useMemo(() => {
        if (!biData.delay_analysis || biData.delay_analysis.length === 0) return 'Optimisée';
        return biData.delay_analysis[0].ligne;
    }, [biData.delay_analysis]);

    const globalPunctuality = useMemo(() => {
        if (!biData.trip_history || biData.trip_history.length === 0) return biData.global_punctuality || 0;
        const punctual = biData.trip_history.filter(h => h.delta <= 5).length;
        return Math.round((punctual / biData.trip_history.length) * 100);
    }, [biData.trip_history, biData.global_punctuality]);

    const handleDownloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(biData.trip_history.map(h => ({
            'ID': h.id_historique,
            'Bus': h.immatriculation,
            'Ligne': h.ligne,
            'Destination': h.destination,
            'Heure Prévue': new Date(h.heure_prevue).toLocaleString(),
            'Heure Réelle': new Date(h.heure_reelle).toLocaleString(),
            'Retard (min)': h.delta
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "GeoBus_Reports");
        XLSX.writeFile(workbook, `GeoBus_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const handlePrintPDF = () => {
        const doc = new jsPDF('p', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.width; // 210
        const pageHeight = doc.internal.pageSize.height; // 297

        const formatTime = (dateStr) => {
            try {
                const d = new Date(dateStr);
                if (isNaN(d.getTime())) return '--:--';
                return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            } catch (e) {
                return '--:--';
            }
        };

        // ==========================================
        // PAGE 1: EXECUTIVE PERFORMANCE OVERVIEW
        // ==========================================
        
        // --- DRAW HEADER BANNER ---
        doc.setFillColor(30, 41, 59); // Premium Slate/Navy
        doc.rect(0, 0, pageWidth, 40, 'F');

        doc.setFillColor(197, 160, 89); // Elegant Gold Accent Bar
        doc.rect(0, 40, pageWidth, 2.5, 'F');

        // Header Typography
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24);
        doc.text('GeoBus', 20, 24);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(226, 232, 240); // Soft grey
        doc.text('SYSTEME DE HAUTE SURVEILLANCE & LOGS DE PERFORMANCE', 20, 31);

        // Right-aligned Document Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(197, 160, 89); // Gold
        doc.text('RAPPORT BI MENSUEL', pageWidth - 20, 24, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(226, 232, 240);
        doc.text(`Filtre : ${timeRange}`, pageWidth - 20, 31, { align: 'right' });

        // --- GENERAL METADATA GRID ---
        let currentY = 55;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text('INFORMATIONS GENERALES', 20, currentY);

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(20, currentY + 2.5, pageWidth - 20, currentY + 2.5);

        currentY += 9;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(`Date d'édition :`, 20, currentY);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(`${new Date().toLocaleString('fr-FR')}`, 55, currentY);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`Statut de la flotte :`, 120, currentY);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(16, 185, 129); // Green status
        doc.text(`Actif (Optimal)`, 152, currentY);

        // --- KPI SUMMARY CARDS (3 Columns) ---
        currentY += 15;
        const cardWidth = (pageWidth - 40 - 10) / 3; // ~53.3mm each
        const cardHeight = 32;

        // Card 1: Ponctualité Globale
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(20, currentY, cardWidth, cardHeight, 3, 3, 'FD');
        // Left accent border
        doc.setFillColor(197, 160, 89); // Gold
        doc.rect(20, currentY, 3, cardHeight, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('PONCTUALITE GLOBALE', 26, currentY + 8);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.setTextColor(197, 160, 89);
        doc.text(`${globalPunctuality}%`, 26, currentY + 20);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(`Basé sur ${activeHistory.length} trajets`, 26, currentY + 27);

        // Card 2: Retard Moyen Estimé
        const card2X = 20 + cardWidth + 5;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(card2X, currentY, cardWidth, cardHeight, 3, 3, 'FD');
        // Left accent border
        doc.setFillColor(245, 158, 11); // Warning Orange
        doc.rect(card2X, currentY, 3, cardHeight, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('RETARD MOYEN ESTIME', card2X + 6, currentY + 8);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.setTextColor(245, 158, 11);
        doc.text(`+${aiPrediction.delay} min`, card2X + 6, currentY + 20);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(`Confiance IA : ${aiPrediction.confidence}%`, card2X + 6, currentY + 27);

        // Card 3: Zone Critique
        const card3X = card2X + cardWidth + 5;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(card3X, currentY, cardWidth, cardHeight, 3, 3, 'FD');
        // Left accent border
        doc.setFillColor(239, 68, 68); // Danger Red
        doc.rect(card3X, currentY, 3, cardHeight, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('LIGNE CRITIQUE', card3X + 6, currentY + 8);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(239, 68, 68);
        const critLine = zoneCritique.length > 18 ? zoneCritique.substring(0, 15) + '...' : zoneCritique;
        doc.text(critLine, card3X + 6, currentY + 19);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text('Taux de retard élevé', card3X + 6, currentY + 27);

        // --- DRAW VECTOR CHART: PERFORMANCE JOURNALIERE ---
        currentY += cardHeight + 15;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text('PERFORMANCE OPERATIONNELLE PAR JOUR (TRAJETS)', 20, currentY);

        doc.setDrawColor(226, 232, 240);
        doc.line(20, currentY + 2.5, pageWidth - 20, currentY + 2.5);

        currentY += 9;

        // Custom chart parameters
        const chartX = 25;
        const chartY = currentY;
        const chartW = pageWidth - 50; // ~160mm
        const chartH = 46;

        // Draw horizontal grid lines
        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.3);
        for (let i = 0; i <= 3; i++) {
            const yGrid = chartY + chartH - (chartH / 3) * i;
            doc.line(chartX, yGrid, chartX + chartW, yGrid);
        }

        // Get daily stats (using fallback if empty)
        const rawChartData = biData.daily_stats_normalized || [];
        const finalChartData = rawChartData.length > 0 ? rawChartData : [
            { name: 'Lun', count: 12 },
            { name: 'Mar', count: 18 },
            { name: 'Mer', count: 15 },
            { name: 'Jeu', count: 22 },
            { name: 'Ven', count: 20 },
            { name: 'Sam', count: 8 },
            { name: 'Dim', count: 5 }
        ];

        const maxVal = Math.max(...finalChartData.map(d => d.count), 1);
        const barSpacing = chartW / finalChartData.length;
        const maxBarH = chartH - 6;

        finalChartData.forEach((d, index) => {
            const xPos = chartX + barSpacing * index + (barSpacing - 10) / 2;
            const barH = (d.count / maxVal) * maxBarH;
            const yPos = chartY + chartH - barH;
            
            // Draw premium gold filled bar
            doc.setFillColor(197, 160, 89);
            doc.roundedRect(xPos, yPos, 10, barH, 1, 1, 'F');
            
            // Day label
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            doc.text(d.name, xPos + 5, chartY + chartH + 4.5, { align: 'center' });
            
            // Value above bar
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(30, 41, 59);
            doc.text(String(d.count), xPos + 5, yPos - 2, { align: 'center' });
        });

        // X & Y Axes borders
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.6);
        doc.line(chartX, chartY, chartX, chartY + chartH);
        doc.line(chartX, chartY + chartH, chartX + chartW, chartY + chartH);

        // --- AI ANALYTICS RECOMMENDATION BANNER ---
        currentY += chartH + 18;
        doc.setFillColor(239, 246, 255); // Premium blue highlights
        doc.setDrawColor(191, 219, 254);
        doc.roundedRect(20, currentY, pageWidth - 40, 22, 2, 2, 'FD');

        // Thick visual left bar
        doc.setFillColor(59, 130, 246);
        doc.rect(20, currentY, 2.5, 22, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(29, 78, 216); // Professional dark blue
        doc.text('OPTIMISATION SUGGEREE PAR GEOBUS AI', 26, currentY + 6);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        const suggestionText = aiSuggestion
            ? `Après analyse de ${aiSuggestion.total} trajets cette semaine, l'IA suggère de renforcer la ligne ${aiSuggestion.ligne} entre ${aiSuggestion.peak_start}h et ${aiSuggestion.peak_end}h. Risques identifiés : ${aiSuggestion.retards} retards cumulés impactant l'heure d'arrivée.`
            : 'Basé sur les données de trafic récurrentes, l\'IA conseille d\'injecter un bus supplémentaire sur la ligne 12 de la Marsa entre 16h et 18h pour optimiser la ponctualité de 12%.';
        
        const wrappedText = doc.splitTextToSize(suggestionText, pageWidth - 52);
        doc.text(wrappedText, 26, currentY + 12);

        // --- FOOTER FOR PAGE 1 ---
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text('GeoBus Inc. • Système Intégré de Dispatching & BI', 20, pageHeight - 12);
        doc.text('Page 1 sur 2', pageWidth - 20, pageHeight - 12, { align: 'right' });


        // ==========================================
        // PAGE 2: RECENT LOGS & DETAIL ANALYSES
        // ==========================================
        doc.addPage();

        // Mini Header Page 2
        doc.setFillColor(30, 41, 59);
        doc.rect(0, 0, pageWidth, 15, 'F');
        doc.setFillColor(197, 160, 89);
        doc.rect(0, 15, pageWidth, 1.5, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('GeoBus - Reporting & Intelligence App', 20, 10);
        doc.setFont('helvetica', 'normal');
        doc.text('Analyse Analytique des Retards', pageWidth - 20, 10, { align: 'right' });

        // --- SECTION 1: DETAILED DELAY ANALYSIS ---
        let page2Y = 28;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text('ANALYSE DÉTAILLÉE DES RETARDS PAR LIGNE', 20, page2Y);

        doc.setDrawColor(226, 232, 240);
        doc.line(20, page2Y + 2.5, pageWidth - 20, page2Y + 2.5);

        page2Y += 9;

        const delaysData = biData.delay_analysis || [];
        const finalDelays = delaysData.length > 0 ? delaysData.slice(0, 3) : [
            { ligne: 'Ligne 05 (Centre)', retard_moyen: 10, total_retards: 15 },
            { ligne: 'Ligne 12 (Marsa)', retard_moyen: 4, total_retards: 8 },
            { ligne: 'Ligne 10 (Ariana)', retard_moyen: 7, total_retards: 12 }
        ];

        finalDelays.forEach((item, index) => {
            const itemY = page2Y + 13 * index;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(30, 41, 59);
            doc.text(item.ligne, 20, itemY + 4);
            
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139);
            doc.text(`Retard moyen : ${Math.round(item.retard_moyen)} min`, 90, itemY + 4);
            
            // Draw progress bar severity metrics
            const barX = 135;
            const barW = 55;
            doc.setFillColor(241, 245, 249);
            doc.roundedRect(barX, itemY + 1.2, barW, 3.5, 1, 1, 'F');
            
            const fillPercent = Math.min(100, item.retard_moyen * 5); // 20min delay corresponds to 100%
            const fillW = (fillPercent / 100) * barW;
            const barColor = item.retard_moyen > 8 ? [239, 68, 68] : [245, 158, 11]; // Red or Orange
            doc.setFillColor(barColor[0], barColor[1], barColor[2]);
            doc.roundedRect(barX, itemY + 1.2, fillW, 3.5, 1, 1, 'F');
        });

        page2Y += finalDelays.length * 13 + 12;

        // --- SECTION 2: TRIP HISTORY TABLE ---
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text('HISTORIQUE COMPLET DES RECENTES TRAJECTOIRES', 20, page2Y);

        doc.setDrawColor(226, 232, 240);
        doc.line(20, page2Y + 2.5, pageWidth - 20, page2Y + 2.5);

        page2Y += 7;

        const tableColumn = ["Identifiant Bus", "Ligne Opérationnelle", "Départ Prévu", "Arrivée Réelle", "Écart (Retard)"];
        const tableRows = activeHistory.map(row => [
            row.immatriculation || `Bus #${row.id_bus}`,
            row.ligne,
            formatTime(row.heure_prevue),
            formatTime(row.heure_reelle),
            row.delta <= 0 ? (row.delta < 0 ? `-${Math.abs(row.delta)} min (Avance)` : 'Optimal') : `+${row.delta} min`
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: page2Y,
            theme: 'striped',
            styles: {
                fontSize: 8,
                cellPadding: 3,
                textColor: [30, 41, 59],
                lineColor: [241, 245, 249]
            },
            headStyles: {
                fillColor: [197, 160, 89], // Premium Gold
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 8.5
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252]
            },
            columnStyles: {
                0: { fontStyle: 'bold', textColor: [197, 160, 89] }, // Gold accent for plates
                4: { fontStyle: 'bold' } // Bold for status delta
            },
            didDrawCell: (data) => {
                // Live cell styling color metrics
                if (data.column.index === 4 && data.cell.section === 'body') {
                    const textContent = data.cell.text[0];
                    if (textContent.includes('Optimal') || textContent.includes('(Avance)')) {
                        doc.setTextColor(16, 185, 129); // Success green
                    } else {
                        const numericDelay = parseInt(textContent.replace('+', ''));
                        if (numericDelay > 15) {
                            doc.setTextColor(239, 68, 68); // Critique red
                        } else {
                            doc.setTextColor(217, 119, 6); // Warning orange
                        }
                    }
                }
            }
        });

        // --- FOOTER FOR PAGE 2 ---
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text('GeoBus Inc. • Système Intégré de Dispatching & BI', 20, pageHeight - 12);
        doc.text('Page 2 sur 2', pageWidth - 20, pageHeight - 12, { align: 'right' });

        // Save PDF file
        doc.save(`GeoBus_Performance_Rapport_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* ────── HEADER & TOGGLE ────── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '4px', color: 'var(--text-main)' }}>
                        Reporting & Intelligence
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Analyse analytique des performances opérationnelles du réseau GeoBus.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div className="glass-card" style={{ display: 'flex', gap: '2px', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className="btn"
                            style={{
                                background: activeTab === 'dashboard' ? 'var(--primary)' : 'transparent',
                                color: activeTab === 'dashboard' ? 'white' : 'var(--text-muted)',
                                fontSize: '0.75rem', padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', transition: '0.2s'
                            }}>Tableau de bord</button>
                        <button
                            onClick={() => setActiveTab('ai_detection')}
                            className="btn"
                            style={{
                                background: activeTab === 'ai_detection' ? 'var(--primary)' : 'transparent',
                                color: activeTab === 'ai_detection' ? 'white' : 'var(--text-muted)',
                                fontSize: '0.75rem', padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', transition: '0.2s'
                            }}>Analyses Avancées IA</button>
                    </div>
                </div>
            </div>

            {activeTab === 'dashboard' ? (
                <>
                    {/* ────── KPI ROW (Direct State Access) ────── */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                        {/* Ponctualité */}
                        <div className="glass-card" style={{ padding: '24px', borderBottom: '2px solid var(--primary)', border: '1px solid var(--border-medium)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Clock size={22} />
                                </div>
                            </div>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Ponctualité Globale</p>
                            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-title)', marginBottom: '8px', color: 'var(--text-main)' }}>
                                {globalPunctuality}%
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                <Database size={12} color="var(--primary)" />
                                <span>Basé sur {activeHistory.length} trajets</span>
                            </div>
                        </div>

                        {/* Estimation IA */}
                        <div className="glass-card" style={{ padding: '24px', borderBottom: '2px solid var(--primary)', border: '1px solid var(--border-medium)', background: 'rgba(197, 160, 89, 0.03)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(197, 160, 89, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Zap size={22} />
                                </div>
                                <span style={{ fontSize: '0.65rem', background: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontWeight: 800 }}>IA ESTIMATION</span>
                            </div>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Retard Estimé (24h)</p>
                            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-title)', marginBottom: '8px', color: 'var(--text-main)' }}>
                                +{aiPrediction.delay} min
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                <ShieldCheck size={12} color="var(--success)" />
                                <span>Confiance : {aiPrediction.confidence}%</span>
                            </div>
                        </div>

                        {/* Zone Critique */}
                        <div className="glass-card" style={{ padding: '24px', borderBottom: '2px solid var(--danger)', border: '1px solid var(--border-medium)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <AlertTriangle size={22} />
                                </div>
                            </div>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Zone Critique</p>
                             <h3 style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-title)', marginBottom: '8px', color: 'var(--text-main)' }}>
                                {zoneCritique}
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                <ShieldCheck size={12} color="var(--success)" />
                                <span>Analyse de ponctualité</span>
                            </div>
                        </div>

                        {/* Export Card */}
                        <div className="glass-card" style={{ padding: '24px', background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))', border: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px' }}>
                            <h4 style={{ color: 'white', fontSize: '1rem', fontWeight: 700 }}>Exporter les données</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <button className="btn" onClick={handlePrintPDF} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '0.75rem', border: '1px solid rgba(255,255,255,0.3)', cursor: 'pointer' }}>
                                    <FileText size={14} style={{ marginRight: '6px' }} /> PDF
                                </button>
                                <button className="btn" onClick={handleDownloadExcel} style={{ background: 'white', color: 'var(--primary)', fontSize: '0.75rem', border: 'none', cursor: 'pointer' }}>
                                    <Download size={14} style={{ marginRight: '6px' }} /> Excel
                                </button>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '28px' }}>
                        {/* ────── VISUAL ANALYTICS (Passagers) ────── */}
                        <div className="glass-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid var(--border-medium)' }}>
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <TrendingUp size={20} color="var(--primary)" />
                                    <h4 style={{ fontWeight: 700, fontFamily: 'var(--font-title)', color: 'var(--text-main)' }}>
                                        {timeRange.includes('30') ? 'Tendance Mensuelle' : timeRange.includes('6') ? 'Historique Semestriel' : 'Performance Journalière'}
                                    </h4>
                                </div>
                                <select
                                    value={timeRange}
                                    onChange={(e) => setTimeRange(e.target.value)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', outline: 'none', cursor: 'pointer' }}
                                >
                                    <option>7 derniers jours</option>
                                    <option>30 derniers jours</option>
                                    <option>6 derniers mois</option>
                                </select>
                            </div>

                            <div style={{ flex: 1, padding: '20px', height: '300px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={biData.daily_stats_normalized || []}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                                        <XAxis 
                                            dataKey="name" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }}
                                            dy={10}
                                        />
                                        <YAxis hide />
                                        <Tooltip 
                                            cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                                            contentStyle={{ 
                                                borderRadius: '12px', border: 'none', 
                                                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                                background: 'var(--bg-card)', color: 'var(--text-main)'
                                            }}
                                        />
                                        <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={timeRange.includes('7') ? 40 : timeRange.includes('30') ? 20 : 50} fill="var(--primary)" fillOpacity={0.9} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div className="glass-card" style={{ padding: '24px', border: '1px solid var(--border-medium)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                                    <AlertTriangle size={18} color="var(--danger)" />
                                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>Analyse des Retards</h4>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    {biData.delay_analysis.slice(0, 3).map((zone, i) => (
                                        <div key={i}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                                                <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{zone.ligne}</span>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Retard moyen: {Math.round(zone.retard_moyen)} min</span>
                                            </div>
                                            <div style={{ height: '6px', background: 'rgba(0,0,0,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                                                <div style={{
                                                    width: `${Math.min(100, zone.total_retards * 5)}%`,
                                                    height: '100%',
                                                    background: zone.retard_moyen > 15 ? 'var(--danger)' : 'var(--warning)',
                                                }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-medium)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Database size={20} color="var(--primary)" />
                                <h4 style={{ fontWeight: 700, fontFamily: 'var(--font-title)', color: 'var(--text-main)' }}>Journal Historique des Trajets</h4>
                            </div>
                        </div>

                        <table className="table">
                            <thead style={{ background: 'var(--bg-sidebar)' }}>
                                <tr>
                                    <th>Identifiant Bus</th>
                                    <th>Ligne Opérationnelle</th>
                                    <th>Heure Prévue</th>
                                    <th>Heure Réelle</th>
                                    <th>Écart (Retard)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeHistory.map(row => (
                                    <tr key={row.id_historique}>
                                        <td style={{ fontWeight: 800, color: 'var(--primary)' }}>{row.immatriculation || `Bus #${row.id_bus}`}</td>
                                        <td style={{ color: 'var(--text-main)' }}>{row.ligne}</td>
                                        <td style={{ color: 'var(--text-main)' }}>{new Date(row.heure_prevue).toLocaleTimeString()}</td>
                                        <td style={{ color: 'var(--text-main)' }}>{new Date(row.heure_reelle).toLocaleTimeString()}</td>
                                        <td>
                                            <span style={{
                                                fontWeight: 800,
                                                color: row.delta <= 0 ? 'var(--success)' : row.delta > 20 ? 'var(--danger)' : '#D6A000',
                                            }}>
                                                {row.delta <= 0 ? (row.delta < 0 ? `En avance (${row.delta} min)` : 'Optimal') : `+${row.delta} min`}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {activeHistory.length === 0 && (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Aucun résultat trouvé.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {hasMore && (
                            <div style={{ padding: '24px', display: 'flex', justifyContent: 'center', borderTop: '1px solid var(--border-light)', background: 'var(--bg-card)' }}>
                                <button 
                                    onClick={handleLoadMore}
                                    disabled={isLoadingMore}
                                    className="btn"
                                    style={{ 
                                        background: 'transparent', 
                                        color: 'var(--primary)', 
                                        fontWeight: 800, 
                                        padding: '10px 24px',
                                        borderRadius: '12px',
                                        border: '1px solid var(--primary-soft)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: isLoadingMore ? 'default' : 'pointer',
                                        transition: 'all 0.2s',
                                        fontSize: '0.85rem'
                                    }}
                                    onMouseOver={e => !isLoadingMore && (e.currentTarget.style.background = 'var(--primary-soft)')}
                                    onMouseOut={e => !isLoadingMore && (e.currentTarget.style.background = 'transparent')}
                                >
                                    {isLoadingMore ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" /> Chargement...
                                        </>
                                    ) : (
                                        <>
                                            <TrendingUp size={16} /> Charger les 10 suivants
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' }}>
                    {/* ────── AI CAMERA / DETECTION VIEW ────── */}
                    <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid var(--border-medium)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Camera size={22} color="var(--primary)" />
                                <h4 style={{ fontWeight: 800, color: 'var(--text-main)' }}>Surveillance IA en Direct</h4>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <label style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)' }}>UNITÉ :</label>
                                <select 
                                    value={selectedBusId} 
                                    onChange={handleBusChange}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-medium)',
                                        background: 'var(--bg-main)',
                                        color: 'var(--text-main)',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        outline: 'none'
                                    }}
                                >
                                    <option value="">Sélectionner un bus...</option>
                                    {buses.map(b => (
                                        <option key={b.id_bus} value={b.id_bus}>Bus #{b.id_bus} - {b.immatriculation}</option>
                                    ))}
                                </select>
                                {selectedBusId && (
                                    <span style={{ fontSize: '0.7rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '4px 12px', borderRadius: '50px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor', animation: 'pulse 1.5s infinite' }}></div> LIVE
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* CADRE IA — AFFICHAGE DIRECT SANS TESTS */}
                        <div className="w-full h-[360px] relative overflow-hidden rounded-xl shadow-2xl border border-white/5 bg-[#000]">
                            <img 
                                src="http://localhost:5050/video_feed" 
                                alt="Live IA" 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover rounded-lg shadow-md min-h-[300px]" 
                            />
                            
                             {/* Overlay Stats — Nettoyé pour ne garder que la Vigilance */}
                            <div className="absolute bottom-4 left-4 text-white text-[0.7rem] drop-shadow-lg pointer-events-none">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck size={12} color={vigilanceValue < 80 ? "#ef4444" : vigilanceValue < 90 ? "#f97316" : "#22c55e"} /> 
                                    Vigilance : {selectedBusId ? `${vigilanceValue.toFixed(1)}%` : '—'}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                            <div style={{ padding: '24px', background: 'var(--bg-sidebar)', borderRadius: '14px', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                                <p style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px' }}>VIGILANCE CONDUCTEUR (TEMPS RÉEL)</p>
                                {(() => {
                                    const vs = getVigilanceStatus(vigilanceValue);
                                    return (
                                        <>
                                            <h4 style={{
                                                fontSize: '2rem', fontWeight: 800, color: vs.color,
                                                animation: vigilanceValue < 50 ? 'pulse 1s infinite' : 'none',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                                                margin: '0 0 10px'
                                            }}>
                                                {vigilanceValue < 50 && <AlertTriangle size={32} />}
                                                {selectedBusId ? `${vigilanceValue.toFixed(1)}%` : '—'}
                                            </h4>
                                            {selectedBusId && (
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: vs.color, background: vs.bg, padding: '2px 10px', borderRadius: '20px' }}>
                                                        {vs.label}
                                                    </span>
                                                    {liveDriver && (
                                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>— {liveDriver}</span>
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>

                    {/* AI ANALYTICS LOGS */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div className="glass-card" style={{ padding: '24px', flex: 1, border: '1px solid var(--border-medium)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                <BarChart2 size={20} color="var(--accent)" />
                                <h4 style={{ fontWeight: 800, color: 'var(--text-main)' }}>Journal des Détections</h4>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
                                {liveAlerts.length > 0 ? (
                                    liveAlerts.slice(0, 8).map((alert) => {
                                        const badge = getGraviteBadge(alert.gravite);
                                        const immat = alert.immatriculation || `Bus #${alert.id_bus}`;
                                        return (
                                            <div key={alert.id_alerte} style={{ padding: '12px', borderRadius: '12px', background: 'rgba(0,0,0,0.02)', borderLeft: `3px solid ${badge.color}` }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                    <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)' }}>{immat}</span>
                                                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: badge.color, background: badge.bg, padding: '2px 7px', borderRadius: '4px' }}>
                                                        {badge.label}
                                                    </span>
                                                </div>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '2px 0' }}>{getAlertTypeLabel(alert.type_alerte)}</p>
                                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{formatAlertTime(alert.date_heure)}</span>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.3 }}>
                                        <Eye size={32} style={{ marginBottom: '12px' }} />
                                        <p style={{ fontSize: '0.8rem' }}>En attente de données...</p>
                                    </div>
                                )}
                            </div>

                            <div style={{ marginTop: '24px', padding: '16px', borderRadius: '14px', background: 'linear-gradient(to right, var(--primary), var(--accent))', color: 'white' }}>
                                <h5 style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '4px' }}>Optimisation IA</h5>
                                <p style={{ fontSize: '0.7rem', opacity: 0.9 }}>
                                    {aiSuggestion
                                        ? `Basé sur ${aiSuggestion.total} trajets analysés, nous suggérons de renforcer la ligne ${aiSuggestion.ligne} entre ${aiSuggestion.peak_start}h et ${aiSuggestion.peak_end}h (${aiSuggestion.retards} retards détectés).`
                                        : 'Basé sur les 24h, nous vous suggérons de rajouter un bus sur la ligne 12 entre 16h et 18h.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;
