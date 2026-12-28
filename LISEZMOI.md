# Plateforme de collecte humanitaire GHID

Application de terrain pour enregistrer les bénéficiaires, les témoignages et les contraintes d'accès par zone, puis centraliser les données. Réalisée pour la Green Hope Initiative for Development (GHID), Goma.

## Ce que fait la plateforme

- **Sept espaces** : tableau de bord, nouvel enregistrement, bénéficiaires, témoignages, zones, rapports, paramètres.
- **Enregistrement en quatre étapes** : identité, zone et vulnérabilités, besoins et services, consentement et preuves (photos compressées, témoignage audio, position GPS).
- **Consentement obligatoire** : aucun enregistrement sans accord explicite ; fiche anonymisable, sans nom ni téléphone.
- **Contrôle qualité** continu de chaque fiche, avec détection des doublons probables.
- **Fonctionnement hors réseau** : les fiches restent sur l'appareil (IndexedDB) et repartent dès qu'une connexion revient.
- **Exports** CSV pour Excel, sauvegarde JSON complète, import de sauvegarde, impression.
- **Deux langues** : français principal, anglais complet.

## Publier la partie publique

1. Le dépôt contient `index.html`, `assets/`, `sw.js`, `manifest.webmanifest`.
2. Dans GitHub : *Settings → Pages → Branch: main / root*.
3. Adresse obtenue : `https://<compte>.github.io/<depot>/`.

Aucun serveur n'est nécessaire pour la collecte : l'application fonctionne dès l'ouverture de cette adresse, et s'installe sur le téléphone (menu du navigateur → « Ajouter à l'écran d'accueil »).

## Installer le serveur de centralisation (gratuit)

Prérequis : un compte Cloudflare gratuit, sans carte bancaire pour ce volume.

1. Créer une base D1 : `wrangler d1 create ghid-collecte`.
2. Appliquer le schéma : `wrangler d1 execute ghid-collecte --file=schema.sql --remote`.
3. Créer le Worker : `wrangler deploy worker_collecte.js --name ghid-collecte`.
4. Déclarer la base dans `wrangler.toml` :

```toml
name = "ghid-collecte"
main = "worker_collecte.js"
compatibility_date = "2026-01-01"

[[d1_databases]]
binding = "DB"
database_name = "ghid-collecte"
database_id = "<identifiant fourni par Cloudflare>"
```

5. Définir les deux jetons par `wrangler secret put` : `TOKEN_ENQUETEUR` et `TOKEN_SUPERVISEUR`. Ils ne figurent jamais dans le code de la page.
6. Dans l'application, onglet *Paramètres*, saisir l'adresse du Worker et le jeton d'enquêteur, puis enregistrer.

Le jeton superviseur donne accès aux lectures : `GET /api/fiches`, `GET /api/stats`, `GET /api/export.csv`.

## Règles de protection des données

- Le consentement conditionne l'enregistrement, côté appareil comme côté serveur (le serveur refuse une fiche sans consentement, code 422).
- Une fiche anonymisée ne conserve ni nom ni téléphone.
- Les photos et audios restent sur l'appareil jusqu'à l'envoi, puis peuvent être purgés depuis *Paramètres*.
- Les exports doivent être contrôlés avant toute transmission à un tiers.
- Les jetons sont stockés comme secrets du Worker, jamais dans le dépôt.

## Contacts


## Contacts de l'organisation

Green Hope Initiative for Development (GHID)
av. Lubumbashi 007, Kyeshero, Goma, Nord-Kivu, RDC
info@ghidcongo.org · +243 995 781 106 · +243 998 538 936
Site officiel : https://www.ghidcongo.org

Toute demande relative à la plateforme, aux données collectées ou à leur suppression passe par ces coordonnées.
