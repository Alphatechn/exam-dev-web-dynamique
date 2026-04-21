// Page détail d'un projet : infos, membres, tâches
// Règle métier : seul le créateur du projet peut le modifier/supprimer/gérer les membres
// Seul le créateur du projet ou l'assigné peut modifier une tâche
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit,
  Loader2,
  Users,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  UserPlus,
  X,
  FileDown,
  MessageSquare,
} from "lucide-react";
import * as api from "@/services/api";
import type {
  Project,
  Task,
  CreateTaskData,
  ProjectStatus,
  TaskStatus,
  TaskPriority,
  User,
} from "@/types";
import { useToast } from "@/hooks/use-toast";
import UserSearch from "@/components/UserSearch";
import TaskCharts from "@/components/TaskCharts";
import TaskDetailDialog from "@/components/TaskDetailDialog";
import { exportProjectToPdf } from "@/lib/exportPdf";

interface StatutConfig {
  label: string;
  variant: "outline" | "secondary" | "default";
  icon: React.ComponentType<{ className?: string }>;
}

const statutConfig: Record<TaskStatus, StatutConfig> = {
  a_faire: { label: "À faire", variant: "outline", icon: AlertCircle },
  en_cours: { label: "En cours", variant: "secondary", icon: Clock },
  termine: { label: "Terminé", variant: "default", icon: CheckCircle2 },
};

// Normalise assigne_a (qui peut être un id, un objet User ou null) en id
const getAssigneId = (a: number | User | null | undefined): number | null => {
  if (a == null) return null;
  if (typeof a === "number") return a;
  return a.id;
};

// Récupère l'objet User assigné si disponible (depuis assigne_a objet ou assigneA)
const getAssigneUser = (task: Task): User | null => {
  if (task.assigne_a && typeof task.assigne_a === "object") return task.assigne_a;
  return task.assigneA ?? null;
};

const ProjectDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatut, setFilterStatut] = useState<"tous" | TaskStatus>("tous");

  // Dialogues
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [detailTask, setDetailTask] = useState<Task | null>(null);

  const [creating, setCreating] = useState(false);
  const [newMembers, setNewMembers] = useState<User[]>([]);

  // Formulaire nouvelle tâche
  const [newTask, setNewTask] = useState<CreateTaskData>({
    titre: "",
    description: "",
    statut: "a_faire",
    priorite: 2,
  });

  // Formulaire édition projet
  const [editData, setEditData] = useState<{
    titre: string;
    description: string;
    statut: ProjectStatus;
  }>({ titre: "", description: "", statut: "actif" });

  // Charger projet et tâches
  const loadProject = async () => {
    if (!id) return;
    try {
      const [proj, tks] = await Promise.all([
        api.getProject(Number(id)),
        api.getProjectTasks(Number(id)),
      ]);
      setProject(proj);
      setTasks(tks);
      setEditData({
        titre: proj.titre,
        description: proj.description,
        statut: proj.statut,
      });
    } catch {
      toast({
        title: "Erreur",
        description: "Projet introuvable",
        variant: "destructive",
      });
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Permissions : seul le créateur a tous les droits sur le projet
  const isCreator = project?.createur_id === user?.id;
  const isMember = project?.membres?.some((m) => m.id === user?.id) ?? false;

  // Tâches filtrées
  const filteredTasks =
    filterStatut === "tous"
      ? tasks
      : tasks.filter((t) => t.statut === filterStatut);

  // ============= HANDLERS =============

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setCreating(true);
    try {
      await api.createTask(Number(id), newTask);
      toast({ title: "Tâche créée avec succès" });
      setTaskDialogOpen(false);
      setNewTask({
        titre: "",
        description: "",
        statut: "a_faire",
        priorite: 2,
      });
      loadProject();
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de création",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await api.updateProject(Number(id), editData);
      toast({ title: "Projet mis à jour" });
      setEditProjectOpen(false);
      loadProject();
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de mise à jour",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProject = async () => {
    if (!id) return;
    try {
      await api.deleteProject(Number(id));
      toast({ title: "Projet supprimé" });
      navigate("/projects");
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de suppression",
        variant: "destructive",
      });
    }
  };

  const handleStatusChange = async (taskId: number, newStatus: TaskStatus) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, statut: newStatus } : t)),
      );
      toast({ title: "Statut mis à jour" });
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de mise à jour",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      await api.deleteTask(taskId);
      toast({ title: "Tâche supprimée" });
      loadProject();
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de suppression",
        variant: "destructive",
      });
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTask) return;
    try {
      await api.updateTask(editTask.id, {
        titre: editTask.titre,
        description: editTask.description,
        statut: editTask.statut,
        priorite: editTask.priorite,
        echeance: editTask.echeance,
        assigne_a: getAssigneId(editTask.assigne_a),
      });
      toast({ title: "Tâche mise à jour" });
      setEditTask(null);
      loadProject();
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de mise à jour",
        variant: "destructive",
      });
    }
  };

  // Ajouter plusieurs membres en chaîne
  const handleAddMembers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || newMembers.length === 0) return;
    try {
      await Promise.all(
        newMembers.map((u) => api.addMember(Number(id), u.id)),
      );
      toast({
        title: "Succès",
        description: `${newMembers.length} membre(s) ajouté(s)`,
      });
      setNewMembers([]);
      setMemberDialogOpen(false);
      loadProject();
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur lors de l'ajout",
        variant: "destructive",
      });
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!id) return;
    try {
      await api.removeMember(Number(id), userId);
      toast({ title: "Membre retiré" });
      loadProject();
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur lors du retrait",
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

  if (!project) return null;

  // Peut éditer une tâche : créateur du projet OU assigné de la tâche
  const canEditTask = (t: Task) => {
    const assigneId = getAssigneId(t.assigne_a);
    return isCreator || (assigneId !== null && assigneId === user?.id);
  };

  return (
    <div className="space-y-6 w-full">
      {/* Bouton retour + actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Button
          variant="ghost"
          onClick={() => navigate("/projects")}
          className="gap-2 self-start"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Button>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => project && exportProjectToPdf(project, tasks)}
          >
            <FileDown className="w-4 h-4 mr-1" /> Export PDF
          </Button>
        </div>

        {isCreator && (
          <div className="flex gap-2 flex-wrap">
            <Dialog open={editProjectOpen} onOpenChange={setEditProjectOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-1" /> Modifier
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-display">
                    Modifier le projet
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleEditProject} className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label>Titre</Label>
                    <Input
                      value={editData.titre}
                      onChange={(e) =>
                        setEditData({ ...editData, titre: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={editData.description}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          description: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Statut</Label>
                    <Select
                      value={editData.statut}
                      onValueChange={(v) =>
                        setEditData({
                          ...editData,
                          statut: v as ProjectStatus,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="actif">Actif</SelectItem>
                        <SelectItem value="archive">Archivé</SelectItem>
                        <SelectItem value="termine">Terminé</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full">
                    Enregistrer
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-1" /> Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer ce projet ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible. Toutes les tâches associées
                    seront également supprimées.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteProject}>
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {/* Infos projet */}
      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3 mb-4">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl sm:text-2xl font-bold break-words">
                {project.titre}
              </h1>
              <p className="text-muted-foreground mt-1 break-words">
                {project.description}
              </p>
            </div>
            <Badge
              variant={project.statut === "actif" ? "default" : "secondary"}
              className="shrink-0"
            >
              {project.statut}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              {project.stats?.total_membres ?? project.membres?.length ?? 0}{" "}
              membre
              {(project.membres?.length ?? 0) > 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <ListTodo className="w-4 h-4" />
              {project.stats?.total_taches ?? tasks.length} tâche
              {tasks.length > 1 ? "s" : ""}
            </span>
            {project.createur && (
              <span>
                Créé par <strong>{project.createur.name}</strong>
              </span>
            )}
          </div>

          {project.stats && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 pt-4 border-t border-border">
              <div className="text-center p-2 rounded-lg bg-muted/40">
                <p className="text-xs text-muted-foreground">À faire</p>
                <p className="text-lg font-bold">
                  {project.stats.taches_a_faire}
                </p>
              </div>
              <div className="text-center p-2 rounded-lg bg-muted/40">
                <p className="text-xs text-muted-foreground">En cours</p>
                <p className="text-lg font-bold">
                  {project.stats.taches_en_cours}
                </p>
              </div>
              <div className="text-center p-2 rounded-lg bg-muted/40">
                <p className="text-xs text-muted-foreground">Terminées</p>
                <p className="text-lg font-bold">
                  {project.stats.taches_terminees}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Graphiques projet */}
      {tasks.length > 0 && <TaskCharts tasks={tasks} showLine />}

      {/* Membres */}
      <Card className="glass-card">
        <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
          <CardTitle className="font-display text-base">Membres</CardTitle>
          {isCreator && (
            <Dialog open={memberDialogOpen} onOpenChange={setMemberDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <UserPlus className="w-4 h-4 mr-1" /> Ajouter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-display">
                    Ajouter des membres
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddMembers} className="space-y-4 mt-2">
                  <UserSearch
                    selected={newMembers}
                    onChange={setNewMembers}
                    excludeIds={project.membres?.map((m) => m.id) ?? []}
                    placeholder="Rechercher par nom..."
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={newMembers.length === 0}
                  >
                    Ajouter {newMembers.length || ""}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardHeader>
        <CardContent>
          {project.membres && project.membres.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {project.membres.map((membre) => (
                <div
                  key={membre.id}
                  className="flex items-center gap-2 bg-muted rounded-full pl-1 pr-3 py-1"
                >
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                    {membre.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm">{membre.name}</span>
                  {isCreator && membre.id !== project.createur_id && (
                    <button
                      onClick={() => handleRemoveMember(membre.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      title="Retirer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Aucun membre</p>
          )}
        </CardContent>
      </Card>

      {/* Section tâches */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Tâches</h2>
          <div className="flex flex-col sm:flex-row gap-2">
            <Select
              value={filterStatut}
              onValueChange={(v) =>
                setFilterStatut(v as "tous" | TaskStatus)
              }
            >
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Filtrer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous</SelectItem>
                <SelectItem value="a_faire">À faire</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="termine">Terminé</SelectItem>
              </SelectContent>
            </Select>

            {(isCreator || isMember) && (
              <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-1" /> Tâche
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="font-display">
                      Nouvelle tâche
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateTask} className="space-y-4 mt-2">
                    <div className="space-y-2">
                      <Label>Titre</Label>
                      <Input
                        value={newTask.titre}
                        onChange={(e) =>
                          setNewTask({ ...newTask, titre: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={newTask.description}
                        onChange={(e) =>
                          setNewTask({
                            ...newTask,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Statut</Label>
                        <Select
                          value={newTask.statut}
                          onValueChange={(v) =>
                            setNewTask({
                              ...newTask,
                              statut: v as TaskStatus,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="a_faire">À faire</SelectItem>
                            <SelectItem value="en_cours">En cours</SelectItem>
                            <SelectItem value="termine">Terminé</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Priorité</Label>
                        <Select
                          value={String(newTask.priorite)}
                          onValueChange={(v) =>
                            setNewTask({
                              ...newTask,
                              priorite: Number(v) as TaskPriority,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Haute</SelectItem>
                            <SelectItem value="2">Moyenne</SelectItem>
                            <SelectItem value="3">Basse</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Échéance</Label>
                      <Input
                        type="date"
                        value={newTask.echeance || ""}
                        onChange={(e) =>
                          setNewTask({ ...newTask, echeance: e.target.value })
                        }
                      />
                    </div>
                    {project.membres && project.membres.length > 0 && (
                      <div className="space-y-2">
                        <Label>Assigner à</Label>
                        <Select
                          value={
                            newTask.assigne_a ? String(newTask.assigne_a) : ""
                          }
                          onValueChange={(v) =>
                            setNewTask({ ...newTask, assigne_a: Number(v) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un membre" />
                          </SelectTrigger>
                          <SelectContent>
                            {project.membres.map((m) => (
                              <SelectItem key={m.id} value={String(m.id)}>
                                {m.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={creating}
                    >
                      {creating && (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      )}
                      Créer la tâche
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Liste des tâches */}
        {filteredTasks.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune tâche
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => {
              const config = statutConfig[task.statut] || statutConfig.a_faire;
              const StatusIcon = config.icon;
              const editable = canEditTask(task);
              return (
                <Card key={task.id} className="glass-card hover-lift">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <StatusIcon className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setDetailTask(task)}
                              className="font-medium text-sm break-words text-left hover:text-primary transition-colors"
                            >
                              {task.titre}
                            </button>
                            <Badge
                              variant={config.variant}
                              className="shrink-0"
                            >
                              {config.label}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                            {(() => {
                              const assignee = getAssigneUser(task);
                              const assigneId = getAssigneId(task.assigne_a);
                              const fallback =
                                assigneId != null
                                  ? project.membres?.find(
                                      (m) => m.id === assigneId,
                                    )
                                  : null;
                              const display = assignee ?? fallback;
                              return display ? (
                                <span className="inline-flex items-center gap-1">
                                  <Users className="w-3 h-3" />
                                  Assigné à :{" "}
                                  <strong className="text-foreground">
                                    {display.name}
                                  </strong>
                                </span>
                              ) : (
                                <span className="italic">Non assignée</span>
                              );
                            })()}
                            {task.echeance && (
                              <span>
                                Échéance :{" "}
                                {new Date(task.echeance).toLocaleDateString(
                                  "fr-FR",
                                )}
                              </span>
                            )}
                            <span>
                              Priorité :{" "}
                              {task.priorite === 1
                                ? "Haute"
                                : task.priorite === 2
                                  ? "Moyenne"
                                  : "Basse"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:shrink-0 sm:ml-auto">
                        <Select
                          value={task.statut}
                          disabled={!editable}
                          onValueChange={(v) =>
                            handleStatusChange(task.id, v as TaskStatus)
                          }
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
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setDetailTask(task)}
                          title="Commentaires & fichiers"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </Button>
                        {editable && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setEditTask(task)}
                            title="Modifier"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        {isCreator && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive/70 hover:text-destructive"
                            onClick={() => handleDeleteTask(task.id)}
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialogue édition tâche */}
      <Dialog open={!!editTask} onOpenChange={(o) => !o && setEditTask(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">Modifier la tâche</DialogTitle>
          </DialogHeader>
          {editTask && (
            <form onSubmit={handleUpdateTask} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Titre</Label>
                <Input
                  value={editTask.titre}
                  onChange={(e) =>
                    setEditTask({ ...editTask, titre: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={editTask.description}
                  onChange={(e) =>
                    setEditTask({ ...editTask, description: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Statut</Label>
                  <Select
                    value={editTask.statut}
                    onValueChange={(v) =>
                      setEditTask({ ...editTask, statut: v as TaskStatus })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="a_faire">À faire</SelectItem>
                      <SelectItem value="en_cours">En cours</SelectItem>
                      <SelectItem value="termine">Terminé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priorité</Label>
                  <Select
                    value={String(editTask.priorite)}
                    onValueChange={(v) =>
                      setEditTask({
                        ...editTask,
                        priorite: Number(v) as TaskPriority,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Haute</SelectItem>
                      <SelectItem value="2">Moyenne</SelectItem>
                      <SelectItem value="3">Basse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Échéance</Label>
                <Input
                  type="date"
                  value={editTask.echeance?.split("T")[0] || ""}
                  onChange={(e) =>
                    setEditTask({ ...editTask, echeance: e.target.value })
                  }
                />
              </div>
              {project.membres && project.membres.length > 0 && (
                <div className="space-y-2">
                  <Label>Assigner à</Label>
                  <Select
                    value={(() => {
                      const id = getAssigneId(editTask.assigne_a);
                      return id != null ? String(id) : "none";
                    })()}
                    onValueChange={(v) =>
                      setEditTask({
                        ...editTask,
                        assigne_a: v === "none" ? null : Number(v),
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un membre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Non assignée</SelectItem>
                      {project.membres.map((m) => (
                        <SelectItem key={m.id} value={String(m.id)}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Button type="submit" className="w-full">
                Enregistrer les modifications
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialogue détail tâche : commentaires + pièces jointes */}
      <TaskDetailDialog
        task={detailTask}
        onClose={() => setDetailTask(null)}
      />
    </div>
  );
};

export default ProjectDetailPage;
