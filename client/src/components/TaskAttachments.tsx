// Composant : pièces jointes d'une tâche
import { useEffect, useRef, useState } from "react";
import { Trash2, Download, Upload, Loader2, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/services/api";
import type { Attachment } from "@/types";

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const TaskAttachments = ({ taskId }: { taskId: number }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      const res = await api.getTaskAttachments(taskId);
      setFiles(res);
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

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "Fichier trop gros",
        description: "Maximum 10MB",
        variant: "destructive",
      });
      return;
    }
    setUploading(true);
    try {
      const res = await api.uploadAttachment(taskId, file);
      setFiles((prev) => [...prev, res.attachment]);
      toast({ title: "Fichier envoyé" });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Échec",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDownload = async (a: Attachment) => {
    try {
      await api.downloadAttachment(a.id, a.nom_fichier);
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Échec",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteAttachment(id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      toast({ title: "Fichier supprimé" });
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
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-display font-semibold text-sm">
          Pièces jointes ({files.length})
        </h4>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5 mr-1" />
          )}
          Envoyer
        </Button>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {loading ? (
        <div className="text-xs text-muted-foreground">Chargement...</div>
      ) : files.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">Aucun fichier</p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {files.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 p-2.5"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Paperclip className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">
                    {f.nom_fichier}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatSize(f.taille)} •{" "}
                    {f.user?.name ?? "?"} •{" "}
                    {new Date(f.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleDownload(f)}
                  className="text-muted-foreground hover:text-primary transition-colors p-1"
                  title="Télécharger"
                >
                  <Download className="w-4 h-4" />
                </button>
                {f.user_id === user?.id && (
                  <button
                    onClick={() => handleDelete(f.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors p-1"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskAttachments;
