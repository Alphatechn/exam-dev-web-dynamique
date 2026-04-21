// Page Calendrier - Vue mensuelle des échéances
import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import * as api from "@/services/api";
import type { Project, Task } from "@/types";
import TaskDetailDialog from "@/components/TaskDetailDialog";

const dayLabels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const statutColor: Record<string, string> = {
  a_faire: "bg-accent text-accent-foreground",
  en_cours: "bg-secondary text-secondary-foreground",
  termine: "bg-primary text-primary-foreground",
};

const CalendarPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [filterProject, setFilterProject] = useState<string>("tous");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [projRes, myTasks] = await Promise.all([
          api.getProjects({ per_page: 100 }),
          api.getMyTasks(),
        ]);
        setProjects(projRes.data);
        // Charger toutes les tâches de tous les projets accessibles
        const allTasks = await Promise.all(
          projRes.data.map((p) =>
            api.getProjectTasks(p.id).catch(() => [] as Task[]),
          ),
        );
        const flat = allTasks.flat();
        // Fusionner avec mes tâches (déduplication par id)
        const map = new Map<number, Task>();
        [...flat, ...myTasks].forEach((t) => map.set(t.id, t));
        setTasks(Array.from(map.values()));
      } catch {
        // silencieux
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Filtrage
  const filteredTasks = useMemo(() => {
    if (filterProject === "tous") return tasks;
    return tasks.filter((t) => String(t.projet_id) === filterProject);
  }, [tasks, filterProject]);

  // Construction du mois
  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    // Lundi = 1, dimanche = 0 → on aligne sur lundi
    const startWeekday = (firstOfMonth.getDay() + 6) % 7;
    const totalDays = lastOfMonth.getDate();
    const arr: { date: Date | null; tasks: Task[] }[] = [];

    for (let i = 0; i < startWeekday; i++) arr.push({ date: null, tasks: [] });
    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      const iso = date.toISOString().split("T")[0];
      const dayTasks = filteredTasks.filter(
        (t) => t.echeance && t.echeance.split("T")[0] === iso,
      );
      arr.push({ date, tasks: dayTasks });
    }
    while (arr.length % 7 !== 0) arr.push({ date: null, tasks: [] });
    return arr;
  }, [cursor, filteredTasks]);

  const monthLabel = cursor.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  const today = new Date();
  const isToday = (d: Date) =>
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-primary" /> Calendrier
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Vue mensuelle des échéances de tâches
          </p>
        </div>
        <Select value={filterProject} onValueChange={setFilterProject}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les projets</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.titre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="font-display text-lg capitalize">
            {monthLabel}
          </CardTitle>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() =>
                setCursor(
                  new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1),
                )
              }
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => {
                const d = new Date();
                setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
              }}
            >
              Aujourd'hui
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() =>
                setCursor(
                  new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1),
                )
              }
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayLabels.map((d) => (
              <div
                key={d}
                className="text-[10px] sm:text-xs font-semibold text-muted-foreground text-center py-1"
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => (
              <div
                key={i}
                className={`min-h-[70px] sm:min-h-[90px] rounded-md border p-1 text-xs ${
                  cell.date
                    ? isToday(cell.date)
                      ? "border-primary bg-primary/5"
                      : "border-border bg-muted/20"
                    : "border-transparent"
                }`}
              >
                {cell.date && (
                  <>
                    <div
                      className={`text-[10px] sm:text-xs font-semibold mb-1 ${
                        isToday(cell.date) ? "text-primary" : ""
                      }`}
                    >
                      {cell.date.getDate()}
                    </div>
                    <div className="space-y-0.5">
                      {cell.tasks.slice(0, 3).map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedTask(t)}
                          className={`w-full text-left text-[9px] sm:text-[10px] px-1 py-0.5 rounded truncate hover:opacity-80 transition ${
                            statutColor[t.statut] ?? "bg-muted"
                          }`}
                          title={t.titre}
                        >
                          {t.titre}
                        </button>
                      ))}
                      {cell.tasks.length > 3 && (
                        <p className="text-[9px] text-muted-foreground px-1">
                          +{cell.tasks.length - 3}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Légende */}
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-accent" /> À faire
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-secondary" /> En cours
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary" /> Terminé
        </span>
      </div>

      <TaskDetailDialog
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
};

export default CalendarPage;
