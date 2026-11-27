<?php

namespace App\Services;

use App\Models\Candidature;
use App\Models\Notification;
use App\Models\Offre;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    /**
     * Envoie un email sécurisé au format HTML/Texte sans jamais bloquer l'exécution
     */
    protected function envoyerEmail(string $destinataireEmail, string $destinataireNom, string $sujet, string $contenuHtml): bool
    {
        $emailNettoye = trim($destinataireEmail);

        // Rejeter les emails vides, non valides, ou les domaines de test (.example, .test, .invalid, .localhost)
        if (
            empty($emailNettoye) ||
            !filter_var($emailNettoye, FILTER_VALIDATE_EMAIL) ||
            preg_match('/\.(example|test|invalid|localhost)$/i', $emailNettoye)
        ) {
            Log::info("E-mail fictif ou invalide ignoré pour l'envoi SMTP réel : '{$destinataireEmail}'");
            return false;
        }

        try {
            Mail::html($contenuHtml, function ($message) use ($emailNettoye, $destinataireNom, $sujet) {
                $message->to($emailNettoye, $destinataireNom ?: null)
                        ->subject($sujet);
            });

            Log::info("E-mail envoyé avec succès à {$emailNettoye} - Sujet: {$sujet}");
            return true;
        } catch (\Throwable $e) {
            Log::error("Échec de l'envoi de l'e-mail à {$emailNettoye}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Template d'email responsive élégant
     */
    protected function genererTemplateHtml(string $titre, string $salutation, string $corpsPrincipal, ?string $detailEncadre = null, ?string $boutonTexte = null, ?string $boutonUrl = null): string
    {
        $detailHtml = '';
        if ($detailEncadre) {
            $detailHtml = "
            <div style=\"background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 16px; margin: 20px 0; border-radius: 4px;\">
                {$detailEncadre}
            </div>";
        }

        $boutonHtml = '';
        if ($boutonTexte && $boutonUrl) {
            $boutonHtml = "
            <div style=\"margin: 25px 0; text-align: center;\">
                <a href=\"{$boutonUrl}\" style=\"background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;\">
                    {$boutonTexte}
                </a>
            </div>";
        }

        return "
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset=\"utf-8\">
            <title>{$titre}</title>
        </head>
        <body style=\"font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 20px; color: #1e293b;\">
            <div style=\"max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);\">
                <div style=\"background: linear-gradient(135deg, #1e40af, #3b82f6); padding: 24px; text-align: center; color: #ffffff;\">
                    <h1 style=\"margin: 0; font-size: 24px; font-weight: bold;\">Talenta RH</h1>
                    <p style=\"margin: 5px 0 0; opacity: 0.9; font-size: 14px;\">Plateforme Intelligente de Recrutement</p>
                </div>
                <div style=\"padding: 24px 30px;\">
                    <h2 style=\"margin-top: 0; color: #0f172a; font-size: 18px;\">{$titre}</h2>
                    <p style=\"font-size: 15px; line-height: 1.6;\">{$salutation}</p>
                    <div style=\"font-size: 15px; line-height: 1.6;\">
                        {$corpsPrincipal}
                    </div>
                    {$detailHtml}
                    {$boutonHtml}
                    <hr style=\"border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;\">
                    <p style=\"font-size: 13px; color: #64748b; margin: 0;\">
                        Ce message vous a été envoyé automatiquement. Merci de ne pas y répondre directement.
                    </p>
                </div>
                <div style=\"background-color: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8;\">
                    &copy; " . date('Y') . " Talenta RH. Tous droits réservés.
                </div>
            </div>
        </body>
        </html>";
    }

    /**
     * Module 11.1 : E-mail de confirmation de dépôt de candidature au candidat
     */
    public function notifierConfirmationDepot(Candidature $candidature): Notification
    {
        $candidatUser = $candidature->candidat->user;
        $offreTitre = $candidature->offre->titre;
        $entrepriseNom = $candidature->offre->entreprise?->nom ?? 'Entreprise partenaire';

        $notif = Notification::create([
            'utilisateur_id' => $candidatUser->id,
            'type' => 'CONFIRMATION_DEPOT',
            'objet' => "Confirmation de votre candidature : {$offreTitre}",
            'message' => "Bonjour {$candidatUser->prenom}, votre candidature pour le poste « {$offreTitre} » chez {$entrepriseNom} a bien été reçue. Vous pouvez suivre l'évolution de son statut dans votre espace « Mes candidatures ».",
            'statut_envoi' => 'ENVOYE',
        ]);

        // Envoi d'email réel si adresse valide
        $sujet = "Confirmation de votre candidature : {$offreTitre}";
        $corps = "<p>Nous confirmons la bonne réception de votre candidature pour le poste de <strong>{$offreTitre}</strong> au sein de l'entreprise <strong>{$entrepriseNom}</strong>.</p>
                  <p>Notre équipe et les recruteurs étudient actuellement votre profil avec attention. Vous serez informé par email à chaque étape du processus de sélection.</p>";
        $details = "<p style=\"margin: 0;\"><strong>Poste :</strong> {$offreTitre}<br><strong>Entreprise :</strong> {$entrepriseNom}<br><strong>Statut actuel :</strong> En attente de traitement</p>";

        $html = $this->genererTemplateHtml(
            "Candidature reçue avec succès",
            "Bonjour {$candidatUser->prenom} {$candidatUser->nom},",
            $corps,
            $details
        );

        $this->envoyerEmail($candidatUser->email, "{$candidatUser->prenom} {$candidatUser->nom}", $sujet, $html);

        return $notif;
    }

    /**
     * Module 11.2 : Notification et e-mail au candidat lors d'un changement de statut (notamment ACCEPTEE ou REFUSEE)
     */
    public function notifierChangementStatut(Candidature $candidature, ?string $commentaire = null): Notification
    {
        $candidatUser = $candidature->candidat->user;
        $offre = $candidature->offre;
        $offreTitre = $offre->titre;
        $entrepriseNom = $offre->entreprise?->nom ?? 'Entreprise';
        $statut = strtoupper((string) $candidature->statut);

        $statutLibelle = match ($statut) {
            'ACCEPTEE' => 'Acceptée 🎉',
            'REFUSEE' => 'Non retenue',
            'ENTRETIEN' => 'Convocation à un entretien 🗓️',
            'PRESELECTIONNEE' => 'Présélectionnée ⭐',
            'EN_EXAMEN' => 'En cours d\'examen',
            'RETIREE' => 'Retirée',
            default => $statut,
        };

        $sujet = match ($statut) {
            'ACCEPTEE' => "Félicitations ! Votre candidature pour « {$offreTitre} » a été retenue",
            'REFUSEE' => "Information concernant votre candidature pour « {$offreTitre} »",
            'ENTRETIEN' => "Invitation à un entretien pour le poste « {$offreTitre} »",
            default => "Mise à jour du statut de votre candidature : {$offreTitre}",
        };

        $corps = match ($statut) {
            'ACCEPTEE' => "<p><strong style=\"color: #16a34a; font-size: 16px;\">Félicitations !</strong> Nous avons le plaisir de vous informer que votre candidature pour le poste de <strong>{$offreTitre}</strong> chez <strong>{$entrepriseNom}</strong> a été <strong>acceptée</strong>.</p><p>Le recruteur prendra contact avec vous très prochainement pour vous transmettre les détails contractuels et organiser votre intégration.</p>",
            'REFUSEE' => "<p>Nous vous remercions sincèrement pour l'intérêt que vous portez à <strong>{$entrepriseNom}</strong> et pour le temps accordé à votre candidature au poste de <strong>{$offreTitre}</strong>.</p><p>Après examen attentif de l'ensemble des dossiers reçus, nous avons le regret de vous informer que nous n'avons pas retenu votre candidature pour cette opportunité, d'autres profils correspondant plus étroitement aux exigences spécifiques du poste.</p><p>Nous conservons précieusement votre profil pour d'éventuelles opportunités futures et vous souhaitons une pleine réussite dans vos démarches professionnelles.</p>",
            'ENTRETIEN' => "<p>Nous avons le plaisir de vous inviter à un <strong>entretien d'embauche</strong> pour le poste de <strong>{$offreTitre}</strong> chez <strong>{$entrepriseNom}</strong>.</p><p>L'équipe de recrutement vous recontactera afin de convenir d'une date et de vous communiquer les modalités pratiques.</p>",
            default => "<p>Le statut de votre candidature pour le poste <strong>« {$offreTitre} »</strong> chez <strong>{$entrepriseNom}</strong> a été mis à jour.</p><p>Nouveau statut : <strong>{$statutLibelle}</strong>.</p>",
        };

        $details = "<p style=\"margin: 0;\"><strong>Poste :</strong> {$offreTitre}<br><strong>Entreprise :</strong> {$entrepriseNom}<br><strong>Statut :</strong> {$statutLibelle}";
        if (!empty($commentaire)) {
            $details .= "<br><br><strong>Message du recruteur :</strong><br><em>" . nl2br(e($commentaire)) . "</em>";
        }
        $details .= "</p>";

        $notif = Notification::create([
            'utilisateur_id' => $candidatUser->id,
            'type' => 'CHANGEMENT_STATUT',
            'objet' => $sujet,
            'message' => "Bonjour {$candidatUser->prenom}, le statut de votre candidature pour le poste « {$offreTitre} » est désormais : {$statutLibelle}." . ($commentaire ? " Commentaire : {$commentaire}" : ""),
            'statut_envoi' => 'ENVOYE',
        ]);

        // Envoi d'email réel si adresse valide
        $html = $this->genererTemplateHtml(
            "Évolution de votre candidature",
            "Bonjour {$candidatUser->prenom} {$candidatUser->nom},",
            $corps,
            $details
        );

        $this->envoyerEmail($candidatUser->email, "{$candidatUser->prenom} {$candidatUser->nom}", $sujet, $html);

        return $notif;
    }

    /**
     * Module 11.3 : E-mail et notification lors d'une nouvelle candidature
     * Envoie aux recruteurs de l'entreprise AINSI QU'À l'administrateur système
     */
    public function notifierNouvelleCandidature(Candidature $candidature): Notification
    {
        $candidature->loadMissing(['offre.entreprise', 'candidat.user']);
        $offre = $candidature->offre;
        $candidatUser = $candidature->candidat->user;
        $offreTitre = $offre->titre;
        $entrepriseNom = $offre->entreprise?->nom ?? 'Entreprise partenaire';

        // 1. Trouver les recruteurs rattachés à l'entreprise de l'offre
        $recruteursQuery = User::where(function ($query) use ($offre) {
            if ($offre->entreprise_id) {
                $query->where('entreprise_id', $offre->entreprise_id);
            }
            if ($offre->auteur_id) {
                $query->orWhere('id', $offre->auteur_id);
            }
        })->whereHas('role', fn($q) => $q->whereIn('nom', ['RECRUTEUR', 'ENTREPRISE']));

        $recruteurs = $recruteursQuery->get();
        if ($recruteurs->isEmpty() && $offre->auteur) {
            $recruteurs = collect([$offre->auteur]);
        }

        // 2. Trouver tous les administrateurs système
        $admins = User::whereHas('role', fn($q) => $q->where('nom', 'ADMIN'))->get();
        if ($admins->isEmpty()) {
            $admins = User::where('email', 'like', '%admin%')->get();
        }

        // 3. Destinataires combinés sans doublon
        $destinataires = $recruteurs->merge($admins)->unique('id');

        $derniereNotif = null;

        foreach ($destinataires as $destinataire) {
            $estAdmin = $destinataire->isAdmin() || str_contains(strtolower($destinataire->email), 'admin');
            $roleLabel = $estAdmin ? "Administrateur" : "Recruteur";

            $notif = Notification::create([
                'utilisateur_id' => $destinataire->id,
                'type' => 'NOUVELLE_CANDIDATURE',
                'objet' => "Nouvelle candidature reçue pour : {$offreTitre}",
                'message' => "Bonjour {$destinataire->prenom}, le candidat {$candidatUser->prenom} {$candidatUser->nom} ({$candidatUser->email}) vient de postuler à l'offre « {$offreTitre} » ({$entrepriseNom}).",
                'statut_envoi' => 'ENVOYE',
            ]);

            $derniereNotif = $notif;

            // Envoi de l'e-mail réel
            $sujet = "[{$roleLabel}] Nouvelle candidature : {$offreTitre} - {$candidatUser->prenom} {$candidatUser->nom}";
            $corps = "<p>Une nouvelle candidature a été soumise sur la plateforme Talenta RH pour l'offre <strong>« {$offreTitre} »</strong>.</p>
                      <p>L'analyse automatique du profil et du CV a été enclenchée par le système.</p>";
            $details = "
                <p style=\"margin: 0;\">
                    <strong>Candidat :</strong> {$candidatUser->prenom} {$candidatUser->nom}<br>
                    <strong>Email du candidat :</strong> {$candidatUser->email}<br>
                    <strong>Poste visé :</strong> {$offreTitre}<br>
                    <strong>Entreprise :</strong> {$entrepriseNom}<br>
                    <strong>Date de dépôt :</strong> " . now()->format('d/m/Y à H:i') . "
                </p>";

            $html = $this->genererTemplateHtml(
                "Nouvelle candidature reçue",
                "Bonjour {$destinataire->prenom} {$destinataire->nom},",
                $corps,
                $details
            );

            $this->envoyerEmail($destinataire->email, "{$destinataire->prenom} {$destinataire->nom}", $sujet, $html);
        }

        return $derniereNotif ?? Notification::create([
            'utilisateur_id' => $offre->auteur_id ?: $candidatUser->id,
            'type' => 'NOUVELLE_CANDIDATURE',
            'objet' => "Nouvelle candidature reçue pour : {$offreTitre}",
            'message' => "Candidature enregistrée pour {$offreTitre}",
            'statut_envoi' => 'ENVOYE',
        ]);
    }

    /**
     * Module : Notification et e-mail aux administrateurs lors de la création d'une offre par un recruteur
     */
    public function notifierNouvelleOffre(Offre $offre): void
    {
        $offre->loadMissing(['entreprise', 'auteur']);
        $auteur = $offre->auteur;
        $auteurNom = $auteur ? trim("{$auteur->prenom} {$auteur->nom}") : "Un recruteur";
        $auteurEmail = $auteur ? $auteur->email : "E-mail non renseigné";
        $entreprise = $offre->entreprise;
        $entrepriseNom = $entreprise ? $entreprise->nom : "Entreprise partenaire";
        $entrepriseVille = $entreprise ? $entreprise->ville : ($offre->lieu ?: "Non spécifiée");
        $entrepriseSecteur = $entreprise ? $entreprise->secteur : "Non spécifié";

        // Récupérer tous les administrateurs du système
        $admins = User::whereHas('role', fn($q) => $q->where('nom', 'ADMIN'))->get();
        if ($admins->isEmpty()) {
            $admins = User::where('email', 'mlamaranapalaga21@gmail.com')->get();
        }
        if ($admins->isEmpty()) {
            $admins = User::where('email', 'like', '%admin%')->get();
        }

        foreach ($admins as $admin) {
            // Création de la notification en DB
            Notification::create([
                'utilisateur_id' => $admin->id,
                'type' => 'NOUVELLE_OFFRE',
                'objet' => "Nouvelle offre {$offre->type_contrat} : {$offre->titre}",
                'message' => "Le recruteur {$auteurNom} ({$auteurEmail}) a créé une nouvelle offre de type {$offre->type_contrat} intitulée « {$offre->titre} » pour l'entreprise {$entrepriseNom}.",
                'statut_envoi' => 'ENVOYE',
            ]);

            // Envoi de l'e-mail réel
            $sujet = "[Admin] Nouvelle offre créée : {$offre->titre} ({$entrepriseNom})";
            $corps = "<p>Bonjour <strong>{$admin->prenom}</strong>,</p>
                      <p>Une nouvelle offre d'emploi vient d'être créée sur la plateforme par un recruteur et requiert votre visibilité administrative.</p>";
            $details = "
                <p style=\"margin: 0;\">
                    <strong>Titre du poste :</strong> {$offre->titre}<br>
                    <strong>Type de contrat :</strong> {$offre->type_contrat}<br>
                    <strong>Lieu d'affectation :</strong> {$offre->lieu}<br>
                    <strong>Entreprise :</strong> {$entrepriseNom} (Secteur : {$entrepriseSecteur}, Ville : {$entrepriseVille})<br>
                    <strong>Recruteur responsable :</strong> {$auteurNom} ({$auteurEmail})<br>
                    <strong>Rémunération prévue :</strong> " . ($offre->salaire ?: 'À négocier') . "<br>
                    <strong>Statut de l'offre :</strong> {$offre->statut}<br>
                    <strong>Date :</strong> " . now()->format('d/m/Y à H:i') . "
                </p>";

            $html = $this->genererTemplateHtml(
                "Nouvelle offre publiée sur la plateforme",
                "Bonjour {$admin->prenom} {$admin->nom},",
                $corps,
                $details
            );

            $this->envoyerEmail($admin->email, "{$admin->prenom} {$admin->nom}", $sujet, $html);
        }
    }

    /**
     * Module 11.4 : E-mail de réinitialisation du mot de passe
     */
    public function notifierReinitialisationMdp(User $user, string $token): Notification
    {
        $frontendUrl = env('FRONTEND_URL', 'http://localhost:3000');
        $emailEncode = urlencode($user->email);
        $lien = "{$frontendUrl}/#reset-password?token={$token}&email={$emailEncode}";

        $notif = Notification::create([
            'utilisateur_id' => $user->id,
            'type' => 'REINITIALISATION_MDP',
            'objet' => "Réinitialisation de votre mot de passe Talenta",
            'message' => "Bonjour {$user->prenom}, utilisez ce lien sécurisé pour réinitialiser votre mot de passe (valable 60 minutes) : {$lien}",
            'statut_envoi' => 'ENVOYE',
        ]);

        $sujet = "Réinitialisation de votre mot de passe Talenta RH";
        $corps = "<p>Nous avons reçu une demande de réinitialisation de mot de passe pour votre compte Talenta RH.</p>
                  <p>Si vous êtes bien à l'origine de cette demande, vous pouvez réinitialiser votre mot de passe en toute sécurité en cliquant sur le bouton ci-dessous (ce lien expire dans 60 minutes) :</p>";

        $html = $this->genererTemplateHtml(
            "Réinitialisation de votre mot de passe",
            "Bonjour {$user->prenom} {$user->nom},",
            $corps,
            "<p style=\"margin: 0;\"><strong>Compte :</strong> {$user->email}<br><strong>Validité du lien :</strong> 60 minutes</p>",
            "Réinitialiser mon mot de passe",
            $lien
        );

        $this->envoyerEmail($user->email, "{$user->prenom} {$user->nom}", $sujet, $html);

        return $notif;
    }
}
