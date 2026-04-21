// Composant de recherche d'utilisateurs avec sélection multiple par nom
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, X, Loader2 } from "lucide-react";
import * as api from "@/services/api";
import type { User } from "@/types";

interface UserSearchProps {
  selected: User[];
  onChange: (users: User[]) => void;
  excludeIds?: number[];
  placeholder?: string;
}

const UserSearch = ({
  selected,
  onChange,
  excludeIds = [],
  placeholder = "Rechercher par nom ou email...",
}: UserSearchProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Recherche serveur avec debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const users = await api.searchUsers(query);
        setResults(users);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // IDs déjà sélectionnés ou exclus
  const skipIds = new Set([...selected.map((u) => u.id), ...excludeIds]);
  const visible = results.filter((u) => !skipIds.has(u.id));

  const addUser = (u: User) => {
    onChange([...selected, u]);
    setQuery("");
    setResults([]);
  };

  const removeUser = (id: number) => {
    onChange(selected.filter((u) => u.id !== id));
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
        )}

        {/* Résultats déroulants */}
        {open && query && (
          <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-md shadow-lg max-h-56 overflow-y-auto">
            {visible.length === 0 && !loading ? (
              <p className="text-sm text-muted-foreground p-3">
                Aucun utilisateur
              </p>
            ) : (
              visible.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => addUser(u)}
                  className="w-full text-left px-3 py-2 hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {u.email}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Sélectionnés */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {selected.map((u) => (
            <Badge
              key={u.id}
              variant="secondary"
              className="gap-1 pr-1 py-1 pl-2"
            >
              {u.name}
              <button
                type="button"
                onClick={() => removeUser(u.id)}
                className="hover:text-destructive ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserSearch;
