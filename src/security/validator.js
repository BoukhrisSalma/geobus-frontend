/**
 * validator.js — OWASP A03: Validation des entrées côté client
 * Principe SOLID: Single Responsibility — règles de validation réutilisables
 *
 * IMPORTANT: La validation côté client est UX uniquement.
 * Le backend DOIT toujours re-valider indépendamment.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// OWASP: mot de passe fort — min 8 chars, 1 majuscule, 1 chiffre, 1 spécial
const PASSWORD_STRONG_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

/**
 * Valide les données du formulaire de connexion.
 * @param {{ email: string, mot_de_passe: string }} data
 * @returns {{ valid: boolean, errors: Object }}
 */
export function validateLogin(data) {
    const errors = {};
    if (!data.email || !EMAIL_REGEX.test(data.email)) {
        errors.email = 'Adresse email invalide.';
    }
    if (!data.mot_de_passe || data.mot_de_passe.length < 8) {
        errors.mot_de_passe = 'Mot de passe requis (minimum 8 caractères).';
    }
    return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Valide les données du formulaire d'inscription.
 * @param {{ nom, prenom, email, mot_de_passe, confirm }} data
 * @returns {{ valid: boolean, errors: Object }}
 */
export function validateRegister(data) {
    const errors = {};

    if (!data.nom || data.nom.trim().length < 2) {
        errors.nom = 'Le nom doit contenir au moins 2 caractères.';
    }
    if (!data.prenom || data.prenom.trim().length < 2) {
        errors.prenom = 'Le prénom doit contenir au moins 2 caractères.';
    }
    if (!data.email || !EMAIL_REGEX.test(data.email)) {
        errors.email = 'Adresse email invalide.';
    }
    if (!data.mot_de_passe || !PASSWORD_STRONG_REGEX.test(data.mot_de_passe)) {
        errors.mot_de_passe = 'Min. 8 caractères avec 1 majuscule, 1 chiffre, 1 caractère spécial.';
    }
    if (data.mot_de_passe !== data.confirm) {
        errors.confirm = 'Les mots de passe ne correspondent pas.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
}
