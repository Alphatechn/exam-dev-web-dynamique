// Graphiques pour les tâches : Pie (statuts), Bar (priorités), Line (par jour)
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Task } from "@/types";

interface Props {
  tasks: Task[];
  showLine?: boolean;
}

// Couleurs basées sur les tokens HSL du design system
const COLORS = {
  a_faire: "hsl(var(--accent))",
  en_cours: "hsl(var(--info, 200 95% 50%))",
  termine: "hsl(var(--success, 142 71% 45%))",
};

const TaskCharts = ({ tasks, showLine = false }: Props) => {
  // Pie : répartition par statut
  const statusData = [
    {
      name: "À faire",
      value: tasks.filter((t) => t.statut === "a_faire").length,
      color: COLORS.a_faire,
    },
    {
      name: "En cours",
      value: tasks.filter((t) => t.statut === "en_cours").length,
      color: COLORS.en_cours,
    },
    {
      name: "Terminé",
      value: tasks.filter((t) => t.statut === "termine").length,
      color: COLORS.termine,
    },
  ].filter((d) => d.value > 0);

  // Bar : par priorité
  const priorityData = [
    { name: "Haute", value: tasks.filter((t) => t.priorite === 1).length },
    { name: "Moyenne", value: tasks.filter((t) => t.priorite === 2).length },
    { name: "Basse", value: tasks.filter((t) => t.priorite === 3).length },
  ];

  // Line : tâches terminées par jour (7 derniers jours)
  const lineData = (() => {
    const days: { date: string; label: string; count: number }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().split("T")[0];
      days.push({
        date: iso,
        label: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
        count: 0,
      });
    }
    tasks
      .filter((t) => t.statut === "termine")
      .forEach((t) => {
        const day = (t.updated_at ?? t.created_at)?.split("T")[0];
        const found = days.find((d) => d.date === day);
        if (found) found.count++;
      });
    return days;
  })();

  return (
    <div className={`grid gap-4 ${showLine ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-display">Statuts</CardTitle>
        </CardHeader>
        <CardContent className="h-56">
          {statusData.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center pt-12">
              Aucune donnée
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  dataKey="value"
                  label={({ value }) => value}
                >
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-display">Priorités</CardTitle>
        </CardHeader>
        <CardContent className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {showLine && (
        <Card className="glass-card lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-display">
              Terminées (7j)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TaskCharts;
