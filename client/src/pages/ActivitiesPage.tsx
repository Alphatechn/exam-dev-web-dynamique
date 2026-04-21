// Page Activités - Historique des actions
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, FileText, MessageSquare, Paperclip, ListTodo } from "lucide-react";
import * as api from "@/services/api";
import type { Activity } from "@/types";

const subjectIcon = (type: string) => {
  if (type.toLowerCase().includes("comment")) return MessageSquare;
  if (type.toLowerCase().includes("attachment")) return Paperclip;
  if (type.toLowerCase().includes("task")) return ListTodo;
  return FileText;
};

const actionVariant: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  created: "default",
  updated: "secondary",
  deleted: "destructive",
};

const ActivitiesPage = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getActivities();
        setActivities(res);
      } catch {
        // silencieux
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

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
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <History className="w-6 h-6 text-primary" /> Activités
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Historique des actions ({activities.length})
        </p>
      </div>

      {activities.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="py-8 text-center text-muted-foreground">
            Aucune activité pour le moment
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base">
              Dernières actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative border-l border-border ml-3 space-y-4">
              {activities.map((a) => {
                const Icon = subjectIcon(a.subject_type);
                return (
                  <li key={a.id} className="ml-6">
                    <span className="absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground">
                      <Icon className="w-3 h-3" />
                    </span>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <span className="text-xs text-muted-foreground">
                        {new Date(a.created_at).toLocaleString("fr-FR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                      <Badge
                        variant={actionVariant[a.action] ?? "outline"}
                        className="self-start"
                      >
                        {a.action}
                      </Badge>
                      {a.user && (
                        <span className="text-xs font-medium">
                          {a.user.name}
                        </span>
                      )}
                    </div>
                    <p className="text-sm mt-1 break-words">{a.description}</p>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ActivitiesPage;
