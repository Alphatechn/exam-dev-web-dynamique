// Page Mes tâches - Liste de toutes les tâches assignées à l'utilisateur
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import * as api from "@/services/api";
import type { Task } from "@/types";
import { useToast } from "@/hooks/use-toast";

// Configuration des statuts
interface StatutConfig {
  label: string;
  variant: "outline" | "secondary" | "default";
  icon: React.ComponentType<{ className?: string }>;
}

const statutConfig: Record<string, StatutConfig> = {
  a_faire: { label: "À faire", variant: "outline", icon: AlertCircle },
  en_cours: { label: "En cours", variant: "secondary", icon: Clock },
  termine: { label: "Terminé", variant: "default", icon: CheckCircle2 },
};

const MyTasksPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("tous");
  const { toast } = useToast();

  // Charger mes tâches
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getMyTasks();
        setTasks(res);
      } catch {
        toast({
          title: "Erreur",
          description: "Impossible de charger vos tâches",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  // Filtrage et recherche
  const filteredTasks = useMemo(() => {
    let result = tasks;
    if (filterStatut !== "tous")
      result = result.filter((t) => t.statut === filterStatut);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((t) => t.titre.toLowerCase().includes(q));
    }
    return result;
  }, [tasks, filterStatut, search]);

  // Changer le statut d'une tâche
  const handleStatusChange = async (taskId: number, newStatus: string) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, statut: newStatus as Task["statut"] } : t,
        ),
      );
      toast({ title: "Statut mis à jour" });
    } catch (error: Error | unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Erreur lors de la mise à jour";
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="font-display text-2xl font-bold">Mes tâches</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {tasks.length} tâche{tasks.length > 1 ? "s" : ""} assignée
          {tasks.length > 1 ? "s" : ""}
        </p>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filterStatut} onValueChange={setFilterStatut}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les statuts</SelectItem>
            <SelectItem value="a_faire">À faire</SelectItem>
            <SelectItem value="en_cours">En cours</SelectItem>
            <SelectItem value="termine">Terminé</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Liste */}
      {filteredTasks.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="py-8 text-center text-muted-foreground">
            Aucune tâche trouvée
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredTasks.map((task) => {
            const config = statutConfig[task.statut] || statutConfig.a_faire;
            const StatusIcon = config.icon;
            return (
              <Card key={task.id} className="glass-card hover-lift">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <StatusIcon className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm break-words">
                          {task.titre}
                        </p>
                        {task.projet && (
                          <Link
                            to={`/projects/${task.projet.id}`}
                            className="text-xs text-primary hover:underline mt-0.5 inline-block"
                          >
                            {task.projet.titre}
                          </Link>
                        )}
                        {task.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                          {(() => {
                            const a = task.assigne_a;
                            const assignee =
                              a && typeof a === "object"
                                ? a
                                : task.assigneA ?? null;
                            return assignee ? (
                              <span>
                                Assigné à :{" "}
                                <strong className="text-foreground">
                                  {assignee.name}
                                </strong>
                              </span>
                            ) : null;
                          })()}
                          {task.echeance && (
                            <span>
                              Échéance :{" "}
                              {new Date(task.echeance).toLocaleDateString(
                                "fr-FR",
                              )}
                            </span>
                          )}
                          <span>Priorité : {task.priorite}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:shrink-0 sm:ml-auto">
                      <Badge variant={config.variant}>{config.label}</Badge>
                      <Select
                        value={task.statut}
                        onValueChange={(v) => handleStatusChange(task.id, v)}
                      >
                        <SelectTrigger className="h-8 w-28 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="a_faire">À faire</SelectItem>
                          <SelectItem value="en_cours">En cours</SelectItem>
                          <SelectItem value="termine">Terminé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTasksPage;
