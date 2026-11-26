# Déploiement gratuit sur Render — Talenta RH

Architecture : **API Laravel (Docker/PHP 8.3)** + **interface Next.js (Node.js)** + **PostgreSQL Render**, le tout sur le plan gratuit.

- Une seule URL publique : `https://talenta-rh.onrender.com`. Le navigateur appelle `/api/...` sur cette URL et Next.js proxie vers l’API.
- Les données ajoutées via l’interface sont **persistantes** dans PostgreSQL (contrairement au mode SQLite précédent).
- ⚠️ La base Postgres gratuite Render **expire après 30 jours** (puis 14 jours de grâce avant suppression). Au-delà, il faut la recréer ou passer à un plan payant.

## 1. Pousser les fichiers sur GitHub

Render déploie depuis `Lamarana-21/integration` (branche `main`) :

```powershell
cd D:\integration
git add render.yaml DEPLOY.md backend/
git commit -m "chore: switch deployment to Render Postgres"
git push origin main
```

⚠️ `backend/.env` et `frontend/.env.local` ne doivent **jamais** être commités.

## 2. Créer / synchroniser le blueprint sur Render

1. https://dashboard.render.com → compte `barryoumouratou9@gmail.com`
2. **New → Blueprint** (ou **Sync** pour un blueprint existant)
3. Dépôt `Lamarana-21/integration`, branche `main`, chemin `render.yaml` → **Apply**

Le blueprint crée :

- la base **`talenta-db`** (PostgreSQL gratuit),
- l’API : `https://talenta-rh-api-w1y4.onrender.com` (diagnostic uniquement),
- l’interface : `https://talenta-rh.onrender.com`.

La variable `DB_URL` de l’API est automatiquement remplie avec la chaîne de connexion interne de la base.

## 3. Variables secrètes dans le service API

**Environment** → **Add Environment Variable** :

- `APP_KEY` = clé Laravel au format `base64:...` (32 octets encodés). Le blueprint ne la régénère pas (`sync: false`) car la valeur générée par Render n’est pas valide pour Laravel.
- `GEMINI_API_KEY` = clé Google Gemini si tu veux l’analyse IA réelle (sinon le comportement de repli est utilisé).

Toute modification de variable déclenche un redéploiement.

## 4. Vérification

```text
https://talenta-rh.onrender.com                    → interface Talenta RH
https://talenta-rh.onrender.com/api/jobs           → JSON (via le proxy Next.js)
https://talenta-rh-api-w1y4.onrender.com/up        → OK (diagnostic seulement)
```

Comptes de démonstration (créés une seule fois lors du premier seed) : `admin@talenta.example` / `password123`.

## 5. À savoir sur le plan gratuit

- Services inactifs après 15 min : premier réveil ~1 minute.
- 750 heures d’instance gratuites par mois et par workspace.
- Base Postgres gratuite : 1 Go, **expire après 30 jours**, 14 jours de grâce, aucun backup.
- Pas d’envoi d’e-mail SMTP sortant (le mail est journalisé).
- `entrypoint.sh` exécute `migrate --force` puis `db:seed --force` ; le seeder est idempotent et ne reseed que si la table `users` est vide.

## 6. Quand la base expire

1. Render supprime la base `talenta-db` (ou la rend inaccessible).
2. Recrée une base Postgres gratuite avec le même nom via le blueprint, ou change le nom dans `render.yaml` et resynchronise.
3. L’API réapplique les migrations et reseed automatiquement au prochain démarrage.
