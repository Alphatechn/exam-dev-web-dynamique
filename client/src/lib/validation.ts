/**
 * Utilitaires de validation pour les formulaires
 */

/**
 * Valide une adresse email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valide la force d'un mot de passe
 * Retourne un objet avec les critères validés
 */
export const validatePassword = (password: string) => {
  return {
    isLongEnough: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    isStrong() {
      return (
        this.isLongEnough &&
        this.hasUppercase &&
        this.hasLowercase &&
        this.hasNumber
      );
    },
  };
};

/**
 * Valide un nom
 */
export const isValidName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 100;
};

/**
 * Valide un titre de projet/tâche
 */
export const isValidTitle = (title: string): boolean => {
  return title.trim().length >= 1 && title.trim().length <= 255;
};

/**
 * Valide une description
 */
export const isValidDescription = (description: string): boolean => {
  return description.trim().length >= 0 && description.length <= 5000;
};

/**
 * Valide une date au format YYYY-MM-DD et non passée
 */
export const isValidDate = (dateStr: string, allowPast = false): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return false;

  if (!allowPast) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return false;
  }

  return true;
};

/**
 * Erreurs de formulaire structurées
 */
export interface FormErrors {
  [key: string]: string;
}

/**
 * Valide un formulaire d'inscription
 */
export const validateRegisterForm = (data: {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
}): FormErrors => {
  const errors: FormErrors = {};

  if (!isValidName(data.name)) {
    errors.name = "Le nom doit avoir entre 2 et 100 caractères";
  }

  if (!isValidEmail(data.email)) {
    errors.email = "Veuillez entrer une adresse email valide";
  }

  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.isLongEnough) {
    errors.password = "Le mot de passe doit avoir au moins 8 caractères";
  } else if (!passwordValidation.isStrong()) {
    errors.password =
      "Le mot de passe doit contenir des majuscules, minuscules et chiffres";
  }

  if (data.password !== data.passwordConfirm) {
    errors.passwordConfirm = "Les mots de passe ne correspondent pas";
  }

  return errors;
};

/**
 * Valide un formulaire de connexion
 */
export const validateLoginForm = (data: {
  email: string;
  password: string;
}): FormErrors => {
  const errors: FormErrors = {};

  if (!data.email) {
    errors.email = "Email requis";
  } else if (!isValidEmail(data.email)) {
    errors.email = "Email invalide";
  }

  if (!data.password) {
    errors.password = "Mot de passe requis";
  } else if (data.password.length < 1) {
    errors.password = "Mot de passe invalide";
  }

  return errors;
};

/**
 * Valide un formulaire de création/modification de projet
 */
export const validateProjectForm = (data: {
  titre: string;
  description: string;
  statut?: string;
}): FormErrors => {
  const errors: FormErrors = {};

  if (!isValidTitle(data.titre)) {
    errors.titre = "Le titre est requis (max 255 caractères)";
  }

  if (!isValidDescription(data.description)) {
    errors.description = "Description invalide (max 5000 caractères)";
  }

  if (data.statut && !["actif", "archive", "termine"].includes(data.statut)) {
    errors.statut = "Statut invalide";
  }

  return errors;
};

/**
 * Valide un formulaire de création/modification de tâche
 */
export const validateTaskForm = (data: {
  titre: string;
  description: string;
  statut?: string;
  echeance?: string | null;
  priorite?: number;
}): FormErrors => {
  const errors: FormErrors = {};

  if (!isValidTitle(data.titre)) {
    errors.titre = "Le titre est requis";
  }

  if (!isValidDescription(data.description)) {
    errors.description = "Description invalide";
  }

  if (
    data.statut &&
    !["a_faire", "en_cours", "termine"].includes(data.statut)
  ) {
    errors.statut = "Statut invalide";
  }

  if (data.echeance && !isValidDate(data.echeance)) {
    errors.echeance = "Date invalide (format: YYYY-MM-DD)";
  }

  if (data.priorite && ![1, 2, 3].includes(data.priorite)) {
    errors.priorite = "Priorité invalide";
  }

  return errors;
};
