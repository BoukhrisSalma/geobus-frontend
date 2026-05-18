/**
 * api.client.js — Client HTTP centralisé (Axios)
 * Principe SOLID:
 *   - Single Responsibility : seul fichier qui fait des appels HTTP
 *   - Open/Closed : on peut étendre les intercepteurs sans modifier les services
 *   - Dependency Inversion : les services dépendent de cette abstraction, pas de fetch direct
 *
 * OWASP A01/A02/A07:
 *   - Injecte automatiquement le JWT dans chaque requête (Authorization: Bearer)
 *   - Déconnecte automatiquement si le backend répond 401 (token expiré/invalide)
 *   - L'URL de base vient de la variable d'environnement VITE_API_URL
 *
 * Le frontend NE PARLE JAMAIS directement à MongoDB.
 * Toute donnée passe par ce client → API REST → Backend → MongoDB.
 */
import axios from 'axios';
import tokenService from './token.service';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5173/api/v1',
    timeout: 10_000,
    headers: {
        'Content-Type': 'application/json',
    },
});

/* ── Intercepteur REQUEST ─────────────────────────────────────────────── */
// Injecte automatiquement le token JWT dans chaque requête sortante
apiClient.interceptors.request.use(
    (config) => {
        const token = tokenService.getToken();
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

/* ── Intercepteur RESPONSE ────────────────────────────────────────────── */
// Gère les erreurs globalement :
//   401 → token expiré ou invalide → déconnexion forcée
//   403 → droits insuffisants
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;

        if (status === 401) {
            // Token invalide ou expiré : nettoyage et redirect
            tokenService.removeToken();
            // On évite d'importer le router ici (dépendance circulaire possible)
            // → on dispatche un événement custom que AuthContext écoute
            window.dispatchEvent(new CustomEvent('geobus:session-expired'));
        }

        if (status === 403) {
            window.dispatchEvent(new CustomEvent('geobus:forbidden'));
        }

        return Promise.reject(error);
    }
);

export default apiClient;
