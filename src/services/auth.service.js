/**
 * auth.service.js — Service d'authentification
 * Principe SOLID:
 *   - Single Responsibility : gère uniquement login, register, logout
 *   - Dependency Inversion : dépend de apiClient et tokenService (abstractions)
 *
 * OWASP A07 — Identification & Authentication Failures:
 *   - Ne stocke jamais le mot de passe
 *   - Délègue le stockage du token à tokenService (sessionStorage uniquement)
 *   - La déconnexion nettoie systématiquement le token
 *
 * RULE: Ce service est le SEUL à appeler les routes /auth/*.
 *       Les composants React NE FONT PAS de fetch() directs.
 */
import apiClient from './api.client';
import tokenService from './token.service';

const authService = {
    /**
     * Connexion utilisateur.
     * @param {string} email
     * @param {string} mot_de_passe
     * @returns {Promise<{ user: Object, token: string }>}
     * @throws {Error} Si les identifiants sont incorrects
     */
    async login(email, mot_de_passe) {
        const { data } = await apiClient.post('/auth/login', { email, mot_de_passe });
        const token = data?.data?.token;
        if (!token) throw new Error('Réponse du serveur invalide.');
        tokenService.setToken(token);
        return data.data;
    },

    /**
     * Inscription d'un nouvel utilisateur.
     * Le rôle est TOUJOURS 'passager' côté frontend.
     * L'élévation de rôle est gérée UNIQUEMENT par le backend (OWASP A01).
     * @param {{ nom, prenom, email, mot_de_passe }} payload
     * @returns {Promise<Object>}
     */
    async register({ nom, prenom, email, mot_de_passe }) {
        const { data } = await apiClient.post('/auth/register', {
            nom,
            prenom,
            email,
            mot_de_passe,
            role: 'passager', // Forcé côté client — OWASP A01
        });
        return data;
    },

    /**
     * Déconnexion : supprime le token et réinitialise la session.
     * Optionnel : appel au backend pour invalider le token (blacklist JWT).
     */
    async logout() {
        try {
            // Notifier le backend pour invalider le token côté serveur (best practice)
            await apiClient.post('/auth/logout');
        } catch {
            // Même si l'appel échoue, on déconnecte localement
        } finally {
            tokenService.removeToken();
        }
    },

    /**
     * Retourne les informations de l'utilisateur courant depuis le token JWT.
     * Aucun appel API — le payload est décodé localement.
     * La vérification de signature est toujours faite par le backend.
     * @returns {Object|null} - { id, nom, prenom, email, role, exp } ou null
     */
    getCurrentUser() {
        return tokenService.decodePayload();
    },

    isAuthenticated() {
        const payload = tokenService.decodePayload();
        if (!payload) return false;
        // Vérifier l'expiration (exp est en secondes Unix)
        if (payload.exp && payload.exp * 1000 < Date.now()) {
            tokenService.removeToken();
            return false;
        }
        return true;
    },

    /**
     * Envoie une demande de réinitialisation de mot de passe.
     * @param {string} email
     * @returns {Promise<Object>}
     */
    async forgotPassword(email) {
        const { data } = await apiClient.post('/auth/forgot-password', { email });
        return data;
    },

    /**
     * Réinitialise le mot de passe avec le token.
     * @param {string} token
     * @param {string} newPassword
     * @returns {Promise<Object>}
     */
    async resetPassword(token, newPassword) {
        const { data } = await apiClient.post('/auth/reset-password', { token, newPassword });
        return data;
    },
};

export default authService;
