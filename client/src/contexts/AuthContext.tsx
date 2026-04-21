/**
 * Contexte d'authentification - Gère l'état de connexion
 * Pas de rôles : chaque utilisateur est responsable de ses propres ressources
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import type { User } from "@/types";
import * as api from "@/services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("auth_token"),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  // Charge le profil si un token existe
  const loadUser = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const userData = await api.getMe();
      setUser(userData);
      setError(null);
    } catch (err) {
      localStorage.removeItem("auth_token");
      setToken(null);
      setUser(null);
      setError(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Connexion
  const login = async (email: string, password: string) => {
    setError(null);
    const response = await api.login({ email, password });
    localStorage.setItem("auth_token", response.token);
    setToken(response.token);
    setUser(response.user);
  };

  // Inscription
  const register = async (name: string, email: string, password: string) => {
    setError(null);
    const response = await api.register({
      name,
      email,
      password,
      password_confirmation: password,
    });
    localStorage.setItem("auth_token", response.token);
    setToken(response.token);
    setUser(response.user);
  };

  // Déconnexion appareil actuel
  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Continue même en cas d'échec
    } finally {
      localStorage.removeItem("auth_token");
      setToken(null);
      setUser(null);
    }
  };

  // Déconnexion partout
  const logoutAll = async () => {
    try {
      await api.logoutAll();
    } catch {
      // Continue
    } finally {
      localStorage.removeItem("auth_token");
      setToken(null);
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => setUser(updatedUser);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        logoutAll,
        updateUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return context;
};
