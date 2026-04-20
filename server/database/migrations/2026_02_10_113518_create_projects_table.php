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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->text('description');
            $table->foreignId('createur_id')
                ->constrained('users')
                ->onDelete('cascade');
            $table->timestamp('date_creation')->useCurrent();
            $table->enum('statut', ['actif', 'archive', 'termine'])->default('actif');
            $table->timestamps();

            // Index pour améliorer les performances
            $table->index('createur_id');
            $table->index('statut');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
