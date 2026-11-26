<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('candidats', function (Blueprint $table) {
            if (!Schema::hasColumn('candidats', 'nom')) {
                $table->string('nom')->nullable()->after('utilisateur_id');
            }
            if (!Schema::hasColumn('candidats', 'prenom')) {
                $table->string('prenom')->nullable()->after('nom');
            }
        });

        // Copier les noms existants depuis users vers candidats.
        // Requête corrélée standard : compatible MySQL, PostgreSQL et SQLite.
        \DB::statement("UPDATE candidats SET nom = (SELECT nom FROM users WHERE users.id = candidats.utilisateur_id), prenom = (SELECT prenom FROM users WHERE users.id = candidats.utilisateur_id)");
    }

    public function down(): void
    {
        Schema::table('candidats', function (Blueprint $table) {
            $table->dropColumn(['nom', 'prenom']);
        });
    }
};

