/**
 * rateLimit.js — OWASP A07: Identification & Authentication Failures
 * Principe SOLID: Single Responsibility — gestion du rate-limiting côté client
 *
 * Bloque les tentatives répétées côté UI après MAX_ATTEMPTS échecs.
 * Le backend doit également implémenter son propre rate-limiting (Helmet, express-rate-limit).
 */

const MAX_ATTEMPTS = 5;        // Nombre max de tentatives avant blocage
const LOCKOUT_MS = 30_000;   // Durée de blocage : 30 secondes

// Stocké en mémoire (pas persisté — se reset au refresh, ce qui est souhaitable)
const attempts = {};  // { [action: string]: { count: number, lockedUntil: number } }

/**
 * Enregistre une tentative échouée pour une action donnée.
 * @param {string} action - Clé unique par action (ex: 'login', 'signup')
 */
export function recordFailure(action) {
    if (!attempts[action]) {
        attempts[action] = { count: 0, lockedUntil: 0 };
    }
    attempts[action].count += 1;
    if (attempts[action].count >= MAX_ATTEMPTS) {
        attempts[action].lockedUntil = Date.now() + LOCKOUT_MS;
    }
}

/**
 * Réinitialise le compteur après un succès.
 * @param {string} action
 */
export function recordSuccess(action) {
    delete attempts[action];
}

/**
 * Vérifie si une action est actuellement bloquée.
 * @param {string} action
 * @returns {{ blocked: boolean, remainingMs: number, attemptsLeft: number }}
 */
export function checkRateLimit(action) {
    const entry = attempts[action];
    if (!entry) return { blocked: false, remainingMs: 0, attemptsLeft: MAX_ATTEMPTS };

    if (entry.lockedUntil > Date.now()) {
        return {
            blocked: true,
            remainingMs: Math.ceil((entry.lockedUntil - Date.now()) / 1000),
            attemptsLeft: 0,
        };
    }

    // Le verrou a expiré — on réinitialise
    if (entry.lockedUntil > 0 && entry.lockedUntil <= Date.now()) {
        delete attempts[action];
        return { blocked: false, remainingMs: 0, attemptsLeft: MAX_ATTEMPTS };
    }

    return {
        blocked: false,
        remainingMs: 0,
        attemptsLeft: Math.max(0, MAX_ATTEMPTS - entry.count),
    };
}
