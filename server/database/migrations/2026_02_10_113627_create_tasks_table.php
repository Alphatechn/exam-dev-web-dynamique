<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('projet_id')
                ->constrained('projects')
                ->onDelete('cascade');
            $table->string('titre');
            $table->text('description')->nullable();
            $table->foreignId('assigne_a')
                ->nullable()
                ->constrained('users')
                ->onDelete('set null');
            $table->enum('statut', ['a_faire', 'en_cours', 'termine'])->default('a_faire');
            $table->date('echeance')->nullable();
            $table->integer('priorite')->default(2); // 1: haute, 2: moyenne, 3: basse
            $table->timestamps();

            // Index pour améliorer les performances
            $table->index('projet_id');
            $table->index('assigne_a');
            $table->index('statut');
            $table->index('echeance');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
