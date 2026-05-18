/**
 * AuthContext.jsx — Context global d'authentification
 * Principe SOLID:
 *   - Single Responsibility : gère uniquement l'état d'authentification global
 *   - Open/Closed : les composants consomment via useAuth() sans modifier ce context
 *   - Dependency Inversion : dépend de authService (abstraction), pas d'Axios directement
 *
 * OWASP A01/A07:
 *   - Écoute l'événement 'geobus:session-expired' (émis par api.client sur 401)
 *     pour déconnecter automatiquement l'utilisateur si le token expire
 *   - Vérifie l'expiration du token au chargement de l'app
 */
import { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/auth.service';
import tokenService from '../services/token.service';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // true pendant la vérification initiale

    /* ── Initialisation au montage ──────────────────────────────────────── */
    // Vérifie si une session valide existe déjà dans sessionStorage
    useEffect(() => {
        const initAuth = () => {
            if (authService.isAuthenticated()) {
                setUser(authService.getCurrentUser());
            } else {
                setUser(null);
            }
            setLoading(false);
        };
        initAuth();
    }, []);

    /* ── Écoute de l'expiration de session (OWASP A07) ───────────────────── */
    // api.client.js dispatch 'geobus:session-expired' sur réponse 401 du backend
    useEffect(() => {
        const handleExpired = () => {
            setUser(null);
            // La redirection est gérée par ProtectedRoute qui lit isAuthenticated
        };
        window.addEventListener('geobus:session-expired', handleExpired);
        return () => window.removeEventListener('geobus:session-expired', handleExpired);
    }, []);

    /* ── Actions ────────────────────────────────────────────────────────── */
    const login = useCallback(async (email, mot_de_passe) => {
        const data = await authService.login(email, mot_de_passe);
        // Relit le payload depuis le token stocké (source de vérité)
        setUser(authService.getCurrentUser());
        return data;
    }, []);

    const logout = useCallback(async () => {
        await authService.logout();
        setUser(null);
    }, []);

    const value = {
        user,
        token: tokenService.getToken(),  // Expose le token JWT courant
        isAuthenticated: !!user,
        loading,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
