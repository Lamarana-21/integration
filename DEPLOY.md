# Déploiement gratuit sur Render — Talenta RH

Architecture retenue : **API Laravel (Docker/PHP 8.3)** + **interface Next.js (Node.js)**, tous deux sur le plan gratuit Render. La base est un **SQLite de démonstration recréé et seedé à chaque démarrage** : aucun serveur de base de données à payer, aucune expiration à 30 jours.

> Limite assumée : les données saisies sont réinitialisées lors d'un redéploiement ou d'un redémarrage du conteneur. Pour une vraie persistance, voir la section « Passer à PostgreSQL ».

## 1. Pousser les fichiers sur GitHub

Render déploie depuis le dépôt `Lamarana-21/integration` (branche `main`). Les fichiers ajoutés/modifiés pour le déploiement doivent être commités :

```powershell
cd D:\integration
git add render.yaml DEPLOY.md backend/Dockerfile backend/.dockerignore backend/docker/entrypoint.sh backend/config/cors.php frontend/next.config.mjs frontend/.env.local.example frontend/app/layout.tsx frontend/components/Sidebar.tsx frontend/lib/api.ts
git commit -m "chore: add free Render deployment configuration"
git push origin main
```

⚠️ Les fichiers `backend/.env` et `frontend/.env.local` ne doivent **jamais** être commités.

## 2. Créer les services sur Render

1. Ouvre https://dashboard.render.com avec le compte `barryoumouratou9@gmail.com`.
2. **New → Blueprint**.
3. Sélectionne le dépôt `Lamarana-21/integration`, branche `main`.
4. Render détecte automatiquement `render.yaml` à la racine → **Apply**.
5. Deux services sont créés :
   - API : `https://talenta-rh-api-w1y4.onrender.com` (le nom `talenta-rh-api` était déjà pris, Render a ajouté le suffixe `-w1y4`)
   - Interface : `https://talenta-rh.onrender.com`

Si l'un de ces noms change, mets à jour `APP_URL`, `FRONTEND_URL`, `NEXT_PUBLIC_API_URL` et `API_BACKEND_URL` dans `render.yaml`.

## 3. Variables secrètes à renseigner

Dans le service API → **Environment** → **Add Environment Variable** :

- `APP_KEY` = une clé Laravel au format `base64:...` (32 octets encodés). Le blueprint ne la génère plus automatiquement car la valeur générée par Render n'est pas valide pour Laravel.
- `GEMINI_API_KEY` = ta clé Google Gemini (si tu veux l'analyse IA réelle ; sans clé, l'application utilise le comportement de repli).

Après modification de `APP_KEY`, redémarre le service (le changement de variable déclenche normalement un redéploiement automatique).

## 4. Vérification

Une seule URL publique est nécessaire : **`https://talenta-rh.onrender.com`**.

Le navigateur appelle `/api/...` sur cette URL, et Next.js proxie ces requêtes vers l’API (`API_BACKEND_URL`). L’URL directe de l’API reste disponible pour le diagnostic :

```text
https://talenta-rh.onrender.com                    → interface Talenta RH
https://talenta-rh.onrender.com/api/jobs           → JSON (via le proxy)
https://talenta-rh-api-w1y4.onrender.com/up        → OK (diagnostic seulement)
```

Comptes de démonstration : `admin@talenta.example` / `password123` (voir le README).

## 5. À savoir sur le plan gratuit Render

- Les services s'endorment après 15 min d'inactivité ; le premier réveil prend environ 1 minute.
- 750 heures d'instance gratuites par mois et par workspace.
- Pas de disque persistant, pas d'envoi d'e-mail SMTP sortant (le mail est journalisé).
- L'API Laravel utilise le serveur intégré PHP (`php artisan serve`), amplement suffisant pour une démo.

## 6. Passer à PostgreSQL (optionnel)

Le plan gratuit Render fournit une base PostgreSQL qui **expire après 30 jours**. Si tu veux basculer :

1. Crée la base Render et copie sa chaîne de connexion interne.
2. Dans le blueprint, remplace les variables `DB_*` par un `database` Render lié au service.
3. Patch la migration `2026_10_23_000014_add_name_to_candidats_table.php` : la branche `else` utilise un `UPDATE ... JOIN` spécifique MySQL. Remplace-la par la requête à sous-requête corrélée déjà utilisée pour SQLite (compatible PostgreSQL).
4. Remplace `migrate:fresh --seed` dans `entrypoint.sh` par `migrate --force` et lance le seeder une seule fois.
