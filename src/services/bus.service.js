/**
 * bus.service.js — Service de gestion des bus
 * Principe SOLID:
 *   - Single Responsibility : gère uniquement les opérations sur les bus
 *   - Dependency Inversion : utilise apiClient (abstraction HTTP)
 *
 * OWASP A01 — Broken Access Control:
 *   - Toutes les requêtes portent le JWT injecté par apiClient
 *   - Le backend vérifie le rôle avant de retourner les données
 *   - Le frontend NE FILTRE PAS les données sensibles — c'est le rôle du backend
 *
 * ARCHITECTURE: Frontend → bus.service → apiClient → API REST → Backend → MongoDB
 *               Le frontend n'accède JAMAIS directement à MongoDB.
 */
import apiClient from './api.client';

const busService = {
    /**
     * Récupère la liste de tous les bus de la flotte.
     * Endpoint: GET /api/v1/buses
     * @returns {Promise<Array>}
     */
    async getBuses() {
        const { data } = await apiClient.get('/buses');
        return data?.data || [];
    },

    /**
     * Récupère les détails d'un bus spécifique.
     * Endpoint: GET /api/v1/buses/:id
     * @param {string} id
     * @returns {Promise<Object>}
     */
    async getBusById(id) {
        const { data } = await apiClient.get(`/buses/${id}`);
        return data?.data;
    },

    /**
     * Récupère la position GPS en temps réel d'un bus.
     * Endpoint: GET /api/v1/buses/:id/position
     * @param {string} id
     * @returns {Promise<{ lat: number, lng: number, vitesse: number, timestamp: string }>}
     */
    async getBusPosition(id) {
        const { data } = await apiClient.get(`/buses/${id}/position`);
        return data?.data;
    },

    /**
     * Récupère toutes les positions en temps réel (pour la carte).
     * Endpoint: GET /api/v1/buses/positions
     * @returns {Promise<Array>}
     */
    async getAllPositions() {
        const { data } = await apiClient.get('/buses/positions');
        return data?.data || [];
    },

    /**
     * Crée un nouveau bus.
     */
    async createBus(busData) {
        const { data } = await apiClient.post('/buses', busData);
        return data?.data;
    },

    /**
     * Met à jour un bus.
     */
    async updateBus(id, busData) {
        const { data } = await apiClient.put(`/buses/${id}`, busData);
        return data?.data;
    },

    /**
     * Supprime un bus.
     */
    async deleteBus(id) {
        const { data } = await apiClient.delete(`/buses/${id}`);
        return data?.data;
    },
};

export default busService;
