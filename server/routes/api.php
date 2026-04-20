<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\AttachmentController;
use App\Http\Controllers\Api\ActivityController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| Toutes les routes API utilisent Laravel Sanctum pour l'authentification
| et Spatie Permission pour la gestion des rôles et permissions.
*/

// Routes publiques (sans authentification)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->name('auth.register');
    Route::post('/login', [AuthController::class, 'login'])->name('auth.login');
});

// Routes protégées par Sanctum
Route::middleware('auth:sanctum')->group(function () {

    // ========================================
    // Routes d'authentification
    // ========================================
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
        Route::post('/logout-all', [AuthController::class, 'logoutAll'])->name('logout-all');
        Route::get('/me', [AuthController::class, 'me'])->name('me');
        Route::put('/profile', [AuthController::class, 'updateProfile'])->name('profile.update');
    });

    // ========================================
    // Routes des utilisateurs
    // ========================================

    Route::get('users', [UserController::class, 'index'])
        ->name('users.index');

    // ========================================
    // Routes des projets
    // ========================================
    Route::get('projects', [ProjectController::class, 'index'])
        ->name('projects.index');

    Route::post('projects', [ProjectController::class, 'store'])
        ->name('projects.store');

    Route::get('projects/{project}', [ProjectController::class, 'show'])
        ->name('projects.show');

    Route::put('projects/{project}', [ProjectController::class, 'update'])
        ->name('projects.update');

    Route::delete('projects/{project}', [ProjectController::class, 'destroy'])
        ->name('projects.destroy');

    // Gestion des membres d'un projet
    Route::post('projects/{project}/members', [ProjectController::class, 'addMember'])
        ->name('projects.members.add');

    Route::delete('projects/{project}/members/{userId}', [ProjectController::class, 'removeMember'])
        ->name('projects.members.remove');

    // ========================================
    // Routes des tâches
    // ========================================

    // Tâches d'un projet
    Route::get('projects/{project}/tasks', [TaskController::class, 'index'])
        ->name('projects.tasks.index');

    Route::post('projects/{project}/tasks', [TaskController::class, 'store'])
        ->name('projects.tasks.store');

    // Mes tâches assignées (doit être avant tasks/{id} pour éviter les conflits de route)
    Route::get('tasks/me/assigned', [TaskController::class, 'myTasks'])
        ->name('tasks.my-tasks');

    // CRUD tâches individuelles
    Route::get('tasks/{task}', [TaskController::class, 'show'])
        ->name('tasks.show');

    Route::put('tasks/{task}', [TaskController::class, 'update'])
        ->name('tasks.update');

    Route::patch('tasks/{task}/status', [TaskController::class, 'updateStatus'])
        ->name('tasks.update-status');

    Route::delete('tasks/{task}', [TaskController::class, 'destroy'])
        ->name('tasks.destroy');

    // ========================================
    // Routes des commentaires
    // ========================================
    Route::get('tasks/{task}/comments', [CommentController::class, 'index'])
        ->name('comments.index');

    Route::post('tasks/{task}/comments', [CommentController::class, 'store'])
        ->name('comments.store');

    Route::delete('comments/{comment}', [CommentController::class, 'destroy'])
        ->name('comments.destroy');

    // ========================================
    // Routes des attachements
    // ========================================
    Route::get('tasks/{task}/attachments', [AttachmentController::class, 'index'])
        ->name('attachments.index');

    Route::post('tasks/{task}/attachments', [AttachmentController::class, 'store'])
        ->name('attachments.store');

    Route::get('attachments/{attachment}/download', [AttachmentController::class, 'download'])
        ->name('attachments.download');

    Route::delete('attachments/{attachment}', [AttachmentController::class, 'destroy'])
        ->name('attachments.destroy');

    // ========================================
    // Routes des activités
    // ========================================
    Route::get('activities', [ActivityController::class, 'index'])
        ->name('activities.index');
});
