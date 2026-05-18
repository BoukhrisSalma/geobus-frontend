/**
 * conducteur.service.js — Service de gestion des conducteurs
 * Principe SOLID: 
 *   - Single Responsibility : gère uniquement les opérations CRUD sur les conducteurs
 *   - Dependency Inversion : utilise apiClient (abstraction HTTP)
 */
import apiClient from './api.client';

const conducteurService = {
    /**
     * Récupère la liste de tous les conducteurs.
     * Endpoint: GET /api/v1/conducteurs
     */
    async getConducteurs() {
        const { data } = await apiClient.get('/conducteurs');
        return data?.data || [];
    },

    /**
     * Crée un nouveau conducteur.
     * Endpoint: POST /api/v1/conducteurs
     */
    async create(conducteurData) {
        const { data } = await apiClient.post('/conducteurs', conducteurData);
        return data?.data;
    },

    /**
     * Met à jour un conducteur existant.
     * Endpoint: PUT /api/v1/conducteurs/:id
     */
    async update(id, conducteurData) {
        const { data } = await apiClient.put(`/conducteurs/${id}`, conducteurData);
        return data?.data;
    },

    /**
     * Supprime un conducteur.
     * Endpoint: DELETE /api/v1/conducteurs/:id
     */
    async delete(id) {
        const { data } = await apiClient.delete(`/conducteurs/${id}`);
        return data?.data;
    }
};

export default conducteurService;
