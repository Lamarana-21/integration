<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Récupérer le rôle ADMIN
        $adminRole = DB::table('roles')->where('nom', 'ADMIN')->first();

        // 2. Vérifier si l'ancien admin (admin@talenta.example) existe encore
        $oldAdmin = DB::table('users')->where('email', 'admin@talenta.example')->first();

        $hashedPassword = Hash::make('password226');

        if ($oldAdmin) {
            // Mettre à jour l'ancien admin pour qu'il devienne Mamadou Lamarana Diallo
            DB::table('users')->where('id', $oldAdmin->id)->update([
                'nom' => 'Diallo',
                'prenom' => 'Mamadou Lamarana',
                'email' => 'mlamaranapalaga21@gmail.com',
                'password' => $hashedPassword,
                'statut' => 'ACTIF',
                'entreprise_id' => null,
                'role_id' => $adminRole ? $adminRole->id : $oldAdmin->role_id,
                'updated_at' => Carbon::now(),
            ]);
        } else {
            // Si l'utilisateur n'existe pas encore sous cet email, l'insérer ou mettre à jour son mot de passe
            $existing = DB::table('users')->where('email', 'mlamaranapalaga21@gmail.com')->first();
            if ($existing) {
                DB::table('users')->where('id', $existing->id)->update([
                    'password' => $hashedPassword,
                    'statut' => 'ACTIF',
                    'entreprise_id' => null,
                    'role_id' => $adminRole ? $adminRole->id : $existing->role_id,
                    'updated_at' => Carbon::now(),
                ]);
            } else if ($adminRole) {
                DB::table('users')->insert([
                    'id' => (string) \Illuminate\Support\Str::uuid(),
                    'nom' => 'Diallo',
                    'prenom' => 'Mamadou Lamarana',
                    'email' => 'mlamaranapalaga21@gmail.com',
                    'password' => $hashedPassword,
                    'role_id' => $adminRole->id,
                    'entreprise_id' => null,
                    'statut' => 'ACTIF',
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now(),
                ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Ne rien faire en rollback pour préserver la sécurité du compte
    }
};
