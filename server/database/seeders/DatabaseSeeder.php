<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Créer les permissions
        $permissions = [
            // Projets
            'view projects',
            'create projects',
            'edit projects',
            'delete projects',
            'manage project members',

            // Tâches
            'view tasks',
            'create tasks',
            'edit tasks',
            'delete tasks',
            'assign tasks',

            // Utilisateurs
            'manage users',
            'view users',
        ];

        foreach ($permissions as $permission) {
            Permission::create(['name' => $permission]);
        }

        // Créer les rôles
        $adminRole = Role::create(['name' => 'administrateur']);
        $membreRole = Role::create(['name' => 'membre']);

        // Assigner toutes les permissions à l'admin
        $adminRole->givePermissionTo(Permission::all());

        // Assigner des permissions limitées au membre
        $membreRole->givePermissionTo([
            'view projects',
            'create projects',
            'view tasks',
            'create tasks',
            'edit tasks',
            'view users',
        ]);

        // Créer des utilisateurs
        $admin = User::create([
            'name' => 'Admin Système',
            'email' => 'admin@example.com',
            'password' => Hash::make('password123'),
        ]);
        $admin->assignRole('administrateur');

        $membre1 = User::create([
            'name' => 'Jean Dupont',
            'email' => 'jean@example.com',
            'password' => Hash::make('password123'),
        ]);
        $membre1->assignRole('membre');

        $membre2 = User::create([
            'name' => 'Marie Martin',
            'email' => 'marie@example.com',
            'password' => Hash::make('password123'),
        ]);
        $membre2->assignRole('membre');

        $membre3 = User::create([
            'name' => 'Pierre Dubois',
            'email' => 'pierre@example.com',
            'password' => Hash::make('password123'),
        ]);
        $membre3->assignRole('membre');

        // Créer des projets
        $projet1 = Project::create([
            'titre' => 'Site Web E-commerce',
            'description' => 'Développement d\'une plateforme de vente en ligne complète avec système de paiement et gestion de stock.',
            'createur_id' => $admin->id,
            'statut' => 'actif',
        ]);

        $projet2 = Project::create([
            'titre' => 'Application Mobile',
            'description' => 'Création d\'une application mobile cross-platform pour la gestion de tâches collaboratives.',
            'createur_id' => $membre1->id,
            'statut' => 'actif',
        ]);

        $projet3 = Project::create([
            'titre' => 'Migration Base de Données',
            'description' => 'Migration de l\'infrastructure vers PostgreSQL avec optimisation des performances.',
            'createur_id' => $admin->id,
            'statut' => 'actif',
        ]);

        $projet4 = Project::create([
            'titre' => 'Refonte Interface',
            'description' => 'Modernisation de l\'interface utilisateur avec React et Material-UI.',
            'createur_id' => $membre2->id,
            'statut' => 'termine',
        ]);

        // Ajouter des membres aux projets
        $projet1->membres()->attach([$admin->id, $membre1->id, $membre2->id]);
        $projet2->membres()->attach([$membre1->id, $membre2->id, $membre3->id]);
        $projet3->membres()->attach([$admin->id, $membre3->id]);
        $projet4->membres()->attach([$membre2->id, $membre1->id]);

        // Créer des tâches pour le projet 1
        Task::create([
            'projet_id' => $projet1->id,
            'titre' => 'Concevoir la maquette de la page d\'accueil',
            'description' => 'Créer les wireframes et maquettes haute-fidélité pour la page d\'accueil.',
            'assigne_a' => $membre2->id,
            'statut' => 'termine',
            'echeance' => now()->addDays(5),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet1->id,
            'titre' => 'Développer l\'API REST pour les produits',
            'description' => 'Implémenter les endpoints CRUD pour la gestion des produits.',
            'assigne_a' => $membre1->id,
            'statut' => 'en_cours',
            'echeance' => now()->addDays(10),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet1->id,
            'titre' => 'Intégrer le système de paiement Stripe',
            'description' => 'Configurer et tester l\'intégration avec l\'API Stripe.',
            'assigne_a' => $admin->id,
            'statut' => 'a_faire',
            'echeance' => now()->addDays(15),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet1->id,
            'titre' => 'Rédiger la documentation utilisateur',
            'description' => 'Créer un guide complet pour les utilisateurs finaux.',
            'assigne_a' => $membre2->id,
            'statut' => 'a_faire',
            'echeance' => now()->addDays(20),
            'priorite' => 2,
        ]);

        // Créer des tâches pour le projet 2
        Task::create([
            'projet_id' => $projet2->id,
            'titre' => 'Configurer React Native',
            'description' => 'Initialiser le projet avec React Native et configurer l\'environnement de développement.',
            'assigne_a' => $membre1->id,
            'statut' => 'termine',
            'echeance' => now()->subDays(5),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet2->id,
            'titre' => 'Développer l\'écran de connexion',
            'description' => 'Créer l\'interface et la logique d\'authentification.',
            'assigne_a' => $membre3->id,
            'statut' => 'en_cours',
            'echeance' => now()->addDays(3),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet2->id,
            'titre' => 'Implémenter la synchronisation offline',
            'description' => 'Gérer la synchronisation des données quand l\'appareil est hors ligne.',
            'assigne_a' => $membre1->id,
            'statut' => 'a_faire',
            'echeance' => now()->addDays(25),
            'priorite' => 2,
        ]);

        // Créer des tâches pour le projet 3
        Task::create([
            'projet_id' => $projet3->id,
            'titre' => 'Analyser le schéma actuel',
            'description' => 'Documentation complète de la structure actuelle de la base de données.',
            'assigne_a' => $admin->id,
            'statut' => 'termine',
            'echeance' => now()->subDays(10),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet3->id,
            'titre' => 'Créer les scripts de migration',
            'description' => 'Développer les scripts SQL pour la migration des données.',
            'assigne_a' => $membre3->id,
            'statut' => 'en_cours',
            'echeance' => now()->addDays(7),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet3->id,
            'titre' => 'Tester la migration sur environnement de staging',
            'description' => 'Valider que la migration se passe sans erreur.',
            'assigne_a' => $admin->id,
            'statut' => 'a_faire',
            'echeance' => now()->addDays(14),
            'priorite' => 1,
        ]);

        // Créer des tâches pour le projet 4
        Task::create([
            'projet_id' => $projet4->id,
            'titre' => 'Installer Material-UI',
            'description' => 'Ajouter Material-UI au projet React.',
            'assigne_a' => $membre2->id,
            'statut' => 'termine',
            'echeance' => now()->subDays(30),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet4->id,
            'titre' => 'Refondre le dashboard',
            'description' => 'Créer une nouvelle interface pour le tableau de bord.',
            'assigne_a' => $membre2->id,
            'statut' => 'termine',
            'echeance' => now()->subDays(20),
            'priorite' => 1,
        ]);

        Task::create([
            'projet_id' => $projet4->id,
            'titre' => 'Optimiser les performances',
            'description' => 'Améliorer le temps de chargement des pages.',
            'assigne_a' => $membre1->id,
            'statut' => 'termine',
            'echeance' => now()->subDays(10),
            'priorite' => 2,
        ]);

        $this->command->info('✅ Base de données seedée avec succès!');
        $this->command->info('');
        $this->command->info('📧 Utilisateurs de test:');
        $this->command->info('   Admin: admin@example.com / password123');
        $this->command->info('   Membre: jean@example.com / password123');
        $this->command->info('   Membre: marie@example.com / password123');
        $this->command->info('   Membre: pierre@example.com / password123');
        $this->command->info('');
        $this->command->info('🔐 Rôles et Permissions créés:');
        $this->command->info('   - Administrateur (toutes permissions)');
        $this->command->info('   - Membre (permissions limitées)');
    }
}
