/**
 * Types TypeScript pour l'application GestPro
 * Synchronisés avec la documentation API Laravel
 * Pas de rôles : chaque utilisateur est responsable de ses propres créations
 */

// ============================================
// UTILISATEURS & AUTHENTIFICATION
// ============================================

/** Interface utilisateur */
export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null;
  date_inscription?: string;
  created_at?: string;
  updated_at?: string;
}

/** Réponse d'authentification */
export interface AuthResponse {
  message?: string;
  user: User;
  token: string;
}

/** Données du formulaire d'inscription */
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

/** Données du formulaire de connexion */
export interface LoginData {
  email: string;
  password: string;
}

/** Données pour mettre à jour le profil */
export interface UpdateProfileData {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
}

// ============================================
// PROJETS
// ============================================

/** Statut possible d'un projet */
export type ProjectStatus = "actif" | "archive" | "termine";

/** Interface projet */
export interface Project {
  id: number;
  titre: string;
  description: string;
  createur_id: number;
  statut: ProjectStatus;
  created_at: string;
  updated_at: string;
  createur?: User;
  membres?: User[];
  taches?: Task[];
  stats?: ProjectStats;
}

/** Statistiques d'un projet */
export interface ProjectStats {
  total_taches: number;
  taches_terminees: number;
  taches_en_cours: number;
  taches_a_faire: number;
  total_membres: number;
}

/** Données pour créer/modifier un projet */
export interface CreateProjectData {
  titre: string;
  description: string;
  statut?: ProjectStatus;
  members?: number[];
}

/** Filtres pour la liste des projets */
export interface ProjectFilters {
  page?: number;
  per_page?: number;
  search?: string;
  statut?: ProjectStatus;
  sort_by?: "created_at" | "titre" | "updated_at";
  sort_order?: "asc" | "desc";
  [key: string]: unknown;
}

// ============================================
// TÂCHES
// ============================================

/** Statut possible d'une tâche */
export type TaskStatus = "a_faire" | "en_cours" | "termine";

/** Priorité possible d'une tâche : 1=haute, 2=moyenne, 3=basse */
export type TaskPriority = 1 | 2 | 3;

/** Interface tâche.
 *  Note: l'API peut renvoyer `assigne_a` soit comme un id (number),
 *  soit comme un objet User complet (avec id, name, email...).
 */
export interface Task {
  id: number;
  projet_id: number;
  titre: string;
  description: string;
  assigne_a: number | User | null;
  assigneA?: User | null;
  statut: TaskStatus;
  echeance: string | null;
  priorite: TaskPriority;
  created_at: string;
  updated_at: string;
  projet?: Project;
}

/** Données pour créer/modifier une tâche */
export interface CreateTaskData {
  titre: string;
  description: string;
  assigne_a?: number | null;
  statut?: TaskStatus;
  echeance?: string | null;
  priorite: TaskPriority;
}

/** Filtres pour la liste des tâches */
export interface TaskFilters {
  statut?: TaskStatus;
  assigne_a?: number;
  priorite?: TaskPriority;
  sort_by?: "created_at" | "echeance" | "priorite";
  sort_order?: "asc" | "desc";
  [key: string]: unknown;
}

// ============================================
// RÉPONSES API
// ============================================

/** Réponse paginée standard (Laravel) */
export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
  next_page_url?: string | null;
  prev_page_url?: string | null;
}

/** Erreur API standard */
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

/** Réponse avec message (Laravel) */
export interface MessageResponse {
  message: string;
}

/** Réponse projet avec message */
export interface ProjectResponse extends MessageResponse {
  project: Project;
}

/** Réponse tâche avec message */
export interface TaskResponse extends MessageResponse {
  task: Task;
}

/** Réponse utilisateur avec message */
export interface UserResponse extends MessageResponse {
  user: User;
}

// ============================================
// COMMENTAIRES
// ============================================

/** Interface commentaire */
export interface Comment {
  id: number;
  task_id: number;
  user_id: number;
  contenu: string;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface CommentResponse extends MessageResponse {
  comment: Comment;
}

// ============================================
// PIÈCES JOINTES
// ============================================

/** Interface attachement */
export interface Attachment {
  id: number;
  task_id: number;
  user_id: number;
  nom_fichier: string;
  chemin_stockage: string;
  type_mime: string;
  taille: number;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface AttachmentResponse extends MessageResponse {
  attachment: Attachment;
}

// ============================================
// ACTIVITÉS
// ============================================

/** Interface activité (historique) */
export interface Activity {
  id: number;
  user_id: number;
  subject_type: string;
  subject_id: number;
  action: string;
  description: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  user?: User;
}
