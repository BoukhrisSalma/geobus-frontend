/**
 * sanitizer.js — OWASP A03: Injection / XSS Prevention
 * Principe SOLID: Single Responsibility — s'occupe uniquement de la sanitisation
 *
 * Utilise DOMPurify pour nettoyer les entrées utilisateur avant tout traitement.
 * Le frontend ne doit JAMAIS faire confiance aux données saisies.
 */
import DOMPurify from 'dompurify';

/**
 * Nettoie une chaîne de caractères contre les attaques XSS.
 * @param {string} str - La valeur brute saisie par l'utilisateur
 * @returns {string} - La valeur assainie
 */
export function sanitizeInput(str) {
    if (typeof str !== 'string') return str;
    // Supprime tout HTML/JS malveillant
    return DOMPurify.sanitize(str.trim(), { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

/**
 * Nettoie tous les champs string d'un objet (formulaires).
 * @param {Object} obj - L'objet de données du formulaire
 * @returns {Object} - L'objet avec tous les champs nettoyés
 */
export function sanitizeObject(obj) {
    return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [key, sanitizeInput(value)])
    );
}
