/**
 * ProtectedRoute.jsx — Garde de route pour les pages authentifiées
 * Principe SOLID:
 *   - Single Responsibility : vérifie uniquement l'authentification/le rôle
 *   - Liskov Substitution : remplace <Route element={...}> sans modifier le comportement du routeur
 *   - Open/Closed : extensible via la prop `requiredRole` sans modifier le composant
 *
 * OWASP A01 — Broken Access Control:
 *   - Empêche l'accès aux pages protégées si non authentifié
 *   - Vérifie optionnellement le rôle (admin, super_admin)
 *   - Pendant le chargement, n'affiche rien (évite le flash de contenu)
 *
 * @param {{ requiredRole?: string, redirectTo?: string, children: ReactNode }} props
 */
import React from 'react';
import { Navigate, Outlet, useOutletContext } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Gardien de route universel.
 * Transmet le contexte de l'Outlet parent aux enfants.
 */
const ProtectedRoute = ({ children, authorizedRoles = null, redirectTo = '/login' }) => {
    const { isAuthenticated, user, loading } = useAuth();
    const context = useOutletContext(); // Récupère le contexte (ex: searchQuery) du parent (MainLayout)

    if (loading) {
        return (
            <div style={{
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                minHeight: '100vh', background: '#0f0f1a', color: '#6C5CE7'
            }}>
                Vérification de la session…
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    if (authorizedRoles) {
        const roles = Array.isArray(authorizedRoles) ? authorizedRoles : [authorizedRoles];
        const userRole = (user?.role || '').toLowerCase();
        
        if (!roles.some(r => r.toLowerCase() === userRole)) {
            return <Navigate to="/dashboard" replace />;
        }
    }

    // IMPORTANT : On transmet le contexte à l'Outlet pour que les enfants y aient accès
    return children ? children : <Outlet context={context} />;
};

export default ProtectedRoute;
