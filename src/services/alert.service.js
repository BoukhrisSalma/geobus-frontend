'use strict';
import apiClient from './api.client';

const alertService = {
    async getRules() {
        const { data } = await apiClient.get('/alerts/rules');
        return data?.data || [];
    },

    async updateRule(id, ruleData) {
        const { data } = await apiClient.put(`/alerts/rules/${id}`, ruleData);
        return data;
    },

    async getAlerts() {
        const { data } = await apiClient.get('/alerts');
        return data?.data || [];
    },

    async clearAllAlerts() {
        const { data } = await apiClient.delete('/alerts/clear-all');
        return data;
    }
};

export default alertService;
