/**
 * planning.service.js — Service de gestion des trajets / planification
 */
import apiClient from './api.client';

const planningService = {
    /**
     * Récupère la liste de tous les trajets.
     */
    async getTrajets() {
        const { data } = await apiClient.get('/trajets');
        return data?.data || [];
    },

    /**
     * Crée un nouveau trajet (affectation).
     */
    async createTrajet(trajetData) {
        const { data } = await apiClient.post('/trajets', trajetData);
        return data?.data;
    },

    /**
     * Met à jour un trajet.
     */
    async updateTrajet(id, trajetData) {
        const { data } = await apiClient.put(`/trajets/${id}`, trajetData);
        return data?.data;
    },

    /**
     * Supprime un trajet.
     */
    async deleteTrajet(id) {
        const { data } = await apiClient.delete(`/trajets/${id}`);
        return data?.data;
    }
};

export default planningService;
