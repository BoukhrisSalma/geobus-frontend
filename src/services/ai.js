'use strict';
import apiClient from './api.client';

/**
 * GeoBot AI Service
 * Redirige les requêtes vers le Backend (aiController.js)
 * Bénéficie du Retry (429) et du Fallback (mode secours).
 */
export const getGeminiResponse = async (userMessage) => {
    try {
        console.log(`[GeoBot] Consultation du GéoAssistant via API...`);
        const { data } = await apiClient.post('/ai/chat', { message: userMessage });
        return data?.reply || "Désolé, je ne parviens pas à formuler une réponse.";
    } catch (error) {
        console.error("[GeoBot] Erreur critique:", error.message);
        return `L’assistant GeoBus est temporairement indisponible. Veuillez réessayer dans quelques instants. (Détail: ${error.message})`;
    }
};
