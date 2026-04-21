// Page Tableau de bord - Vue d'ensemble des projets et tâches
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, CheckCircle2, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import * as api from '@/services/api';
import type { Project, Task } from '@/types';
import TaskCharts from '@/components/TaskCharts';

const DashboardPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [projRes, tasksRes] = await Promise.all([
          api.getProjects({ page: 1, per_page: 5, sort_by: 'created_at', sort_order: 'desc' }),
          api.getMyTasks(),
        ]);
        setProjects(projRes.data);
        setMyTasks(tasksRes);
      } catch {
        // Erreur silencieuse, données vides
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const totalProjects = projects.length;
  const tasksAFaire = myTasks.filter((t) => t.statut === 'a_faire').length;
  const tasksEnCours = myTasks.filter((t) => t.statut === 'en_cours').length;
  const tasksTerminees = myTasks.filter((t) => t.statut === 'termine').length;

  const statsCards = [
    { label: 'Projets', value: totalProjects, icon: FolderKanban, color: 'text-primary' },
    { label: 'À faire', value: tasksAFaire, icon: AlertCircle, color: 'text-accent' },
    { label: 'En cours', value: tasksEnCours, icon: Clock, color: 'text-info' },
    { label: 'Terminées', value: tasksTerminees, icon: CheckCircle2, color: 'text-success' },
  ];

  const statutLabel: Record<string, string> = { a_faire: 'À faire', en_cours: 'En cours', termine: 'Terminé' };
  const statutVariant: Record<string, 'default' | 'secondary' | 'outline'> = { a_faire: 'outline', en_cours: 'secondary', termine: 'default' };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">
          Bonjour, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1">Voici un aperçu de vos projets et tâches</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statsCards.map((stat) => (
          <Card key={stat.label} className="glass-card hover-lift">
            <CardContent className="p-4 lg:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">{stat.label}</p>
                  <p className="text-xl sm:text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <stat.icon className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 ${stat.color} opacity-80`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Graphiques */}
      {myTasks.length > 0 && <TaskCharts tasks={myTasks} showLine />}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Projets récents */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="font-display text-lg">Projets récents</CardTitle>
            <Link to="/projects" className="text-sm text-primary hover:underline flex items-center gap-1">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Aucun projet pour le moment</p>
            ) : (
              projects.slice(0, 5).map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{project.titre}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{project.description}</p>
                  </div>
                  <Badge variant={project.statut === 'actif' ? 'default' : 'secondary'} className="shrink-0">
                    {project.statut}
                  </Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        {/* Mes tâches */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="font-display text-lg">Mes tâches</CardTitle>
            <Link to="/my-tasks" className="text-sm text-primary hover:underline flex items-center gap-1">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {myTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Aucune tâche assignée</p>
            ) : (
              myTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{task.titre}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {task.projet?.titre ?? `Priorité ${task.priorite}`}
                    </p>
                  </div>
                  <Badge variant={statutVariant[task.statut] || 'outline'} className="shrink-0">
                    {statutLabel[task.statut] || task.statut}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
