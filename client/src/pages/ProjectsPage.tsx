// Page liste des projets : recherche, filtres serveur, pagination, création avec membres
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Plus,
  Search,
  Users,
  Calendar,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import * as api from "@/services/api";
import type {
  Project,
  PaginatedResponse,
  ProjectStatus,
  User,
  ProjectFilters,
} from "@/types";
import { useToast } from "@/hooks/use-toast";
import UserSearch from "@/components/UserSearch";

const ProjectsPage = () => {
  const [data, setData] = useState<PaginatedResponse<Project> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statut, setStatut] = useState<"tous" | ProjectStatus>("tous");
  const [sortBy, setSortBy] =
    useState<NonNullable<ProjectFilters["sort_by"]>>("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newProject, setNewProject] = useState<{
    titre: string;
    description: string;
    statut: ProjectStatus;
  }>({
    titre: "",
    description: "",
    statut: "actif",
  });
  const [selectedMembers, setSelectedMembers] = useState<User[]>([]);
  const { toast } = useToast();

  // Charger les projets avec filtres serveur
  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.getProjects({
        page,
        per_page: 9,
        search: search || undefined,
        statut: statut !== "tous" ? statut : undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setData(res);
    } catch {
      toast({
        title: "Erreur",
        description: "Impossible de charger les projets",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Recharge quand les filtres changent
  useEffect(() => {
    const t = setTimeout(loadProjects, search ? 300 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, statut, sortBy, sortOrder]);

  // Créer un nouveau projet
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.createProject({
        ...newProject,
        members: selectedMembers.map((u) => u.id),
      });
      toast({ title: "Succès", description: res.message });
      setDialogOpen(false);
      setNewProject({ titre: "", description: "", statut: "actif" });
      setSelectedMembers([]);
      loadProjects();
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

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-6 w-full">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Projets</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {data?.total ?? 0} projet{(data?.total ?? 0) > 1 ? "s" : ""} au
            total
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> Nouveau projet
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">
                Créer un projet
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Titre</Label>
                <Input
                  value={newProject.titre}
                  onChange={(e) =>
                    setNewProject({ ...newProject, titre: e.target.value })
                  }
                  placeholder="Nom du projet"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      description: e.target.value,
                    })
                  }
                  placeholder="Décrivez le projet..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Statut</Label>
                <Select
                  value={newProject.statut}
                  onValueChange={(v) =>
                    setNewProject({
                      ...newProject,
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
              <div className="space-y-2">
                <Label>Membres (optionnel)</Label>
                <UserSearch
                  selected={selectedMembers}
                  onChange={setSelectedMembers}
                  placeholder="Rechercher un membre par nom..."
                />
              </div>
              <Button type="submit" className="w-full" disabled={creating}>
                {creating && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Créer le projet
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Recherche et filtres */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Rechercher un projet..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select
          value={statut}
          onValueChange={(v) => {
            setStatut(v as "tous" | ProjectStatus);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous statuts</SelectItem>
            <SelectItem value="actif">Actif</SelectItem>
            <SelectItem value="archive">Archivé</SelectItem>
            <SelectItem value="termine">Terminé</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={`${sortBy}:${sortOrder}`}
          onValueChange={(v) => {
            const [a, b] = v.split(":");
            setSortBy(a as NonNullable<ProjectFilters["sort_by"]>);
            setSortOrder(b as "asc" | "desc");
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created_at:desc">Plus récents</SelectItem>
            <SelectItem value="created_at:asc">Plus anciens</SelectItem>
            <SelectItem value="titre:asc">Titre (A-Z)</SelectItem>
            <SelectItem value="titre:desc">Titre (Z-A)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Liste */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !data || data.data.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Aucun projet trouvé</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`}>
              <Card className="glass-card hover-lift cursor-pointer h-full">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <h3 className="font-display font-semibold text-base leading-tight line-clamp-2">
                      {project.titre}
                    </h3>
                    <Badge
                      variant={
                        project.statut === "actif" ? "default" : "secondary"
                      }
                      className="shrink-0"
                    >
                      {project.statut}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {project.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {project.membres?.length ?? 0} membres
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(project.created_at)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.last_page > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} sur {data.last_page}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.last_page}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
