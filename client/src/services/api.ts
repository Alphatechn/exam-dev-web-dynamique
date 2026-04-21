/**
 * Service API - Gestion des appels vers le backend Laravel
 * Centralise tous les appels API avec gestion d'erreurs et d'authentification
 */

import type {
  AuthResponse,
  LoginData,
  RegisterData,
  User,
  Project,
  PaginatedResponse,
  CreateProjectData,
  Task,
  CreateTaskData,
  ProjectFilters,
  TaskFilters,
  MessageResponse,
  ProjectResponse,
  TaskResponse,
  UserResponse,
  UpdateProfileData,
  ApiError,
  Comment,
  CommentResponse,
  Attachment,
  AttachmentResponse,
  Activity,
} from "@/types";

// URL de base de l'API (configurable via VITE_API_URL)
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

/**
 * Récupère le token depuis le localStorage
 */
const getToken = (): string | null => {
  try {
    return localStorage.getItem("auth_token");
  } catch {
    return null;
  }
};

/**
 * Récupère les en-têtes HTTP par défaut
 */
const getHeaders = (): HeadersInit => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
};

/**
 * Construit une querystring à partir d'un objet
 */
const buildQuery = (params?: Record<string, unknown>): string => {
  if (!params) return "";
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== "" && v !== null,
  );
  if (!entries.length) return "";
  return (
    "?" +
    entries
      .map(
        ([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`,
      )
      .join("&")
  );
};

/**
 * Fonction utilitaire pour les requêtes API
 * Gère les erreurs, l'authentification et les validations
 */
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: { ...getHeaders(), ...options.headers },
    });

    // Gestion des erreurs HTTP
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      // Erreur de validation (422)
      if (response.status === 422 && errorData.errors) {
        const validationMessages = Object.entries(errorData.errors)
          .map(([field, messages]) => {
            const msgs = Array.isArray(messages) ? messages : [messages];
            return msgs.join(", ");
          })
          .join(" | ");
        throw new Error(
          validationMessages || errorData.message || "Erreur de validation",
        );
      }

      // Authentification échouée
      if (response.status === 401) {
        if (getToken()) {
          localStorage.removeItem("auth_token");
          // Redirection vers login (différente selon contexte)
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
        }
        throw new Error("Authentification échouée");
      }

      // Autorisation refusée
      if (response.status === 403) {
        throw new Error("Vous n'avez pas la permission pour cette action");
      }

      // Ressource non trouvée
      if (response.status === 404) {
        throw new Error("Ressource non trouvée");
      }

      // Erreur serveur
      if (response.status >= 500) {
        throw new Error(
          errorData.message || "Erreur serveur. Veuillez réessayer plus tard.",
        );
      }

      const message = errorData.message || `Erreur ${response.status}`;
      throw new Error(message);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Erreur réseau ou serveur");
  }
};

// ============================================================================
// AUTHENTIFICATION
// ============================================================================

/**
 * Inscription - Créer un new compte utilisateur
 */
export const register = (data: RegisterData): Promise<AuthResponse> =>
  apiRequest("/auth/register", { method: "POST", body: JSON.stringify(data) });

/**
 * Connexion - Authentifier un utilisateur existant
 */
export const login = (data: LoginData): Promise<AuthResponse> =>
  apiRequest("/auth/login", { method: "POST", body: JSON.stringify(data) });

/**
 * Déconnexion - Déconnecter de l'appareil actuel
 */
export const logout = (): Promise<MessageResponse> =>
  apiRequest("/auth/logout", { method: "POST" });

/**
 * Déconnexion partout - Déconnecter de tous les appareils
 */
export const logoutAll = (): Promise<MessageResponse> =>
  apiRequest("/auth/logout-all", { method: "POST" });

/**
 * Récupérer le profil de l'utilisateur connecté
 */
export const getMe = (): Promise<User> => apiRequest("/auth/me");

/**
 * Mettre à jour le profil utilisateur
 */
export const updateProfile = (data: UpdateProfileData): Promise<UserResponse> =>
  apiRequest("/auth/profile", { method: "PUT", body: JSON.stringify(data) });

// ============================================================================
// PROJETS
// ============================================================================

/**
 * Récupérer la liste des projets avec filtres serveur
 */
export const getProjects = (
  filters: ProjectFilters = {},
): Promise<PaginatedResponse<Project>> =>
  apiRequest(`/projects${buildQuery(filters)}`);

/**
 * Récupérer les détails d'un projet avec statistiques
 */
export const getProject = async (id: number): Promise<Project> => {
  const res = await apiRequest<{
    project: Project;
    statistiques: import("@/types").ProjectStats;
  }>(`/projects/${id}`);
  return { ...res.project, stats: res.statistiques };
};

/**
 * Créer un nouveau projet
 */
export const createProject = (
  data: CreateProjectData,
): Promise<ProjectResponse> =>
  apiRequest("/projects", { method: "POST", body: JSON.stringify(data) });

/**
 * Modifier un projet existant
 */
export const updateProject = (
  id: number,
  data: Partial<CreateProjectData>,
): Promise<ProjectResponse> =>
  apiRequest(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) });

/**
 * Supprimer un projet définitivement
 */
export const deleteProject = (id: number): Promise<MessageResponse> =>
  apiRequest(`/projects/${id}`, { method: "DELETE" });

/**
 * Ajouter un membre à un projet
 */
export const addMember = (
  projectId: number,
  userId: number,
): Promise<MessageResponse> =>
  apiRequest(`/projects/${projectId}/members`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });

/**
 * Retirer un membre d'un projet
 */
export const removeMember = (
  projectId: number,
  userId: number,
): Promise<MessageResponse> =>
  apiRequest(`/projects/${projectId}/members/${userId}`, {
    method: "DELETE",
  });

// ============================================================================
// TÂCHES
// ============================================================================

/**
 * Récupérer les tâches d'un projet avec filtres serveur
 */
export const getProjectTasks = (
  projectId: number,
  filters: TaskFilters = {},
): Promise<Task[]> =>
  apiRequest(`/projects/${projectId}/tasks${buildQuery(filters)}`);

/**
 * Créer une nouvelle tâche
 */
export const createTask = (
  projectId: number,
  data: CreateTaskData,
): Promise<TaskResponse> =>
  apiRequest(`/projects/${projectId}/tasks`, {
    method: "POST",
    body: JSON.stringify(data),
  });

/**
 * Récupérer les détails d'une tâche
 */
export const getTask = (id: number): Promise<Task> =>
  apiRequest(`/tasks/${id}`);

/**
 * Modifier une tâche
 */
export const updateTask = (
  id: number,
  data: Partial<CreateTaskData>,
): Promise<TaskResponse> =>
  apiRequest(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) });

/**
 * Changer uniquement le statut d'une tâche (idéal pour drag & drop)
 */
export const updateTaskStatus = (
  id: number,
  statut: string,
): Promise<TaskResponse> =>
  apiRequest(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ statut }),
  });

/**
 * Supprimer une tâche définitivement
 */
export const deleteTask = (id: number): Promise<MessageResponse> =>
  apiRequest(`/tasks/${id}`, { method: "DELETE" });

/**
 * Récupérer les tâches assignées à l'utilisateur connecté
 */
export const getMyTasks = (): Promise<Task[]> =>
  apiRequest("/tasks/me/assigned");

// ============================================================================
// UTILISATEURS
// ============================================================================

/**
 * Chercher des utilisateurs par nom (pour ajouter des membres)
 */
export const searchUsers = (search?: string): Promise<User[]> => {
  const query = search ? { search } : {};
  return apiRequest(`/users${buildQuery(query)}`);
};

// ============================================================================
// COMMENTAIRES
// ============================================================================

/** Lister les commentaires d'une tâche */
export const getTaskComments = (taskId: number): Promise<Comment[]> =>
  apiRequest(`/tasks/${taskId}/comments`);

/** Ajouter un commentaire à une tâche */
export const addComment = (
  taskId: number,
  contenu: string,
): Promise<CommentResponse> =>
  apiRequest(`/tasks/${taskId}/comments`, {
    method: "POST",
    body: JSON.stringify({ contenu }),
  });

/** Supprimer un commentaire (auteur uniquement) */
export const deleteComment = (id: number): Promise<MessageResponse> =>
  apiRequest(`/comments/${id}`, { method: "DELETE" });

// ============================================================================
// PIÈCES JOINTES
// ============================================================================

/** Lister les attachements d'une tâche */
export const getTaskAttachments = (taskId: number): Promise<Attachment[]> =>
  apiRequest(`/tasks/${taskId}/attachments`);

/** Uploader un fichier sur une tâche */
export const uploadAttachment = async (
  taskId: number,
  file: File,
): Promise<AttachmentResponse> => {
  const formData = new FormData();
  formData.append("fichier", file);

  const token = getToken();
  const headers: HeadersInit = { Accept: "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(
    `${API_BASE_URL}/tasks/${taskId}/attachments`,
    { method: "POST", headers, body: formData },
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Erreur upload (${response.status})`,
    );
  }
  return response.json();
};

/** Supprimer un attachement */
export const deleteAttachment = (id: number): Promise<MessageResponse> =>
  apiRequest(`/attachments/${id}`, { method: "DELETE" });

/** URL de téléchargement d'un attachement (avec token via fetch) */
export const downloadAttachment = async (
  id: number,
  filename: string,
): Promise<void> => {
  const token = getToken();
  const headers: HeadersInit = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/attachments/${id}/download`, {
    headers,
  });
  if (!response.ok) throw new Error("Téléchargement impossible");

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

// ============================================================================
// ACTIVITÉS
// ============================================================================

/** Lister l'historique des activités */
export const getActivities = (): Promise<Activity[]> =>
  apiRequest(`/activities`);

export type { ApiError, AuthResponse, User, Project, Task, PaginatedResponse };
