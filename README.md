# 🏢 Talenta RH — Plateforme Intelligente de Recrutement & ATS

> **Talenta RH** est une application web Fullstack moderne combinant un système de gestion des recrutements (**ATS - Applicant Tracking System**), une analyse sémantique des CV par Intelligence Artificielle (Google Gemini AI), un système de notifications et d'e-mails automatiques en temps réel (SMTP Gmail), et un contrôle d'accès rigoureux basé sur les rôles (**RBAC**).

---

## 📑 Sommaire

1. [Aperçu du Projet & Architecture](#-aperçu-du-projet--architecture)
2. [Fonctionnalités Principales](#-fonctionnalités-principales)
3. [Stack Technique](#-stack-technique)
4. [Prérequis](#-prérequis)
5. [Installation & Démarrage Rapide](#-installation--démarrage-rapide)
6. [Configuration des E-mails & Notifications (Gmail)](#-configuration-des-e-mails--notifications-gmail)
7. [Configuration de l'Analyse IA (Gemini API)](#-configuration-de-lanalyse-ia-gemini-api)
8. [Comptes de Démonstration & Rôles](#-comptes-de-démonstration--rôles)
9. [Règles Métier Clés (RM1 à RM10)](#-règles-métier-clés-rm1-à-rm10)
10. [Tests & Qualité de Code](#-tests--qualité-de-code)

---

## 🏛️ Aperçu du Projet & Architecture

Le projet est structuré en monorepo clair et modulaire :

```
integration/
├── backend/                  ← API REST sous Laravel 12 (PHP 8.4)
│   ├── app/
│   │   ├── Http/Controllers/Api/   # Contrôleurs REST (Auth, Offres, Candidatures, etc.)
│   │   ├── Models/                 # Modèles Eloquent avec identifiants UUID
│   │   ├── Services/
│   │   │   ├── AiCvAnalysisService.php # Analyse sémantique Gemini & scoring anti-biais
│   │   │   └── NotificationService.php # Moteur d'envoi d'e-mails HTML & notifications
│   │   └── Http/Middleware/        # Contrôle d'accès Sanctum & vérification RBAC
│   ├── database/
│   │   ├── migrations/             # Schémas de base de données (MySQL / PostgreSQL)
│   │   └── seeders/DatabaseSeeder.php # Données initiales prêtes à l'emploi
│   ├── routes/api.php              # Points de terminaison API standardisés
│   └── tests/Feature/              # Tests automatisés des règles métier
│
└── frontend/                 ← Interface utilisateur Next.js 16 (React 19 & Tailwind CSS)
    ├── app/
    │   ├── page.tsx                # Routeur dynamique & orchestration des vues (E1–E15)
    │   ├── layout.tsx              # Structure racine & polices
    │   └── globals.css             # Tokens CSS & thème personnalisé
    ├── components/
    │   ├── Navbar.tsx              # Barre de navigation responsive & notifications en direct
    │   ├── Sidebar.tsx             # Menu latéral fixe selon le rôle actif
    │   ├── RecruitmentAnalyticsChart.tsx # Visualisation graphique des métriques RH
    │   └── screens/                # Écrans fonctionnels dédiés
    └── lib/
        ├── api.ts                  # Client API unifié avec bascule offline
        └── types.ts                # Définitions strictes TypeScript
```

---

## ✨ Fonctionnalités Principales

### 👤 1. Authentification & Sécurité
- Inscription dédiée pour les **Candidats** avec conformité RGPD.
- Connexion sécurisée avec jetons **Laravel Sanctum**.
- **Flux complet de réinitialisation de mot de passe** : envoi d'un lien sécurisé par e-mail avec jeton cryptographique valable 60 minutes, formulaire dédié et redirection automatique vers la connexion.
- Modification du mot de passe dans l'espace utilisateur sécurisé.

### 💼 2. Espace Candidat
- Consultation et recherche avancée des offres d'emploi (par mot-clé, ville, contrat, etc.).
- Dépôt de candidature rapide avec téléversement de CV et lettre de motivation.
- Suivi du statut en direct (*Reçue*, *En examen*, *Présélectionnée*, *Entretien*, *Acceptée*, *Refusée*).
- Gestion de son profil, de ses compétences et de sa bibliothèque de CVs.
- Messagerie avec les recruteurs et suivi des convocations d'entretien.

### 🏢 3. Espace Recruteur
- Gestion complète des offres d'emploi (Brouillon, Publication, Modification, Clôture).
- Visualisation Kanban / Table des candidatures reçues par offre.
- **Analyse IA des CVs** : score d'adéquation (0 à 100%), détection des compétences clés, synthèse des points forts et axes d'amélioration.
- Prise de décision rapide, ajout de notes internes d'évaluation et convocation à des entretiens.
- Exportation des listes de candidatures en format CSV.

### 🛡️ 4. Espace Administrateur Système
- **Supervision générale en lecture et gestion globale** sans rattachement restrictif à une entreprise.
- Gestion des utilisateurs (activation, suspension, attribution des rôles).
- Gestion des rôles et de la matrice des permissions.
- Gestion des fiches entreprises partenaires et de leurs recruteurs affiliés.
- Historique complet des notifications et des e-mails expédiés.

### 📧 5. Système de Notifications & E-mails Réels
- **Candidats** : e-mail de confirmation de dépôt et notifications officielles d'acceptation, de refus ou d'invitation à un entretien.
- **Recruteurs** : notification et e-mail à chaque nouvelle candidature déposée.
- **Administrateur** : notification et e-mail à chaque création d'offre par un recruteur et à chaque nouvelle candidature soumise sur la plateforme.

---

## 🛠️ Stack Technique

- **Frontend** : Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend** : Laravel 12 / PHP 8.4, Laravel Sanctum, Eloquent ORM.
- **Base de données** : MySQL 8+ (WampServer / XAMPP / Serveur distant) ou PostgreSQL.
- **Intelligence Artificielle** : Google Gemini API (Analyse sémantique et pondérée des compétences).
- **Mailing** : Transport SMTP sécurisé (Gmail TLS/SSL).

---

## 📦 Prérequis

- **PHP** : >= 8.2 (idéalement 8.4) avec extensions `pdo_mysql`, `curl`, `mbstring`, `openssl`.
- **Composer** : >= 2.x
- **Node.js** : >= 18.x (idéalement 20+)
- **MySQL** : Serveur MySQL actif (via WampServer, XAMPP ou service natif).

---

## 🚀 Installation & Démarrage Rapide

### 1. Cloner le dépôt
```bash
git clone https://github.com/Lamarana-21/integration.git
cd integration
```

### 2. Démarrer le Backend (Laravel)

```bash
cd backend

# 1. Copier le fichier d'environnement si nécessaire
cp .env.example .env

# 2. Installer les dépendances PHP
composer install

# 3. Générer la clé d'application
php artisan key:generate

# 4. Exécuter les migrations et charger les données initiales
php artisan migrate --seed

# 5. Lancer le serveur backend
php artisan serve
```
> Le serveur backend démarrera sur : **`http://127.0.0.1:8000`**

### 3. Démarrer le Frontend (Next.js)

Ouvrez un nouveau terminal :
```bash
cd frontend

# 1. Installer les dépendances Node.js
npm install

# 2. Lancer l'environnement de développement
npm run dev
```
> L'application frontend sera accessible sur : **`http://localhost:3000`**

---

## 📧 Configuration des E-mails & Notifications (Gmail)

Pour activer l'envoi réel des e-mails via votre compte Gmail :

1. Activez la **Validation en deux étapes** sur votre compte Google.
2. Rendez-vous sur [Mots de passe des applications Google](https://myaccount.google.com/apppasswords).
3. Générez un mot de passe d'application (16 lettres, ex: `abcd efgh ijkl mnop`).
4. Dans le fichier `backend/.env`, configurez la section messagerie :

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=votre-adresse@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="votre-adresse@gmail.com"
MAIL_FROM_NAME="Talenta RH"
```

---

## 🤖 Configuration de l'Analyse IA (Gemini API)

L'évaluation intelligente des CVs s'appuie sur le modèle Google Gemini. Dans votre fichier `backend/.env` :

```env
GEMINI_API_KEY=VOTRE_CLE_API_GEMINI
```

Le service d'analyse extrait les compétences du CV, les compare aux exigences du poste et calcule un score pondéré tout en garantissant un examen neutre et objectif.

---

## 👥 Comptes de Démonstration & Guide d'Évaluation (Pour l'Évaluateur / Professeur)

Pour faciliter et accélérer la soutenance et les tests sans avoir à créer manuellement de nouveaux comptes, des profils prédéfinis prêts à l'emploi couvrent l'intégralité des rôles du système :

| Rôle | Nom complet | Adresse e-mail | Mot de passe | Rôle & Scénario de test recommandé |
|------|-------------|----------------|--------------|-----------------------------------|
| 👑 **Administrateur** | Mamadou Lamarana Diallo | `mlamaranapalaga21@gmail.com` | `password226` | Tableau de bord global, gestion des utilisateurs, rôles & habilitations, entreprises, suivi des notifications |
| 💼 **Recruteur** | Rached Ben Ali | `rh@alpha.example` | `password123` | Société Alpha : création & clôture d'offres, examen des candidatures, matching IA des CVs, planification d'entretiens |
| 💼 **Recruteur** | Sami Khedhir | `rh@beta.example` | `password123` | Société Beta : gestion des offres de son entreprise (cloisonnement multi-entreprises) |
| 🎯 **Candidat** | Amina Barry | `amina@mail.example` | `password123` | Consultation des offres publiques, postulation avec dépôt de CV, suivi en direct de l'état des candidatures |
| 🎯 **Candidat** | Sara Mansour | `sara@mail.example` | `password123` | Profil candidat secondaire pour simuler la concurrence sur un même poste |

> ⚡ **Connexion en 1 Clic (Boutons Raccourcis) :**  
> Directement sur la fenêtre de connexion (`/`), des badges cliquables (**Amina (Candidat)**, **R. Ben Ali (Recruteur)**, **Admin (Mamadou)**) remplissent automatiquement les identifiants et le mot de passe sans aucune saisie manuelle.
>
> 🔒 **Note importante sur le mot de passe Administrateur :**  
> Le compte Administrateur `mlamaranapalaga21@gmail.com` utilise le mot de passe **`password226`** (synchronisé en base de données MySQL et dans les configurations de démonstration).

---

## ⚖️ Règles Métier Clés (RM1 à RM10)

- **RM1** : Seules les offres publiées et dont la date limite n'est pas dépassée sont accessibles aux candidats.
- **RM2** : Un candidat ne peut postuler qu'une seule fois à une offre donnée (doublon bloqué).
- **RM3** : Un recruteur ne peut modifier, clôturer ou gérer que les offres rattachées à son entreprise.
- **RM4** : Les statuts des candidatures suivent un ordre strict et cohérent.
- **RM5** : Un candidat peut retirer sa candidature tant qu'elle n'a pas été traitée (*Acceptée* ou *Refusée*).
- **RM6** : La clôture d'une offre d'emploi conserve l'ensemble des candidatures et leurs analyses.
- **RM7** : Confidentialité stricte des CVs et des coordonnées personnelles.
- **RM8** : L'IA constitue une aide à la décision pour le recruteur ; aucune décision d'embauche n'est automatisée.
- **RM9** : Application immédiate des changements de rôles et de permissions.
- **RM10** : Un compte désactivé ou suspendu se voit refuser l'accès avec un message clair.

---

## 🧪 Tests & Qualité de Code

### Tests unitaires & fonctionnels backend :
```bash
cd backend
php artisan test
```

### Contrôle des types TypeScript frontend :
```bash
cd frontend
npx tsc --noEmit
```

---

## 👨‍💻 Auteurs & Contributeurs

- **Barry Oumouratou** — Conception & Spécifications fonctionnelles
- **Mamadou Lamarana Diallo** — Développement & Intégration Fullstack
- **Équipe Projet Talenta RH**

---

© 2026 **Talenta RH**. Tous droits réservés.
