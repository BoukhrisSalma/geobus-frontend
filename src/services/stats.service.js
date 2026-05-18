'use strict';
import apiClient from './api.client';

const statsService = {
    /**
     * Récupère les indicateurs de performance BI
     * Ponctualité, analyse des retards et journal des trajets.
     * @param {string} range - '7', '30' ou '180' jours
     */
    async getPerformanceStats(range = '7') {
        const { data } = await apiClient.get(`/stats/performance?range=${range}`);
        return data?.data || { global_punctuality: 100, delay_analysis: [], trip_history: [], daily_stats_normalized: [] };
    }
};

export default statsService;
