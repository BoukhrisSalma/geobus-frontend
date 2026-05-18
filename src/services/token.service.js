/**
 * token.service.js — Gestion sécurisée du JWT
 * Principe SOLID: Single Responsibility — seul module autorisé à toucher au token
 *
 * OWASP A02 — Cryptographic Failures / A07 — Authentication Failures:
 * - Utilise sessionStorage (pas localStorage) → le token est effacé à la fermeture de l'onglet
 * - Un script XSS ne peut pas accéder à sessionStorage via document.cookie
 * - Jamais de token en dur dans le code, jamais exposé dans l'URL
 *
 * NOTE: Pour une sécurité maximale en production, préférez les httpOnly cookies
 * (nécessite une adaptation côté backend Express).
 */

const TOKEN_KEY = 'geobus_token';

const tokenService = {
    /**
     * Récupère le token de session.
     * @returns {string|null}
     */
    getToken() {
        return sessionStorage.getItem(TOKEN_KEY);
    },

    /**
     * Stocke le token en sessionStorage.
     * @param {string} token - JWT reçu du backend
     */
    setToken(token) {
        if (!token || typeof token !== 'string') return;
        sessionStorage.setItem(TOKEN_KEY, token);
    },

    /**
     * Supprime le token (déconnexion).
     */
    removeToken() {
        sessionStorage.removeItem(TOKEN_KEY);
    },

    /**
     * Vérifie si un token est présent (donc session active).
     * @returns {boolean}
     */
    hasToken() {
        return !!sessionStorage.getItem(TOKEN_KEY);
    },

    /**
     * Décode le payload JWT sans vérification de signature.
     * La vérification de signature est TOUJOURS faite côté backend.
     * Utilisé uniquement pour afficher des infos UI (nom, rôle).
     * @returns {Object|null} - Le payload décodé ou null si token invalide
     */
    decodePayload() {
        const token = this.getToken();
        if (!token) return null;
        try {
            const base64Payload = token.split('.')[1];
            const payload = atob(base64Payload.replace(/-/g, '+').replace(/_/g, '/'));
            return JSON.parse(payload);
        } catch {
            return null;
        }
    },
};

export default tokenService;
