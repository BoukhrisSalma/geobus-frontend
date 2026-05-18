/**
 * useAuth.js — Hook d'accès au contexte d'authentification
 * Principe SOLID:
 *   - Interface Segregation : expose uniquement ce dont les composants ont besoin
 *   - Dependency Inversion : les pages dépendent de ce hook (abstraction),
 *     pas directement d'AuthContext
 *
 * Usage dans un composant:
 *   const { user, isAuthenticated, login, logout, loading } = useAuth();
 */
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth() doit être utilisé à l\'intérieur d\'un <AuthProvider>');
    }
    return context;
}
