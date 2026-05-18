/**
 * PublicOnlyRoute.jsx — Garde de route pour les pages publiques (login, signup)
 * Principe SOLID: Single Responsibility — redirige les utilisateurs déjà connectés
 *
 * OWASP A01: un utilisateur déjà authentifié ne doit pas pouvoir accéder
 * au formulaire de connexion → redirection vers le dashboard.
 *
 * @param {{ redirectTo?: string, children: ReactNode }} props
 */
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function PublicOnlyRoute({ children, redirectTo = '/dashboard' }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return null;

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    return children;
}
