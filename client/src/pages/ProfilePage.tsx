// Page Profil - Visualisation et modification du profil utilisateur
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Loader2, Save, User, LogOut } from "lucide-react";
import * as api from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const ProfilePage = () => {
  const { user, updateUser, logoutAll } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    password_confirmation: "",
  });

  // Initiales pour l'avatar
  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "??";

  // Enregistrer les modifications
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const dataToSend: Record<string, string> = {
        name: formData.name,
        email: formData.email,
      };
      if (formData.password) {
        dataToSend.password = formData.password;
        dataToSend.password_confirmation = formData.password_confirmation;
      }
      const res = await api.updateProfile(dataToSend);
      updateUser(res.user);
      toast({ title: "Profil mis à jour avec succès" });
      setEditing(false);
      setFormData((prev) => ({
        ...prev,
        password: "",
        password_confirmation: "",
      }));
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description:
          error instanceof Error ? error.message : "Erreur de mise à jour",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Déconnexion partout
  const handleLogoutAll = async () => {
    await logoutAll();
    toast({ title: "Déconnecté de tous les appareils" });
    navigate("/login");
  };

  return (
    <div className="space-y-6 w-full max-w-3xl mx-auto">
      <h1 className="font-display text-2xl font-bold">Mon profil</h1>

      <Card className="glass-card">
        <CardContent className="p-6">
          {/* Avatar et infos de base */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-xl font-bold text-primary-foreground shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold break-words">
                {user?.name}
              </h2>
              <p className="text-sm text-muted-foreground break-all">
                {user?.email}
              </p>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Nouveau mot de passe (optionnel)</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Laisser vide pour ne pas changer"
                />
              </div>
              {formData.password && (
                <div className="space-y-2">
                  <Label>Confirmer le mot de passe</Label>
                  <Input
                    type="password"
                    value={formData.password_confirmation}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password_confirmation: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Enregistrer
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(false)}
                >
                  Annuler
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Nom</p>
                  <p className="font-medium">{user?.name}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium break-all">{user?.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Inscrit le</p>
                  <p className="font-medium">
                    {user?.date_inscription || user?.created_at
                      ? new Date(
                          user.date_inscription || user.created_at!,
                        ).toLocaleDateString("fr-FR")
                      : "-"}
                  </p>
                </div>
              </div>
              <Button onClick={() => setEditing(true)} variant="outline">
                <User className="w-4 h-4 mr-2" /> Modifier le profil
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sécurité */}
      <Card className="glass-card">
        <CardContent className="p-6">
          <h2 className="font-display text-base font-semibold mb-2">
            Sécurité
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Déconnectez-vous de tous vos appareils en cas de doute sur la
            sécurité de votre compte.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <LogOut className="w-4 h-4 mr-2" /> Déconnecter tous les
                appareils
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Déconnecter partout ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Vous serez déconnecté de tous vos appareils, y compris
                  celui-ci. Vous devrez vous reconnecter.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogoutAll}>
                  Confirmer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfilePage;
