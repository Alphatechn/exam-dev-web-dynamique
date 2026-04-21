// Dialogue de détail d'une tâche : commentaires + pièces jointes
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import TaskComments from "@/components/TaskComments";
import TaskAttachments from "@/components/TaskAttachments";
import type { Task } from "@/types";

const statutLabel: Record<string, string> = {
  a_faire: "À faire",
  en_cours: "En cours",
  termine: "Terminé",
};

const TaskDetailDialog = ({
  task,
  onClose,
}: {
  task: Task | null;
  onClose: () => void;
}) => {
  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        {task && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display flex items-center gap-2 flex-wrap">
                {task.titre}
                <Badge variant="outline">
                  {statutLabel[task.statut] ?? task.statut}
                </Badge>
              </DialogTitle>
            </DialogHeader>
            {task.description && (
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {task.description}
              </p>
            )}
            <Separator />
            <TaskComments taskId={task.id} />
            <Separator />
            <TaskAttachments taskId={task.id} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TaskDetailDialog;
