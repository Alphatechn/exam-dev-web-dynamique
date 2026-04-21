// Composant : commentaires d'une tâche
import { useEffect, useState } from "react";
import { Trash2, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/services/api";
import type { Comment } from "@/types";

const TaskComments = ({ taskId }: { taskId: number }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const res = await api.getTaskComments(taskId);
      setComments(res);
    } catch {
      // silencieux
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.addComment(taskId, content.trim());
      setComments((prev) => [...prev, res.comment]);
      setContent("");
      toast({ title: "Commentaire ajouté" });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Échec",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      toast({ title: "Commentaire supprimé" });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Échec",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-3">
      <h4 className="font-display font-semibold text-sm">
        Commentaires ({comments.length})
      </h4>

      {loading ? (
        <div className="text-xs text-muted-foreground">Chargement...</div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">Aucun commentaire</p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {comments.map((c) => (
            <div
              key={c.id}
              className="rounded-lg bg-muted/40 p-3 text-sm space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold shrink-0">
                    {c.user?.name?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                  <span className="font-medium text-xs truncate">
                    {c.user?.name ?? "Utilisateur"}
                  </span>
                  <span className="text-[10px] text-muted-foreground shrink-0">
                    {new Date(c.created_at).toLocaleString("fr-FR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
                {c.user_id === user?.id && (
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-sm break-words whitespace-pre-wrap">
                {c.contenu}
              </p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Écrire un commentaire..."
          rows={2}
          className="resize-none"
        />
        <Button
          type="submit"
          size="sm"
          disabled={submitting || !content.trim()}
          className="w-full"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
          ) : (
            <Send className="w-4 h-4 mr-1" />
          )}
          Publier
        </Button>
      </form>
    </div>
  );
};

export default TaskComments;
