// Utilitaire : export PDF d'un projet
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Project, Task } from "@/types";

const statutLabel: Record<string, string> = {
  a_faire: "À faire",
  en_cours: "En cours",
  termine: "Terminé",
};

const priorityLabel: Record<number, string> = {
  1: "Haute",
  2: "Moyenne",
  3: "Basse",
};

export const exportProjectToPdf = (project: Project, tasks: Task[]) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // En-tête
  doc.setFontSize(20);
  doc.setTextColor(33, 33, 66);
  doc.text("GestPro - Rapport de projet", 14, 18);

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(project.titre, 14, 30);

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  const desc = doc.splitTextToSize(project.description ?? "", pageWidth - 28);
  doc.text(desc, 14, 38);

  let y = 38 + desc.length * 5 + 4;

  // Métadonnées
  doc.setFontSize(9);
  doc.text(`Statut : ${project.statut}`, 14, y);
  doc.text(
    `Créé par : ${project.createur?.name ?? "—"}`,
    pageWidth / 2,
    y,
  );
  y += 5;
  doc.text(
    `Membres : ${project.membres?.length ?? 0}`,
    14,
    y,
  );
  doc.text(`Tâches : ${tasks.length}`, pageWidth / 2, y);
  y += 8;

  // Tableau des tâches
  autoTable(doc, {
    startY: y,
    head: [["Titre", "Statut", "Priorité", "Assigné à", "Échéance"]],
    body: tasks.map((t) => {
      const assignee =
        t.assigne_a && typeof t.assigne_a === "object"
          ? t.assigne_a.name
          : t.assigneA?.name ?? "—";
      return [
        t.titre,
        statutLabel[t.statut] ?? t.statut,
        priorityLabel[t.priorite] ?? "—",
        assignee,
        t.echeance
          ? new Date(t.echeance).toLocaleDateString("fr-FR")
          : "—",
      ];
    }),
    headStyles: { fillColor: [33, 33, 66], textColor: 255, fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [245, 245, 250] },
    margin: { left: 14, right: 14 },
  });

  // Pied de page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Généré le ${new Date().toLocaleString("fr-FR")} - Page ${i}/${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" },
    );
  }

  doc.save(`projet-${project.titre.replace(/\s+/g, "-").toLowerCase()}.pdf`);
};
